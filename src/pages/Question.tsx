import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useGetQuestionsQuery, useGetAnswersQuery, useCreateAnswerMutation, type Answer as ApiAnswer, type Question as ApiQuestion } from '../store/api/apiSlice';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  IconButton,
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

interface Question {
  id: string;
  title: string;
  content: string;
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

const Question: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [question, setQuestion] = useState<Question | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [localLikes, setLocalLikes] = useState<Record<string, { likes: number; dislikes: number; isLiked: boolean; isDisliked: boolean }>>({});

  const { data: questionsResponse, isLoading: questionsLoading } = useGetQuestionsQuery();
  const { data: answersResponse, isLoading: answersLoading, error: answersError } = useGetAnswersQuery(
    id ? { questionId: id } : { questionId: '0' },
    { skip: !id }
  );
  const [createAnswer] = useCreateAnswerMutation();

  useEffect(() => {
    if (answersError) {
      console.log('Answers error:', answersError);
    }
    if (answersResponse) {
      console.log('Answers loaded successfully:', answersResponse.data?.length || 0, 'answers');
    }
  }, [answersError, answersResponse]);

  const isLoading = questionsLoading || answersLoading;

  useEffect(() => {
    try {
    if (questionsResponse?.data?.data && id) {
      const apiQuestion = questionsResponse.data.data.find((q: ApiQuestion) => q.id === id);
      
        if (apiQuestion && apiQuestion.id && apiQuestion.title) {
        const localLikeData = localLikes[apiQuestion.id] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
        const questionData: Question = {
          id: apiQuestion.id,
            title: apiQuestion.title || 'Untitled Question',
            content: apiQuestion.description || 'No description provided',
          author: {
            id: apiQuestion.user?.id || apiQuestion.id,
            username: apiQuestion.user?.username || 'Unknown'
          },
          createdAt: new Date().toISOString(),
          likes: localLikeData.likes,
          dislikes: localLikeData.dislikes,
          commentsCount: apiQuestion.answers?.length || 0,
          views: 0,
          isLiked: localLikeData.isLiked,
          isDisliked: localLikeData.isDisliked,
            isOwner: !!(user?.id && apiQuestion.user?.id && user.id === apiQuestion.user.id)
        };
        setQuestion(questionData);
      } else {
          console.warn('Question not found or invalid data:', apiQuestion);
        setQuestion(null);
      }
    } else if (!questionsLoading) {
        setQuestion(null);
      }
    } catch (error) {
      console.error('Error loading question data:', error);
      setQuestion(null);
    }
  }, [questionsResponse, id, user?.id, user?.username, questionsLoading, localLikes]);

  useEffect(() => {
    try {
      if (answersResponse?.data && question) {
        const questionAnswers = answersResponse.data;
        console.log('Processing', questionAnswers.length, 'answers for question:', question.title);
        
        const comments: Comment[] = Array.isArray(questionAnswers) 
          ? questionAnswers
              .filter((answer: ApiAnswer) => answer.id && answer.content)
              .map((answer: ApiAnswer) => {
                const localLikeData = localLikes[answer.id] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
                return {
        id: answer.id,
        content: answer.content,
        author: {
                  id: answer.user?.id || answer.id,
                  username: answer.user?.username || 'Unknown'
        },
        createdAt: new Date().toISOString(),
        likes: localLikeData.likes,
        dislikes: localLikeData.dislikes,
        isLiked: localLikeData.isLiked,
        isDisliked: localLikeData.isDisliked
                };
              })
          : [];
      setComments(comments);
      } else if (!answersLoading && question) {
        console.log('No answers found for question');
        setComments([]);
      }
    } catch (error) {
      console.error('Error loading answers data:', error);
      setComments([]);
    }
  }, [answersResponse, answersLoading, question, localLikes]);


  const handleLike = () => {
    if (!user || !question) return;

    setLocalLikes(prev => {
      const current = prev[question.id] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
      
      if (current.isLiked) {
        return {
          ...prev,
          [question.id]: {
            ...current,
            likes: Math.max(0, current.likes - 1),
            isLiked: false
          }
        };
      } else {
        return {
          ...prev,
          [question.id]: {
            likes: current.likes + 1,
            dislikes: current.isDisliked ? Math.max(0, current.dislikes - 1) : current.dislikes,
            isLiked: true,
            isDisliked: false
          }
        };
      }
    });
  };

