import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  IconButton,
  Avatar,
  List,
  Chip,
} from '@mui/material';
import {
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Person as PersonIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';

interface Answer {
  id: string;
  content: string;
  author: {
    id: string;
    username: string;
  };
  likes: number;
  dislikes: number;
  isLiked?: boolean;
  isDisliked?: boolean;
  isCorrect?: boolean;
}

interface AnswerListProps {
  answers: Answer[];
  onLike: (answerId: string) => void;
  onDislike: (answerId: string) => void;
  onMarkCorrect: (answerId: string) => void;
  onDelete: (answerId: string) => void;
  isMarking: boolean;
  isDeleting: boolean;
  questionOwnerId?: string;
}

const AnswerList: React.FC<AnswerListProps> = ({
  answers,
  onLike,
  onDislike,
  onMarkCorrect,
  onDelete,
  isMarking,
  isDeleting,
  questionOwnerId,
}) => {
  const { user } = useAuth();

  if (answers.length === 0) {
    return (
      <Box textAlign="center" py={4}>
        <Typography variant="h6" color="text.secondary">
          No answers yet
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Be the first to answer this question!
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold', mb: 3 }}>
        Answers ({answers.length})
      </Typography>
      
      <List sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {answers.map((answer) => (
          <Card key={answer.id} elevation={1}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                <Box display="flex" alignItems="center" gap={1}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                    <PersonIcon fontSize="small" />
                  </Avatar>
                  <Box>
                    <Typography
                      component={Link}
                      to={`/user/${answer.author.id}`}
                      variant="subtitle2"
                      sx={{ textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
                    >
                      {answer.author.username}
                    </Typography>
                  </Box>
                </Box>
                
                <Box display="flex" alignItems="center" gap={1}>
                  {answer.isCorrect && (
                    <Chip
                      icon={<CheckCircleIcon />}
                      label="Correct Answer"
                      color="success"
                      size="small"
                    />
                  )}
                  
                  {questionOwnerId === user?.id && !answer.isCorrect && (
                    <IconButton
                      size="small"
                      color="success"
                      onClick={() => onMarkCorrect(answer.id)}
                      disabled={isMarking}
                    >
                      <CheckCircleIcon fontSize="small" />
                    </IconButton>
                  )}
                  
                  {answer.author.id === user?.id && (
                    <>
                      <IconButton
                        component={Link}
                        to={`/edit-answer/${answer.id}`}
                        size="small"
                        color="primary"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => onDelete(answer.id)}
                        disabled={isDeleting}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </>
                  )}
                </Box>
              </Box>
              
              <Typography variant="body1" sx={{ mb: 2, whiteSpace: 'pre-wrap' }}>
                {answer.content}
              </Typography>
            </CardContent>
            
            <CardActions>
              <Box display="flex" alignItems="center" gap={1}>
                <IconButton
                  size="small"
                  onClick={() => onLike(answer.id)}
                  disabled={!user}
                  color={answer.isLiked ? 'primary' : 'default'}
                >
                  <ThumbUpIcon fontSize="small" />
                </IconButton>
                <Typography variant="body2" color="text.secondary">
                  {answer.likes}
                </Typography>
                
                <IconButton
                  size="small"
                  onClick={() => onDislike(answer.id)}
                  disabled={!user}
                  color={answer.isDisliked ? 'error' : 'default'}
                >
                  <ThumbDownIcon fontSize="small" />
                </IconButton>
                <Typography variant="body2" color="text.secondary">
                  {answer.dislikes}
                </Typography>
              </Box>
            </CardActions>
          </Card>
        ))}
      </List>
    </Box>
  );
};

export default AnswerList;
