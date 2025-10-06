import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useGetQuestionsQuery, useDeleteQuestionMutation } from '../store/api/apiSlice';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  IconButton,
  TextField,
  InputAdornment,
  CircularProgress,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Help as HelpIcon,
  Person as PersonIcon,
  Comment as CommentIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Add as AddIcon,
  Search as SearchIcon,
  CheckCircle as CheckCircleIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';


const Questions: React.FC = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortBy, setSortBy] = useState<'popular' | 'unanswered'>('popular');
  const [localLikes, setLocalLikes] = useState<Record<string, { likes: number; dislikes: number; isLiked: boolean; isDisliked: boolean }>>({});
  
  const { data: questionsResponse, isLoading } = useGetQuestionsQuery();
  const [deleteQuestion, { isLoading: isDeletingQuestion }] = useDeleteQuestionMutation();

  const allQuestions = useMemo(() => {
    if (questionsResponse?.data?.data) {
      return questionsResponse.data.data.map((apiQ) => {
        const answersCount = apiQ.answers?.length || 0;
        
        const localLikeData = localLikes[apiQ.id] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
        
        return {
          id: apiQ.id,
          title: apiQ.title,
          content: apiQ.description || '',
          attachedCode: apiQ.attachedCode || '',
          author: {
            id: apiQ.user?.id || apiQ.id,
            username: apiQ.user?.username || 'Anonymous'
          },
          answersCount,
          likes: localLikeData.likes,
          dislikes: localLikeData.dislikes,
          commentsCount: 0,
          isLiked: localLikeData.isLiked,
          isDisliked: localLikeData.isDisliked,
          isAnswered: apiQ.isResolved || false,
          isOwner: apiQ.user?.id === user?.id
        };
      });
    }
    return [];
  }, [questionsResponse, user, localLikes]);


  const questions = useMemo(() => {
    let sortedQuestions = [...allQuestions];
    
    switch (sortBy) {
      case 'popular':
        sortedQuestions.sort((a, b) => (b.likes - b.dislikes) - (a.likes - a.dislikes));
        break;
      case 'unanswered':
        sortedQuestions = sortedQuestions.filter(q => q.answersCount === 0);
        break;
    }
    
    return sortedQuestions;
  }, [allQuestions, sortBy]);

  const handleLike = (questionId: string) => {
    if (!user) return;
    
    setLocalLikes(prev => {
      const current = prev[questionId] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
      
      if (current.isLiked) {
        return {
          ...prev,
          [questionId]: {
            ...current,
            likes: Math.max(0, current.likes - 1),
            isLiked: false
          }
        };
      } else {
        const newState = {
          ...current,
          likes: current.likes + 1,
          isLiked: true
        };
        
        if (current.isDisliked) {
          newState.dislikes = Math.max(0, current.dislikes - 1);
          newState.isDisliked = false;
        }
        
        return {
          ...prev,
          [questionId]: newState
        };
      }
    });
  };

  const handleDislike = (questionId: string) => {
    if (!user) return;
    
    setLocalLikes(prev => {
      const current = prev[questionId] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
      
      if (current.isDisliked) {
        return {
          ...prev,
          [questionId]: {
            ...current,
            dislikes: Math.max(0, current.dislikes - 1),
            isDisliked: false
          }
        };
      } else {
        const newState = {
          ...current,
          dislikes: current.dislikes + 1,
          isDisliked: true
        };
        if (current.isLiked) {
          newState.likes = Math.max(0, current.likes - 1);
          newState.isLiked = false;
        }
        
        return {
          ...prev,
          [questionId]: newState
        };
      }
    });
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (window.confirm('Are you sure you want to delete this question? This action cannot be undone.')) {
      try {
        await deleteQuestion(questionId).unwrap();
      } catch (error: unknown) {
        console.error('Error deleting question:', error);
        const errorMessage = (error as { data?: { message?: string } })?.data?.message || 'Failed to delete question. Please try again.';
        alert(`Failed to delete question: ${errorMessage}`);
      }
    }
  };

  const filteredQuestions = questions.filter(question => {
    const matchesSearch = question.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          question.content.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });



  return (
    <Box maxWidth="xl" mx="auto">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
            Questions
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Ask questions and get help from the community
          </Typography>
        </Box>
        {user && (
          <Button
            component={Link}
            to="/create-question"
            variant="contained"
            startIcon={<AddIcon />}
            size="large"
          >
            Ask Question
          </Button>
        )}
      </Box>

      <Card elevation={1} sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" flexDirection={{ xs: 'column', lg: 'row' }} gap={2}>
            <Box flex={1}>
              <TextField
                fullWidth
                placeholder="Search questions or content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
                size="small"
              />
            </Box>
            <Box display="flex" gap={1}>
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel>Sort by</InputLabel>
                <Select
                  value={sortBy}
                  label="Sort by"
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                >
                  <MenuItem value="popular">Most Popular</MenuItem>
                  <MenuItem value="unanswered">Unanswered</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {isLoading ? (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {filteredQuestions.map((question) => (
            <Card key={question.id} elevation={1} sx={{ '&:hover': { elevation: 3 } }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
                  <Box flex={1}>
                    <Typography
                      component={Link}
                      to={`/question/${question.id}`}
                      variant="h5"
                      sx={{
                        textDecoration: 'none',
                        color: 'text.primary',
                        '&:hover': { color: 'primary.main' },
                        fontWeight: 600,
                        mb: 2,
                      }}
                    >
                      {question.title}
                    </Typography>
                    
                    <Box display="flex" alignItems="center" gap={3} mb={2}>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <PersonIcon fontSize="small" color="action" />
                        <Typography
                          component={Link}
                          to={`/user/${question.author.id}`}
                          variant="body2"
                          color="text.secondary"
                          sx={{ textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
                        >
                          {question.author.username}
                        </Typography>
                      </Box>
                      {question.isAnswered && (
                        <Box display="flex" alignItems="center" gap={0.5} color="success.main">
                          <CheckCircleIcon fontSize="small" />
                          <Typography variant="body2" color="success.main">
                            Answered
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Box>
                </Box>

                <Typography variant="body1" color="text.primary" sx={{ mb: 3, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {question.content}
                </Typography>

                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box display="flex" alignItems="center" gap={1}>
                  </Box>

                  <Box display="flex" alignItems="center" gap={2}>
                    {user ? (
                      <>
                        <Button
                          onClick={() => handleLike(question.id)}
                          size="small"
                          color={question.isLiked ? 'primary' : 'inherit'}
                          startIcon={<ThumbUpIcon />}
                          variant={question.isLiked ? 'contained' : 'outlined'}
                        >
                          {question.likes}
                        </Button>
                        <Button
                          onClick={() => handleDislike(question.id)}
                          size="small"
                          color={question.isDisliked ? 'error' : 'inherit'}
                          startIcon={<ThumbDownIcon />}
                          variant={question.isDisliked ? 'contained' : 'outlined'}
                        >
                          {question.dislikes}
                        </Button>
                      </>
                    ) : (
                      <Box display="flex" alignItems="center" gap={2} color="text.secondary">
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <ThumbUpIcon fontSize="small" />
                          <Typography variant="body2">{question.likes}</Typography>
                        </Box>
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <ThumbDownIcon fontSize="small" />
                          <Typography variant="body2">{question.dislikes}</Typography>
                        </Box>
                      </Box>
                    )}

                    <Box display="flex" alignItems="center" gap={0.5}>
                      <CommentIcon fontSize="small" color="action" />
                      <Typography
                        component={Link}
                        to={`/question/${question.id}`}
                        variant="body2"
                        color="text.secondary"
                        sx={{ textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
                      >
                        {question.answersCount} answers
                      </Typography>
                    </Box>

                    {question.isOwner && (
                      <Box display="flex" alignItems="center" gap={1}>
                        <IconButton
                          component={Link}
                          to={`/edit-question/${question.id}`}
                          size="small"
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteQuestion(question.id)}
                          disabled={isDeletingQuestion}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    )}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      {!isLoading && filteredQuestions.length === 0 && (
        <Paper elevation={0} sx={{ p: 6, textAlign: 'center' }}>
          <HelpIcon sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            No questions found
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Try adjusting your search terms or filters
          </Typography>
          {user && (
            <Button
              component={Link}
              to="/create-question"
              variant="contained"
              startIcon={<AddIcon />}
              size="large"
            >
              Ask the First Question
            </Button>
          )}
        </Paper>
      )}
    </Box>
  );
};

export { Questions };