  const handleDislike = () => {
    if (!user || !question) return;

    setLocalLikes(prev => {
      const current = prev[question.id] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
      
      if (current.isDisliked) {
        return {
          ...prev,
          [question.id]: {
            ...current,
            dislikes: Math.max(0, current.dislikes - 1),
            isDisliked: false
          }
        };
      } else {
        return {
          ...prev,
          [question.id]: {
            likes: current.isLiked ? Math.max(0, current.likes - 1) : current.likes,
            dislikes: current.dislikes + 1,
            isLiked: false,
            isDisliked: true
          }
        };
      }
    });
  };

  const handleAnswerLike = (answerId: string) => {
    if (!user) return;

    setLocalLikes(prev => {
      const current = prev[answerId] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
      
      if (current.isLiked) {
        return {
          ...prev,
          [answerId]: {
            ...current,
            likes: Math.max(0, current.likes - 1),
            isLiked: false
          }
        };
      } else {
        return {
          ...prev,
          [answerId]: {
            likes: current.likes + 1,
            dislikes: current.isDisliked ? Math.max(0, current.dislikes - 1) : current.dislikes,
            isLiked: true,
            isDisliked: false
          }
        };
      }
    });
  };

  const handleAnswerDislike = (answerId: string) => {
    if (!user) return;

    setLocalLikes(prev => {
      const current = prev[answerId] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
      
      if (current.isDisliked) {
        return {
          ...prev,
          [answerId]: {
            ...current,
            dislikes: Math.max(0, current.dislikes - 1),
            isDisliked: false
          }
        };
      } else {
        return {
          ...prev,
          [answerId]: {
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
    
    if (!user || !question || !newComment.trim() || !id) return;

    setIsSubmittingComment(true);
    setSubmitError(null);
    
    try {
      console.log('Submitting answer:', { content: newComment.trim(), questionId: id });
      
      const response = await createAnswer({
        content: newComment.trim(),
        questionId: id
      }).unwrap();

      console.log('Answer response:', response);

      if (response.data) {
        const newCommentObj: Comment = {
          id: response.data.id,
          content: newComment.trim(),
          author: {
            id: user.id || 'unknown',
            username: user.username || 'Unknown'
          },
          createdAt: new Date().toISOString(),
          likes: 0,
          dislikes: 0,
          isLiked: false,
          isDisliked: false
        };
        
        setComments(prev => [newCommentObj, ...prev]);
        setNewComment('');
        
        setQuestion(prev => prev ? { ...prev, commentsCount: prev.commentsCount + 1 } : null);
        
        console.log('Answer submitted successfully:', response.data);
      } else {
        setSubmitError('Failed to submit answer. Please try again.');
      }
    } catch (error: unknown) {
      console.error('Error submitting answer:', error);
      const errorMessage = error && typeof error === 'object' && 'data' in error 
        ? (error as { data?: { message?: string } }).data?.message 
        : 'Failed to submit answer. Please try again.';
      setSubmitError(errorMessage || 'Failed to submit answer. Please try again.');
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

  if (!id) {
    return (
      <Box sx={{ textAlign: 'center', py: 6 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Invalid Question ID
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          No question ID provided.
        </Typography>
        <Button
          component={Link}
          to="/questions"
          variant="contained"
          size="large"
        >
          Back to Questions
        </Button>
      </Box>
    );
  }

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!question) {
    return (
      <Box sx={{ textAlign: 'center', py: 6 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Question Not Found
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          The question you're looking for doesn't exist or has been removed.
        </Typography>
        <Button
          component={Link}
            to="/questions"
          variant="contained"
          size="large"
          >
            Back to Questions
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: '1200px', mx: 'auto' }}>
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                {question.title}
              </Typography>
              
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <PersonIcon fontSize="small" />
                  <Button
                    component={Link}
                  to={`/user/${question.author.id}`}
                    variant="text"
                    size="small"
                    sx={{ textTransform: 'none', minWidth: 'auto', p: 0 }}
                >
                  {question.author.username}
                  </Button>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <CalendarIcon fontSize="small" />
                  <Typography variant="body2" color="text.secondary">
                    {formatDate(question.createdAt)}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <VisibilityIcon fontSize="small" />
                  <Typography variant="body2" color="text.secondary">
                    {question.views} views
                  </Typography>
                </Box>
              </Box>
            
            </Box>
          
          {question.isOwner && (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <IconButton
                  component={Link}
                to={`/edit-question/${question.id}`}
                  size="small"
                >
                  <EditIcon />
                </IconButton>
                <IconButton size="small" color="error">
                  <DeleteIcon />
                </IconButton>
              </Box>
            )}
          </Box>

          <Typography 
            variant="body1" 
            sx={{ 
              whiteSpace: 'pre-wrap', 
              mb: 3,
              lineHeight: 1.6
            }}
          >
            {question.content}
          </Typography>
        </CardContent>

        <CardActions>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {user ? (
              <>
                <Button
                  startIcon={<ThumbUpIcon />}
                  onClick={handleLike}
                  variant={question.isLiked ? "contained" : "outlined"}
                  size="small"
                  color={question.isLiked ? "primary" : "inherit"}
                >
                  {question.likes}
                </Button>
                <Button
                  startIcon={<ThumbDownIcon />}
                  onClick={handleDislike}
                  variant={question.isDisliked ? "contained" : "outlined"}
                  size="small"
                  color={question.isDisliked ? "error" : "inherit"}
                >
                  {question.dislikes}
                </Button>
              </>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Button
                  startIcon={<ThumbUpIcon />}
                  variant="outlined"
                  size="small"
                  disabled
                  sx={{ color: 'text.secondary', borderColor: 'text.secondary' }}
                >
                  {question.likes}
                </Button>
                <Button
                  startIcon={<ThumbDownIcon />}
                  variant="outlined"
                  size="small"
                  disabled
                  sx={{ color: 'text.secondary', borderColor: 'text.secondary' }}
                >
                  {question.dislikes}
                </Button>
              </Box>
            )}

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <CommentIcon fontSize="small" />
              <Typography variant="body2" color="text.secondary">
                {question.commentsCount} answers
              </Typography>
            </Box>
          </Box>
        </CardActions>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 600 }}>
            Answers
          </Typography>

          {answersError && (
            <Box sx={{ mb: 2, p: 2, bgcolor: 'error.light', borderRadius: 1 }}>
              <Typography variant="body2" color="error.dark">
                Error loading answers: {answersError.toString()}
              </Typography>
            </Box>
          )}

        {user && (
            <Paper sx={{ p: 2, mb: 3 }}>
              {submitError && (
                <Box sx={{ mb: 2, p: 2, bgcolor: 'error.light', borderRadius: 1 }}>
                  <Typography variant="body2" color="error.dark">
                    {submitError}
                  </Typography>
                </Box>
              )}
              <Box component="form" onSubmit={handleSubmitComment} sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write your answer..."
                  variant="outlined"
                  disabled={isSubmittingComment}
              />
                <Button
                type="submit"
                  variant="contained"
                disabled={!newComment.trim() || isSubmittingComment}
                  startIcon={<SendIcon />}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  {isSubmittingComment ? 'Posting...' : 'Post Answer'}
                </Button>
              </Box>
            </Paper>
        )}
    
          {answersLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : comments.length > 0 ? (
            <List>
              {comments.map((comment, index) => (
                <React.Fragment key={comment.id}>
                  <ListItem alignItems="flex-start" sx={{ px: 0 }}>
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        <PersonIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <Button
                            component={Link}
                      to={`/user/${comment.author.id}`}
                            variant="text"
                            size="small"
                            sx={{ textTransform: 'none', minWidth: 'auto', p: 0 }}
                    >
                      {comment.author.username}
                          </Button>
                          <Typography variant="caption" color="text.secondary">
                      {formatDate(comment.createdAt)}
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              whiteSpace: 'pre-wrap', 
                              mb: 1,
                              lineHeight: 1.5
                            }}
                          >
                            {comment.content}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 2 }}>
                            <Button
                              size="small"
                              startIcon={<ThumbUpIcon />}
                              sx={{ textTransform: 'none', minWidth: 'auto', p: 0 }}
                              onClick={() => handleAnswerLike(comment.id)}
                              color={comment.isLiked ? 'primary' : 'inherit'}
                            >
                              {comment.likes}
                            </Button>
                            <Button
                              size="small"
                              startIcon={<ThumbDownIcon />}
                              sx={{ textTransform: 'none', minWidth: 'auto', p: 0 }}
                              onClick={() => handleAnswerDislike(comment.id)}
                              color={comment.isDisliked ? 'error' : 'inherit'}
                            >
                              {comment.dislikes}
                            </Button>
                          </Box>
                        </Box>
                      }
                    />
                  </ListItem>
                  {index < comments.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          ) : (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <CommentIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
              <Typography variant="body1" color="text.secondary">
                No answers yet. Be the first to answer this question!
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export { Question };
