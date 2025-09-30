import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useGetSnippetsQuery, useCreateMarkMutation } from '../store/api/apiSlice';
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
  Visibility as VisibilityIcon,
  Person as PersonIcon,
  Code as CodeIcon,
} from '@mui/icons-material';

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
}

const Home: React.FC = () => {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  const { data: snippetsResponse, isLoading, error } = useGetSnippetsQuery();
  const [createMark] = useCreateMarkMutation();


  const allPosts: Post[] = React.useMemo(() => {
    if (snippetsResponse?.data?.data) {
      return snippetsResponse.data.data.map((snippet) => {
        const likes = snippet.marks?.filter((mark) => mark.type === 'like').length || 0;
        const dislikes = snippet.marks?.filter((mark) => mark.type === 'dislike').length || 0;
        const commentsCount = snippet.comments?.length || 0;
        
        return {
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
          isDisliked: false
        };
      });
    }
    return [];
  }, [snippetsResponse]);

  const posts = React.useMemo(() => {
    const startIndex = (currentPage - 1) * 10;
    const endIndex = startIndex + 10;
    return allPosts.slice(0, endIndex);
  }, [allPosts, currentPage]);

  useEffect(() => {
    const endIndex = currentPage * 10;
    setHasMore(endIndex < allPosts.length);
  }, [currentPage, allPosts.length]);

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

  const loadMore = () => {
    if (!isLoading && hasMore) {
      setCurrentPage(prev => prev + 1);
    }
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
      default: 'default'
    };
    return colors[language.toLowerCase()] || colors.default;
  };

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
    
      <Paper elevation={0} sx={{ p: 4, mb: 4, textAlign: 'center', bgcolor: 'background.paper' }}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: 'text.primary' }}>
          Welcome to Codelang!
        </Typography>
        <CodeIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
        <Typography variant="h6" color="text.secondary">
          Discover and share code snippets from the developer community
        </Typography>
      </Paper>

      
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {posts.map((post) => (
          <Box key={post.id}>
            <Card elevation={1} sx={{ '&:hover': { elevation: 3 } }}>
              <CardContent>
                
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Box flex={1}>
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
                      {post.title}
                    </Typography>
                    
                    <Box display="flex" alignItems="center" gap={2} mt={1}>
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
                        <VisibilityIcon fontSize="small" color="action" />
                        <Typography variant="body2" color="text.secondary">
                          {post.views} views
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                  
                  <Chip
                    label={post.language}
                    color={getLanguageColor(post.language)}
                    size="small"
                    icon={<CodeIcon />}
                  />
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
          </Box>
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
            You've reached the end of the posts!
          </Typography>
        </Box>
      )}

      
      {posts.length === 0 && !isLoading && (
        <Paper elevation={0} sx={{ p: 6, textAlign: 'center' }}>
          <CodeIcon sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            No posts found
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Be the first to share a code snippet!
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export { Home };