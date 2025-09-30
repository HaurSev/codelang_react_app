import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGetUsersQuery, useGetUserStatisticQuery, type User as ApiUser } from '../store/api/apiSlice';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  TextField,
  InputAdornment,
  CircularProgress,
  Alert,
  Paper,
  Avatar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
  Search as SearchIcon,
  Email as EmailIcon,
  Code as CodeIcon,
  Comment as CommentIcon,
  ThumbUp as ThumbUpIcon,
  Help as HelpIcon,
  QuestionAnswer as QuestionAnswerIcon,
  AdminPanelSettings as AdminIcon,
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
  role: string;
  avatar?: string;
}

const UserCard: React.FC<{ user: UserData }> = ({ user }) => {
  const { data: userStatisticResponse, isLoading: statisticLoading } = useGetUserStatisticQuery(
    user.id,
    { skip: !user.id }
  );

  const userWithStats: UserData = React.useMemo(() => {
    if (userStatisticResponse?.data) {
      const stats = userStatisticResponse.data.statistic;
      return {
        ...user,
        postsCount: stats.snippetsCount,
        commentsCount: stats.commentsCount,
        likesReceived: stats.likesCount,
        questionsCount: stats.questionsCount,
        answersCount: stats.correctAnswersCount + stats.regularAnswersCount,
      };
    }
    return user;
  }, [user, userStatisticResponse]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getRoleIcon = (role: string) => {
    return role === 'admin' ? <AdminIcon /> : <PersonIcon />;
  };

  return (
    <Card elevation={1} sx={{ height: '100%', '&:hover': { elevation: 3 } }}>
      <CardContent>
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <Avatar sx={{ bgcolor: user.role === 'admin' ? 'error.light' : 'primary.light', width: 48, height: 48 }}>
            {getRoleIcon(user.role)}
          </Avatar>
          <Box flex={1}>
            <Box display="flex" alignItems="center" gap={1} mb={0.5}>
              <Typography
                component={Link}
                to={`/user/${user.id}`}
                variant="h6"
                sx={{
                  textDecoration: 'none',
                  color: 'text.primary',
                  '&:hover': { color: 'primary.main' },
                  fontWeight: 600,
                }}
              >
                {user.username}
              </Typography>
              {user.role === 'admin' && (
                <AdminIcon fontSize="small" color="error" />
              )}
            </Box>
            <Box display="flex" alignItems="center" gap={0.5}>
              <EmailIcon fontSize="small" color="action" />
              <Typography variant="body2" color="text.secondary">
                {user.email}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box display="flex" alignItems="center" gap={1} mb={3}>
          <CalendarIcon fontSize="small" color="action" />
          <Typography variant="body2" color="text.secondary">
            Joined {formatDate(user.createdAt)}
          </Typography>
        </Box>

        {statisticLoading ? (
          <Box display="flex" justifyContent="center" py={2}>
            <CircularProgress size={24} />
          </Box>
        ) : (
          <Box display="flex" justifyContent="space-around" py={2} sx={{ borderTop: 1, borderColor: 'divider' }}>
            <Box textAlign="center">
              <Box display="flex" alignItems="center" justifyContent="center" gap={0.5} mb={0.5}>
                <CodeIcon fontSize="small" color="action" />
                <Typography variant="caption" color="text.secondary">
                  Posts
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                {userWithStats.postsCount}
              </Typography>
            </Box>
            <Box textAlign="center">
              <Box display="flex" alignItems="center" justifyContent="center" gap={0.5} mb={0.5}>
                <CommentIcon fontSize="small" color="action" />
                <Typography variant="caption" color="text.secondary">
                  Comments
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                {userWithStats.commentsCount}
              </Typography>
            </Box>
            <Box textAlign="center">
              <Box display="flex" alignItems="center" justifyContent="center" gap={0.5} mb={0.5}>
                <ThumbUpIcon fontSize="small" color="action" />
                <Typography variant="caption" color="text.secondary">
                  Likes
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                {userWithStats.likesReceived}
              </Typography>
            </Box>
          </Box>
        )}

        {!statisticLoading && (
          <Box display="flex" justifyContent="space-around" py={1} sx={{ borderTop: 1, borderColor: 'divider' }}>
            <Box textAlign="center">
              <Box display="flex" alignItems="center" justifyContent="center" gap={0.5} mb={0.5}>
                <HelpIcon fontSize="small" color="action" />
                <Typography variant="caption" color="text.secondary">
                  Questions
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                {userWithStats.questionsCount}
              </Typography>
            </Box>
            <Box textAlign="center">
              <Box display="flex" alignItems="center" justifyContent="center" gap={0.5} mb={0.5}>
                <QuestionAnswerIcon fontSize="small" color="action" />
                <Typography variant="caption" color="text.secondary">
                  Answers
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                {userWithStats.answersCount}
              </Typography>
            </Box>
          </Box>
        )}
      </CardContent>
      <CardActions sx={{ p: 2, pt: 0 }}>
        <Button
          component={Link}
          to={`/user/${user.id}`}
          variant="contained"
          fullWidth
        >
          View Profile
        </Button>
      </CardActions>
    </Card>
  );
};

const Users: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'username' | 'posts' | 'comments' | 'likes' | 'questions' | 'answers' | 'joined'>('username');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  
  const { data: usersResponse, isLoading, error } = useGetUsersQuery();

  const users: UserData[] = React.useMemo(() => {
    if (usersResponse?.data?.data) {
      return usersResponse.data.data.map((apiUser: ApiUser) => ({
        id: apiUser.id,
        username: apiUser.username,
        email: `${apiUser.username}@example.com`,
        createdAt: new Date().toISOString(),
        postsCount: 0,
        commentsCount: 0,
        likesReceived: 0, 
        questionsCount: 0,
        answersCount: 0, 
        role: apiUser.role
      }));
    }
    return [];
  }, [usersResponse]);

  const sortedUsers = React.useMemo(() => {
    return [...users].sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (sortBy) {
        case 'username':
          aValue = a.username.toLowerCase();
          bValue = b.username.toLowerCase();
          break;
        case 'posts':
          aValue = a.postsCount;
          bValue = b.postsCount;
          break;
        case 'comments':
          aValue = a.commentsCount;
          bValue = b.commentsCount;
          break;
        case 'likes':
          aValue = a.likesReceived;
          bValue = b.likesReceived;
          break;
        case 'questions':
          aValue = a.questionsCount;
          bValue = b.questionsCount;
          break;
        case 'answers':
          aValue = a.answersCount;
          bValue = b.answersCount;
          break;
        case 'joined':
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
          break;
        default:
          aValue = a.username.toLowerCase();
          bValue = b.username.toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });
  }, [users, sortBy, sortOrder]);


  const filteredUsers = sortedUsers.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );


  return (
    <Box maxWidth="xl" mx="auto">
      <Box mb={4}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          Community Members
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Discover developers in our community
        </Typography>
      </Box>

      <Card elevation={1} sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" flexDirection={{ xs: 'column', sm: 'row' }} gap={2}>
            <Box flex={1}>
              <TextField
                fullWidth
                placeholder="Search users by username or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                }}
                size="small"
              />
            </Box>
            <Box display="flex" gap={1}>
              <FormControl size="small" sx={{ minWidth: 150 }}>
                <InputLabel>Sort by</InputLabel>
                <Select
              value={sortBy}
                  label="Sort by"
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                >
                  <MenuItem value="username">Username</MenuItem>
                  <MenuItem value="posts">Posts</MenuItem>
                  <MenuItem value="comments">Comments</MenuItem>
                  <MenuItem value="likes">Likes</MenuItem>
                  <MenuItem value="questions">Questions</MenuItem>
                  <MenuItem value="answers">Answers</MenuItem>
                  <MenuItem value="joined">Join Date</MenuItem>
                </Select>
              </FormControl>
              <Button
                variant="outlined"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                size="small"
                sx={{ minWidth: 40 }}
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {isLoading ? (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: 3 }}>
          {filteredUsers.map((user) => (
            <UserCard key={user.id} user={user} />
          ))}
        </Box>
      )}

      {!isLoading && filteredUsers.length === 0 && (
        <Paper elevation={0} sx={{ p: 6, textAlign: 'center' }}>
          <PersonIcon sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            No users found
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Try adjusting your search terms
          </Typography>
        </Paper>
      )}

      {!isLoading && filteredUsers.length > 0 && (
        <Box textAlign="center" mt={4}>
          <Typography variant="body2" color="text.secondary">
          Showing {filteredUsers.length} of {sortedUsers.length} users
          </Typography>
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 3 }}>
          Error loading users: {error.toString()}
        </Alert>
      )}
    </Box>
  );
};

export { Users };
