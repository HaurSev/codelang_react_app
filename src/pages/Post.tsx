import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCommentSocket } from '../hooks/useCommentSocket';
import { useGetSnippetsQuery, useGetCommentsQuery, useCreateCommentMutation, useCreateMarkMutation, type Snippet, type Comment as ApiComment } from '../store/api/apiSlice';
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
  Visibility as VisibilityIcon,
  Person as PersonIcon,
  Code as CodeIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Send as SendIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';

interface Comment {
  id: string;
  content: string;
  author: {
    id: string;
    username: string;
  };
  createdAt: string;
  likes: number;
  dislikes: number;
  isLiked?: boolean;
  isDisliked?: boolean;
}

interface Post {
  id: string;
  title: string;
  content: string;
  language: string;
  author: {
    id: string;
    username: string;
  };
  createdAt: string;
  likes: number;
  dislikes: number;
  commentsCount: number;
  views: number;
  isLiked?: boolean;
  isDisliked?: boolean;
  isOwner?: boolean;
}

const Post: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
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

  const isLoading = snippetsLoading || commentsLoading;
  const {
    isConnected: isSocketConnected,
    joinSnippetRoom,
    leaveSnippetRoom,
    emitNewComment,
  } = useCommentSocket({
    onNewComment: (newComment: ApiComment) => {
      if (user && newComment.user.id === user.id) {
        return;
      }
      
      const localComment: Comment = {
        id: newComment.id,
        content: newComment.content,
        author: {
          id: newComment.user.id,
          username: newComment.user.username,
        },
        createdAt: new Date().toISOString(), 
        likes: 0,
        dislikes: 0,
      };
      
      setComments(prev => [localComment, ...prev]); 
    },
  });


  useEffect(() => {
    if (snippetsResponse?.data?.data && id) {
      const snippet = snippetsResponse.data.data.find((s: Snippet) => s.id === id);
      
      if (snippet) {
        const likes = snippet.marks?.filter(mark => mark.type === 'like').length || 0;
        const dislikes = snippet.marks?.filter(mark => mark.type === 'dislike').length || 0;
        const commentsCount = snippet.comments?.length || 0;
        
        const post: Post = {
          id: snippet.id,
          title: `${snippet.language} snippet by ${snippet.user?.username || 'Unknown'}`,
          content: snippet.code,
          language: snippet.language,
          author: {
            id: snippet.user?.id || snippet.id,
            username: snippet.user?.username || 'Unknown'
          },
          createdAt: new Date().toISOString(),
          likes,
          dislikes,
          commentsCount,
          views: Math.floor(Math.random() * 1000),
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
      const comments: Comment[] = commentsResponse.data.map((apiComment: ApiComment) => {
        const localLikeData = localLikes[apiComment.id] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
        return {
          id: apiComment.id,
          content: apiComment.content,
          author: {
            id: apiComment.user?.id || apiComment.id,
            username: apiComment.user?.username || 'Unknown'
          },
          createdAt: new Date().toISOString(),
          isLiked: localLikeData.isLiked,
          isDisliked: localLikeData.isDisliked,
          likes: localLikeData.likes,
          dislikes: localLikeData.dislikes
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return date.toLocaleDateString();
  };

  const getLanguageColor = (language: string) => {
    const colors: { [key: string]: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'default' } = {
      typescript: 'primary',
      javascript: 'warning',
      python: 'success',
      css: 'secondary',
      html: 'error',
      java: 'error',
      csharp: 'info',
      sql: 'info',
      default: 'default'
    };
    return colors[language.toLowerCase()] || colors.default;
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
              <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                {post.title}
              </Typography>
              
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
                <Box display="flex" alignItems="center" gap={0.5}>
                  <VisibilityIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    {post.views} views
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
                        <Box sx={{ display: 'flex', gap: 2 }}>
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