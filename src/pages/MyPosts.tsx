import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useGetSnippetsQuery, type Snippet } from '../store/api/apiSlice';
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
  Code as CodeIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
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

const MyPosts: React.FC = () => {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const { data: snippetsResponse, isLoading, error } = useGetSnippetsQuery();

  const userPosts: Post[] = React.useMemo(() => {
    if (snippetsResponse?.data?.data && user) {
      return snippetsResponse.data.data
        .filter((snippet: Snippet) => snippet.user.id === user.id)
        .map((snippet: Snippet) => ({
          id: snippet.id,
          title: `${snippet.language} snippet by ${snippet.user.username}`,
          content: snippet.code,
          language: snippet.language,
          author: {
            id: snippet.user.id,
            username: snippet.user.username
          },
          createdAt: new Date().toISOString(),
          likes: snippet.marks.filter(mark => mark.type === 'like').length,
          dislikes: snippet.marks.filter(mark => mark.type === 'dislike').length,
          commentsCount: snippet.comments.length,
          views: Math.floor(Math.random() * 1000),
          isLiked: false,
          isDisliked: false
        }));
    }
    return [];
  }, [snippetsResponse, user]);

  const posts = React.useMemo(() => {
      const startIndex = (currentPage - 1) * 10;
      const endIndex = startIndex + 10;
    return userPosts.slice(0, endIndex);
  }, [userPosts, currentPage]);

  React.useEffect(() => {
    const endIndex = currentPage * 10;
      setHasMore(endIndex < userPosts.length);
  }, [currentPage, userPosts.length]);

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
                <IconButton size="small" color="default">
                  <ThumbUpIcon fontSize="small" />
                </IconButton>
                <Typography variant="body2" color="text.secondary">
                  {post.likes}
                </Typography>
                
                <IconButton size="small" color="default">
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
