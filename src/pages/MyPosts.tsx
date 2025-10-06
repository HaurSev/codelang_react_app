import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useGetSnippetsQuery, useDeleteSnippetMutation, useCreateMarkMutation } from '../store/api/apiSlice';
import { getLanguageColor } from '../utils';
import type { Post } from '../types';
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
  Alert,
  Paper,
  Divider,
} from '@mui/material';
import {
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Comment as CommentIcon,
  Code as CodeIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
} from '@mui/icons-material';


const MyPosts: React.FC = () => {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const { data: snippetsResponse, isLoading, error } = useGetSnippetsQuery();
  const [deleteSnippet, { isLoading: isDeleting }] = useDeleteSnippetMutation();
  const [createMark] = useCreateMarkMutation();

  const userPosts: Post[] = useMemo(() => {
    if (snippetsResponse?.data?.data && user) {
      return snippetsResponse.data.data
        .filter((snippet) => snippet.user?.id === user.id)
        .map((snippet) => {
          const likes = snippet.marks?.filter((mark) => mark.type === 'like').length || 0;
          const dislikes = snippet.marks?.filter((mark) => mark.type === 'dislike').length || 0;
          const commentsCount = snippet.comments?.length || 0;
          
          return {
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
            isOwner: true
          };
        });
    }
    return [];
  }, [snippetsResponse, user]);

      const posts = useMemo(() => {
      const startIndex = (currentPage - 1) * 10;
      const endIndex = startIndex + 10;
    return userPosts.slice(0, endIndex);
  }, [userPosts, currentPage]);

  const handleDelete = async (postId: string) => {
    if (window.confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      try {
        await deleteSnippet(postId).unwrap();
      } catch (error) {
        console.error('Error deleting post:', error);
        alert('Failed to delete post. Please try again.');
      }
    }
  };

  const handleLike = async (postId: string) => {
    if (!user) return;

    try {
      await createMark({
        mark: 'like',
        snippetId: postId
      }).unwrap();
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleDislike = async (postId: string) => {
    if (!user) return;
    
    try {
      await createMark({
        mark: 'dislike',
        snippetId: postId
      }).unwrap();
    } catch (error) {
      console.error('Error disliking post:', error);
    }
  };

  useEffect(() => {
    const endIndex = currentPage * 10;
      setHasMore(endIndex < userPosts.length);
  }, [currentPage, userPosts.length]);

  const loadMore = () => {
    if (!isLoading && hasMore) {
      setCurrentPage(prev => prev + 1);
    }
  };


  if (!user) {
    return (
      <Box maxWidth="lg" mx="auto" textAlign="center" py={12}>
        <Typography variant="h4" gutterBottom>
          Please log in to view your posts
        </Typography>
      </Box>
    );
  }

  if (isLoading && posts.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        Error loading posts: {error.toString()}
      </Alert>
    );
  }

  return (
    <Box maxWidth="lg" mx="auto">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
            My Posts
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Manage and view your published code snippets
          </Typography>
        </Box>
        <Button
          component={Link}
          to="/create-post"
          variant="contained"
          startIcon={<AddIcon />}
          size="large"
        >
          Create New Post
        </Button>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {posts.map((post) => (
          <Card key={post.id} elevation={1} sx={{ '&:hover': { elevation: 3 } }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                <Box flex={1}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Box
                      sx={{
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 1,
                        backgroundColor: getLanguageColor(post.language),
                        color: 'white',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                      }}
                    >
                      {post.language}
                    </Box>
                    <Typography
                      component={Link}
                      to={`/post/${post.id}`}
                      variant="h6"
                      sx={{
                        textDecoration: 'none',
                        color: 'text.primary',
                        '&:hover': { color: 'primary.main' },
                        fontWeight: 600,
                      }}
                    >
                      {post.author.username}'s {post.language} code snippet
                    </Typography>
                  </Box>
                  
                  <Box display="flex" alignItems="center" gap={2} mt={1}>
                  </Box>
                </Box>
                
                <Box display="flex" alignItems="center" gap={1}>
                  <Chip
                    label={post.language}
                    color={getLanguageColor(post.language)}
                    size="small"
                    icon={<CodeIcon />}
                  />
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
                    onClick={() => handleDelete(post.id)}
                    disabled={isDeleting}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Paper
                variant="outlined"
                sx={{
                  p: 2,
                  bgcolor: 'grey.50',
                  fontFamily: 'monospace',
                  fontSize: '0.875rem',
                  overflow: 'auto',
                  maxHeight: 200,
                }}
              >
                <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                  <code>{post.content}</code>
                </pre>
              </Paper>
            </CardContent>

            <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
              <Box display="flex" alignItems="center" gap={1}>
                <IconButton
                  size="small"
                  onClick={() => handleLike(post.id)}
                  disabled={!user}
                  color={post.isLiked ? 'primary' : 'default'}
                >
                  <ThumbUpIcon fontSize="small" />
                </IconButton>
                <Typography variant="body2" color="text.secondary">
                  {post.likes}
                </Typography>
                
                <IconButton
                  size="small"
                  onClick={() => handleDislike(post.id)}
                  disabled={!user}
                  color={post.isDisliked ? 'error' : 'default'}
                >
                  <ThumbDownIcon fontSize="small" />
                </IconButton>
                <Typography variant="body2" color="text.secondary">
                  {post.dislikes}
                </Typography>
                
                <IconButton
                  size="small"
                  component={Link}
                  to={`/post/${post.id}`}
                  color="default"
                >
                  <CommentIcon fontSize="small" />
                </IconButton>
                <Typography variant="body2" color="text.secondary">
                  {post.commentsCount}
                </Typography>
              </Box>
              
              <Button
                component={Link}
                to={`/post/${post.id}`}
                size="small"
                variant="outlined"
              >
                View Details
              </Button>
            </CardActions>
          </Card>
        ))}
      </Box>

    
      {isLoading && posts.length > 0 && (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      )}

     
      {hasMore && !isLoading && (
        <Box display="flex" justifyContent="center" py={4}>
          <Button
            variant="contained"
            onClick={loadMore}
            size="large"
          >
            Load More Posts
          </Button>
        </Box>
      )}

     
      {!hasMore && posts.length > 0 && (
        <Box textAlign="center" py={4}>
          <Typography variant="body1" color="text.secondary">
            You've reached the end of your posts!
          </Typography>
        </Box>
      )}

      {posts.length === 0 && !isLoading && (
        <Paper elevation={0} sx={{ p: 6, textAlign: 'center' }}>
          <CodeIcon sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            No posts yet
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Start sharing your code snippets with the community!
          </Typography>
          <Button
            component={Link}
            to="/create-post"
            variant="contained"
            startIcon={<AddIcon />}
            size="large"
          >
            Create Your First Post
          </Button>
        </Paper>
      )}
    </Box>
  );
};

export { MyPosts };
