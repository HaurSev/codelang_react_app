import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useGetUsersQuery, useGetUserStatisticQuery, useGetSnippetsQuery, type User as ApiUser } from '../store/api/apiSlice';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Avatar,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
  Visibility as VisibilityIcon,
  ThumbUp as ThumbUpIcon,
  Comment as CommentIcon,
  Code as CodeIcon,
  Edit as EditIcon,
  LocationOn as LocationIcon,
  Language as LanguageIcon,
  Help as HelpIcon,
  QuestionAnswer as QuestionAnswerIcon,
} from '@mui/icons-material';

interface UserData {
  id: string;
  username: string;
  email: string;
  createdAt: string;
  postsCount: number;
  commentsCount: number;
  likesReceived: number;
  questionsCount: number;
  answersCount: number;
  bio?: string;
  location?: string;
  website?: string;
}

interface Post {
  id: string;
  title: string;
  content: string;
  language: string;
  createdAt: string;
  likes: number;
  dislikes: number;
  commentsCount: number;
  views: number;
}

interface UserComment {
  id: string;
  content: string;
  snippetId: string;
  snippetTitle: string;
  createdAt: string;
}

const UserProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();
  const [user, setUser] = useState<UserData | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<UserComment[]>([]);
  const [activeTab, setActiveTab] = useState<'posts' | 'comments'>('posts');

  const { data: usersResponse, isLoading: usersLoading, error: usersError } = useGetUsersQuery();
  const { data: userStatisticResponse, isLoading: statisticLoading, error: statisticError } = useGetUserStatisticQuery(
    id || '',
    { skip: !id }
  );
  const { data: snippetsResponse } = useGetSnippetsQuery();
  
  const isLoading = usersLoading || statisticLoading;
  const error = usersError || statisticError;

  const userPosts: Post[] = useMemo(() => {
    if (!snippetsResponse?.data?.data || !id) return [];
    
    return snippetsResponse.data.data
      .filter(snippet => snippet.user?.id === id)
      .map(snippet => {
        const likes = snippet.marks?.filter(mark => mark.type === 'like').length || 0;
        const dislikes = snippet.marks?.filter(mark => mark.type === 'dislike').length || 0;
        const commentsCount = snippet.comments?.length || 0;
        
        return {
          id: snippet.id,
          title: `Code snippet in ${snippet.language}`,
          content: snippet.code,
          language: snippet.language,
          createdAt: new Date().toISOString(),
          likes,
          dislikes,
          commentsCount,
          views: 0
        };
      });
  }, [snippetsResponse, id]);

  const userComments: UserComment[] = useMemo(() => {
    return [];
  }, []);

  const loadUser = useCallback(async () => {
    try {
      if (usersResponse?.data?.data && userStatisticResponse?.data && id) {
        const apiUser = usersResponse.data.data.find((u: ApiUser) => u.id === id);
        const userStatistic = userStatisticResponse.data;
        
        if (apiUser && userStatistic) {
          const userData: UserData = {
            id: apiUser.id,
            username: apiUser.username,
            email: `${apiUser.username}@example.com`,
            createdAt: new Date().toISOString(),
            postsCount: userStatistic.statistic.snippetsCount,
            commentsCount: userStatistic.statistic.commentsCount,
            likesReceived: userStatistic.statistic.likesCount,
            questionsCount: userStatistic.statistic.questionsCount,
            answersCount: userStatistic.statistic.correctAnswersCount + userStatistic.statistic.regularAnswersCount,
            bio: undefined,
            location: undefined,
            website: undefined
          };
          setUser(userData);
        } else {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Error loading user:', error);
      setUser(null);
    }
  }, [usersResponse, userStatisticResponse, id]);

  const loadPosts = useCallback(async () => {
    try {
      setPosts(userPosts);
    } catch (error) {
      console.error('Error loading posts:', error);
    }
  }, [userPosts]);

  const loadComments = useCallback(async () => {
    try {
      setComments(userComments);
    } catch (error) {
      console.error('Error loading comments:', error);
    }
  }, [userComments]);

  useEffect(() => {
    loadUser();
    loadPosts();
    loadComments();
  }, [loadUser, loadPosts, loadComments]);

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

  if (error) {
    return (
      <Box maxWidth="lg" mx="auto" textAlign="center" py={12}>
        <Typography variant="h4" gutterBottom color="error">
          Error loading user
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Failed to load user profile
        </Typography>
        <Button component={Link} to="/users" variant="contained">
          ← Back to Users
        </Button>
      </Box>
    );
  }

  if (!user) {
    return (
      <Box maxWidth="lg" mx="auto" textAlign="center" py={12}>
        <Typography variant="h4" gutterBottom>
          User not found
        </Typography>
        <Button component={Link} to="/users" variant="contained" sx={{ mt: 2 }}>
          ← Back to Users
        </Button>
      </Box>
    );
  }

  const isOwnProfile = currentUser?.id === user.id;

  return (
    <Box maxWidth="xl" mx="auto">
      <Card elevation={1} sx={{ mb: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} alignItems={{ xs: 'center', md: 'flex-start' }} gap={3}>
            <Avatar sx={{ bgcolor: 'primary.light', width: 96, height: 96 }}>
              <PersonIcon sx={{ fontSize: 48 }} color="primary" />
            </Avatar>
            
            <Box flex={1}>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Typography variant="h3" component="h1" sx={{ fontWeight: 'bold' }}>
                  {user.username}
                </Typography>
                {isOwnProfile && (
                  <Button
                    component={Link}
                    to="/account"
                    variant="outlined"
                    size="small"
                    startIcon={<EditIcon />}
                  >
                    Edit Profile
                  </Button>
                )}
              </Box>
              
              {user.bio && (
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  {user.bio}
                </Typography>
              )}
              
              <Box display="flex" flexWrap="wrap" alignItems="center" gap={3}>
                <Box display="flex" alignItems="center" gap={0.5}>
                  <CalendarIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    Joined {new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
                  </Typography>
                </Box>
                {user.location && (
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <LocationIcon fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary">
                      {user.location}
                    </Typography>
                  </Box>
                )}
                {user.website && (
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <LanguageIcon fontSize="small" color="action" />
                    <Typography
                      component="a"
                      href={user.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="body2"
                      color="primary"
                      sx={{ textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                    >
                      Website
                    </Typography>
                  </Box>
                )}
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 3 }}>
        <Box sx={{ flex: { lg: '0 0 300px' } }}>
          <Card elevation={1}>
            <CardContent>
              <Typography variant="h6" component="h2" gutterBottom sx={{ fontWeight: 600 }}>
                Statistics
              </Typography>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box display="flex" alignItems="center" gap={1}>
                    <CodeIcon color="primary" />
                    <Typography variant="body2" color="text.secondary">
                      Posts
                    </Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {user.postsCount}
                  </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box display="flex" alignItems="center" gap={1}>
                    <CommentIcon color="success" />
                    <Typography variant="body2" color="text.secondary">
                      Comments
                    </Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {user.commentsCount}
                  </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box display="flex" alignItems="center" gap={1}>
                    <ThumbUpIcon color="warning" />
                    <Typography variant="body2" color="text.secondary">
                      Likes Received
                    </Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {user.likesReceived}
                  </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box display="flex" alignItems="center" gap={1}>
                    <HelpIcon color="info" />
                    <Typography variant="body2" color="text.secondary">
                      Questions
                    </Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {user.questionsCount}
                  </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box display="flex" alignItems="center" gap={1}>
                    <QuestionAnswerIcon color="secondary" />
                    <Typography variant="body2" color="text.secondary">
                      Answers
                    </Typography>
                  </Box>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                    {user.answersCount}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>
        
        <Box sx={{ flex: 1 }}>
          <Card elevation={1}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)}>
                <Tab 
                  label={`Posts (${user.postsCount})`} 
                  value="posts"
                />
                <Tab 
                  label={`Comments (${user.commentsCount})`} 
                  value="comments"
                />
              </Tabs>
            </Box>

            <CardContent>
              {activeTab === 'posts' ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {posts.map((post) => (
                    <Box key={post.id} sx={{ borderBottom: 1, borderColor: 'divider', pb: 3, '&:last-child': { borderBottom: 0 } }}>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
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
                        <Chip
                          label={post.language}
                          color={getLanguageColor(post.language)}
                          size="small"
                          icon={<CodeIcon />}
                        />
                      </Box>
                      
                      <Paper
                        variant="outlined"
                        sx={{
                          p: 2,
                          bgcolor: 'grey.50',
                          fontFamily: 'monospace',
                          fontSize: '0.875rem',
                          overflow: 'auto',
                          mb: 2,
                        }}
                      >
                        <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                          <code>{post.content.substring(0, 200)}...</code>
                        </pre>
                      </Paper>
                      
                      <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box display="flex" alignItems="center" gap={2}>
                          <Typography variant="body2" color="text.secondary">
                            {formatDate(post.createdAt)}
                          </Typography>
                          <Box display="flex" alignItems="center" gap={0.5}>
                            <VisibilityIcon fontSize="small" color="action" />
                            <Typography variant="body2" color="text.secondary">
                              {post.views}
                            </Typography>
                          </Box>
                          <Box display="flex" alignItems="center" gap={0.5}>
                            <ThumbUpIcon fontSize="small" color="action" />
                            <Typography variant="body2" color="text.secondary">
                              {post.likes}
                            </Typography>
                          </Box>
                          <Box display="flex" alignItems="center" gap={0.5}>
                            <CommentIcon fontSize="small" color="action" />
                            <Typography variant="body2" color="text.secondary">
                              {post.commentsCount}
                            </Typography>
                          </Box>
                        </Box>
                        <Button
                          component={Link}
                          to={`/post/${post.id}`}
                          size="small"
                          variant="outlined"
                        >
                          Read more →
                        </Button>
                      </Box>
                    </Box>
                  ))}
                  
                  {posts.length === 0 && (
                    <Box textAlign="center" py={6}>
                      <CodeIcon sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
                      <Typography variant="h6" gutterBottom>
                        No posts yet
                      </Typography>
                    </Box>
                  )}
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {comments.map((comment) => (
                    <Box key={comment.id} sx={{ borderBottom: 1, borderColor: 'divider', pb: 3, '&:last-child': { borderBottom: 0 } }}>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                        <Typography
                          component={Link}
                          to={`/post/${comment.snippetId}`}
                          variant="h6"
                          sx={{
                            textDecoration: 'none',
                            color: 'text.primary',
                            '&:hover': { color: 'primary.main' },
                            fontWeight: 600,
                          }}
                        >
                          {comment.snippetTitle}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(comment.createdAt)}
                        </Typography>
                      </Box>
                      
                      <Paper
                        variant="outlined"
                        sx={{
                          p: 2,
                          bgcolor: 'grey.50',
                          mb: 2,
                        }}
                      >
                        <Typography variant="body2" color="text.primary">
                          {comment.content}
                        </Typography>
                      </Paper>
                      
                      <Box display="flex" justifyContent="flex-end">
                        <Button
                          component={Link}
                          to={`/post/${comment.snippetId}`}
                          size="small"
                          variant="outlined"
                        >
                          View post →
                        </Button>
                      </Box>
                    </Box>
                  ))}
                  
                  {comments.length === 0 && (
                    <Box textAlign="center" py={6}>
                      <CommentIcon sx={{ fontSize: 48, color: 'grey.400', mb: 2 }} />
                      <Typography variant="h6" gutterBottom>
                        No comments yet
                      </Typography>
                    </Box>
                  )}
                </Box>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};

export { UserProfile };
