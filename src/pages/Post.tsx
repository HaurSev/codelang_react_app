import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCommentSocket } from '../hooks/useCommentSocket';
import { useGetSnippetsQuery, useGetCommentsQuery, useCreateCommentMutation, useCreateMarkMutation, useDeleteSnippetMutation, useDeleteCommentMutation } from '../store/api/apiSlice';
import type { Comment, Post as PostType } from '../types';
import { formatDate, getLanguageColor } from '../utils';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  IconButton,
  Chip,
  CircularProgress,
  Paper,
  Divider,
  TextField,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
} from '@mui/material';
import {
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Comment as CommentIcon,
  Person as PersonIcon,
  Code as CodeIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Send as SendIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';


const Post: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState<PostType | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [localLikes, setLocalLikes] = useState<Record<string, { likes: number; dislikes: number; isLiked: boolean; isDisliked: boolean }>>({});

  const { data: snippetsResponse, isLoading: snippetsLoading } = useGetSnippetsQuery();
  const { data: commentsResponse, isLoading: commentsLoading } = useGetCommentsQuery(
    id ? { snippetId: id } : { snippetId: '' },
    { skip: !id }
  );
  const [createComment] = useCreateCommentMutation();
  const [createMark] = useCreateMarkMutation();
  const [deleteSnippet, { isLoading: isDeleting }] = useDeleteSnippetMutation();
  const [deleteComment, { isLoading: isDeletingComment }] = useDeleteCommentMutation();

  const isLoading = snippetsLoading || commentsLoading;
  const {
    isConnected: isSocketConnected,
    joinSnippetRoom,
    leaveSnippetRoom,
    emitNewComment,
  } = useCommentSocket({
    onNewComment: (newComment: Comment) => {
      if (user && newComment.author.id === user.id) {
        return;
      }
      
      setComments(prev => [newComment, ...prev]); 
    },
  });


  useEffect(() => {
    if (snippetsResponse?.data?.data && id) {
      const snippet = snippetsResponse.data.data.find((s) => s.id === id);
      
      if (snippet) {
        const likes = snippet.marks?.filter((mark) => mark.type === 'like').length || 0;
        const dislikes = snippet.marks?.filter((mark) => mark.type === 'dislike').length || 0;
        const commentsCount = snippet.comments?.length || 0;
        
        const post: PostType = {
          id: snippet.id,
          content: snippet.code || '',
          language: snippet.language,
          author: {
            id: snippet.user?.id || '',
            username: snippet.user?.username || 'Unknown'
          },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          likes,
          dislikes,
          commentsCount,
          isLiked: false,
          isDisliked: false,
          isOwner: user?.id === snippet.user?.id
        };
        
        setPost(post);
      } else {
        setPost(null);
      }
    } else if (!snippetsLoading) {
      setPost(null);
    }
  }, [snippetsResponse, id, user?.id, user?.username, snippetsLoading]);

  useEffect(() => {
    if (commentsResponse?.data && post) {
      const comments: Comment[] = commentsResponse.data.map((apiComment) => {
        return {
          id: apiComment.id,
          content: apiComment.content,
          author: {
            id: apiComment.user?.id || apiComment.id,
            username: apiComment.user?.username || 'Anonymous User'
          },
          createdAt: apiComment.createdAt,
          isLiked: false,
          isDisliked: false,
          likes: apiComment.likes || 0,
          dislikes: apiComment.dislikes || 0
        };
      });
      
      setComments(comments);
    } else if (!commentsLoading && post) {
      setComments([]);
    }
  }, [commentsResponse, post, commentsLoading, localLikes]);

  useEffect(() => {
    if (id && isSocketConnected) {
      joinSnippetRoom(id);
      
      return () => {
        leaveSnippetRoom(id);
      };
    }
  }, [id, isSocketConnected, joinSnippetRoom, leaveSnippetRoom]);

  const handleLike = async () => {
    if (!user || !post) return;

    try {
      await createMark({
        mark: 'like',
        snippetId: post.id
      }).unwrap();

      setPost(prev => prev ? {
        ...prev,
        likes: prev.likes + 1,
        isLiked: true,
        isDisliked: false
      } : null);
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleDislike = async () => {
    if (!user || !post) return;

    try {
      await createMark({
        mark: 'dislike',
        snippetId: post.id
      }).unwrap();

      setPost(prev => prev ? {
        ...prev,
        dislikes: prev.dislikes + 1,
        isLiked: false,
        isDisliked: true
      } : null);
    } catch (error) {
      console.error('Error disliking post:', error);
    }
  };

  const handleCommentLike = (commentId: string) => {
    if (!user) return;

    setLocalLikes(prev => {
      const current = prev[commentId] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
      
      if (current.isLiked) {
        return {
          ...prev,
          [commentId]: {
            ...current,
            likes: Math.max(0, current.likes - 1),
            isLiked: false
          }
        };
      } else {
        return {
          ...prev,
          [commentId]: {
            likes: current.likes + 1,
            dislikes: current.isDisliked ? Math.max(0, current.dislikes - 1) : current.dislikes,
            isLiked: true,
            isDisliked: false
          }
        };
      }
    });
  };

  const handleCommentDislike = (commentId: string) => {
    if (!user) return;

    setLocalLikes(prev => {
      const current = prev[commentId] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
      
      if (current.isDisliked) {
        return {
          ...prev,
          [commentId]: {
            ...current,
            dislikes: Math.max(0, current.dislikes - 1),
            isDisliked: false
          }
        };
      } else {
        return {
          ...prev,
          [commentId]: {
            likes: current.isLiked ? Math.max(0, current.likes - 1) : current.likes,
            dislikes: current.dislikes + 1,
            isLiked: false,
            isDisliked: true
          }
        };
      }
    });
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !post || !newComment.trim()) return;

    setIsSubmittingComment(true);
    try {
      const response = await createComment({
        content: newComment.trim(),
        snippetId: post.id
      }).unwrap();

      if (response.data) {
        const newCommentObj: Comment = {
          id: response.data.id,
          content: newComment.trim(),
          author: {
            id: user.id,
            username: user.username
          },
          createdAt: new Date().toISOString(),
          likes: 0,
          dislikes: 0,
          isLiked: false,
          isDisliked: false
        };
        
        setComments(prev => [newCommentObj, ...prev]);
        
        if (isSocketConnected) {
          emitNewComment(post.id, newComment.trim());
        }
        
        setNewComment('');
        
        setPost(prev => prev ? { ...prev, commentsCount: prev.commentsCount + 1 } : null);
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDelete = async () => {
    if (!user || !post || !id) return;
    
    if (window.confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      try {
        await deleteSnippet(id).unwrap();
        navigate('/');
      } catch (error) {
        console.error('Error deleting post:', error);
        alert('Failed to delete post. Please try again.');
      }
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!user) return;
    
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await deleteComment(commentId).unwrap();
        setComments(prev => prev.filter(comment => comment.id !== commentId));
        setPost(prev => prev ? { ...prev, commentsCount: prev.commentsCount - 1 } : null);
      } catch (error) {
        console.error('Error deleting comment:', error);
        alert('Failed to delete comment. Please try again.');
      }
    }
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!post) {
    return (
      <Box maxWidth="lg" mx="auto" textAlign="center" py={12}>
        <Typography variant="h4" gutterBottom>
          Post Not Found
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          The post you're looking for doesn't exist or has been removed.
        </Typography>
        <Button
          component={Link}
          to="/"
          variant="contained"
          size="large"
        >
          Back to Home
        </Button>
      </Box>
    );
  }

  return (
    <Box maxWidth="lg" mx="auto">
     
      <Card elevation={1} sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
            <Box flex={1}>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Box
                  sx={{
                    px: 2,
                    py: 1,
                    borderRadius: 1,
                    backgroundColor: getLanguageColor(post.language),
                    color: 'white',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                  }}
                >
                  {post.language}
                </Box>
                <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
                  {post.author.username}'s {post.language} code snippet
                </Typography>
              </Box>
              
              <Box display="flex" alignItems="center" gap={3} mb={2}>
                <Box display="flex" alignItems="center" gap={0.5}>
                  <PersonIcon fontSize="small" color="action" />
                  <Typography
                    component={Link}
                    to={`/user/${post.author.id}`}
                    variant="body2"
                    color="text.secondary"
                    sx={{ textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
                  >
                    {post.author.username}
                  </Typography>
                </Box>
                <Box display="flex" alignItems="center" gap={0.5}>
                  <CalendarIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    {formatDate(post.createdAt)}
                  </Typography>
                </Box>
              </Box>
            </Box>
            
            <Box display="flex" alignItems="center" gap={1}>
              <Chip
                label={post.language}
                color={getLanguageColor(post.language)}
                size="small"
                icon={<CodeIcon />}
              />
              {post.isOwner && (
                <Box display="flex" alignItems="center" gap={0.5}>
                  <IconButton
                    component={Link}
                    to={`/edit-post/${post.id}`}
                    size="small"
                    color="primary"
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    color="error"
                    onClick={handleDelete}
                    disabled={isDeleting}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              )}
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

         
          <Paper
            variant="outlined"
            sx={{
              p: 3,
              bgcolor: 'grey.50',
              fontFamily: 'monospace',
              fontSize: '0.875rem',
              overflow: 'auto',
              maxHeight: 400,
            }}
          >
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
              <code>{post.content}</code>
            </pre>
          </Paper>
        </CardContent>

        <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
          <Box display="flex" alignItems="center" gap={2}>
            {user ? (
              <>
                <Button
                  startIcon={<ThumbUpIcon />}
                  onClick={handleLike}
                  variant={post.isLiked ? "contained" : "outlined"}
                  size="small"
                  color={post.isLiked ? "primary" : "inherit"}
                >
                  {post.likes}
                </Button>
                <Button
                  startIcon={<ThumbDownIcon />}
                  onClick={handleDislike}
                  variant={post.isDisliked ? "contained" : "outlined"}
                  size="small"
                  color={post.isDisliked ? "error" : "inherit"}
                >
                  {post.dislikes}
                </Button>
              </>
            ) : (
              <Box display="flex" alignItems="center" gap={2}>
                <Button
                  startIcon={<ThumbUpIcon />}
                  variant="outlined"
                  size="small"
                  disabled
                  sx={{ color: 'text.secondary', borderColor: 'text.secondary' }}
                >
                  {post.likes}
                </Button>
                <Button
                  startIcon={<ThumbDownIcon />}
                  variant="outlined"
                  size="small"
                  disabled
                  sx={{ color: 'text.secondary', borderColor: 'text.secondary' }}
                >
                  {post.dislikes}
                </Button>
              </Box>
            )}

            <Box display="flex" alignItems="center" gap={0.5}>
              <CommentIcon fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                {post.commentsCount} comments
              </Typography>
            </Box>
          </Box>
        </CardActions>
      </Card>

     
      <Card elevation={1}>
        <CardContent>
          <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
            <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
              Comments
            </Typography>
            <Box display="flex" alignItems="center" gap={1}>
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: isSocketConnected ? 'success.main' : 'warning.main',
                  animation: isSocketConnected ? 'pulse 2s infinite' : 'none',
                  '@keyframes pulse': {
                    '0%': { opacity: 1 },
                    '50%': { opacity: 0.5 },
                    '100%': { opacity: 1 },
                  },
                }}
              />
              <Typography variant="caption" color="text.secondary">
                {isSocketConnected ? 'Live Updates' : 'HTTP Mode'}
              </Typography>
            </Box>
          </Box>

         
          {user && (
            <Paper sx={{ p: 2, mb: 3 }}>
              <Box component="form" onSubmit={handleSubmitComment} sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  variant="outlined"
                  disabled={isSubmittingComment}
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={!newComment.trim() || isSubmittingComment}
                  startIcon={isSubmittingComment ? <CircularProgress size={16} /> : <SendIcon />}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  {isSubmittingComment ? 'Sending...' : 'Send'}
                </Button>
              </Box>
            </Paper>
          )}

          <Divider sx={{ my: 2 }} />

        
          {comments.length > 0 ? (
            <List>
              {comments.map((comment, index) => (
                <ListItem 
                  key={comment.id} 
                  alignItems="flex-start" 
                  sx={{ 
                    px: 0,
                    animation: index === 0 ? 'fadeInUp 0.5s ease-out' : 'none',
                    '@keyframes fadeInUp': {
                      '0%': {
                        opacity: 0,
                        transform: 'translateY(20px)',
                      },
                      '100%': {
                        opacity: 1,
                        transform: 'translateY(0)',
                      },
                    },
                  }}
                >
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'primary.light' }}>
                      <PersonIcon color="primary" />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <Typography
                          component={Link}
                          to={`/user/${comment.author.id}`}
                          variant="subtitle2"
                          sx={{ textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
                        >
                          {comment.author.username}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatDate(comment.createdAt)}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2" color="text.primary" component="span" sx={{ mb: 1, display: 'block' }}>
                          {comment.content}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                          <Button
                            size="small"
                            startIcon={<ThumbUpIcon />}
                            sx={{ textTransform: 'none', minWidth: 'auto', p: 0 }}
                            onClick={() => handleCommentLike(comment.id)}
                            color={comment.isLiked ? 'primary' : 'inherit'}
                          >
                            {comment.likes}
                          </Button>
                          <Button
                            size="small"
                            startIcon={<ThumbDownIcon />}
                            sx={{ textTransform: 'none', minWidth: 'auto', p: 0 }}
                            onClick={() => handleCommentDislike(comment.id)}
                            color={comment.isDisliked ? 'error' : 'inherit'}
                          >
                            {comment.dislikes}
                          </Button>
                          {user && comment.author.id === user.id && (
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDeleteComment(comment.id)}
                              disabled={isDeletingComment}
                              sx={{ ml: 'auto' }}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          )}
                        </Box>
                      </Box>
                    }
                  />
                </ListItem>
              ))}
            </List>
          ) : (
            <Box textAlign="center" py={6}>
              <CommentIcon sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                No comments yet
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Be the first to comment!
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export { Post };