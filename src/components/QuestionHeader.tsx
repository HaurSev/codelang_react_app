import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import type { Question } from '../types';
import {
  Box,
  Typography,
  Card,
  CardContent,
  IconButton,
  Paper,
  Chip,
} from '@mui/material';
import {
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Comment as CommentIcon,
  Person as PersonIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';

interface QuestionHeaderProps {
  question: Question;
  onLike: () => void;
  onDislike: () => void;
  onDelete: () => void;
  isDeleting: boolean;
}

const QuestionHeader: React.FC<QuestionHeaderProps> = ({
  question,
  onLike,
  onDislike,
  onDelete,
  isDeleting,
}) => {
  const { user } = useAuth();

  return (
    <Card elevation={1} sx={{ mb: 3 }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Box flex={1}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
              {question.title}
            </Typography>
            
            <Box display="flex" alignItems="center" gap={2} mb={2}>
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
                <Chip
                  icon={<CheckCircleIcon />}
                  label="Answered"
                  color="success"
                  size="small"
                />
              )}
            </Box>
          </Box>
          
          {question.isOwner && user && (
            <Box display="flex" gap={1}>
              <IconButton
                component={Link}
                to={`/edit-question/${question.id}`}
                size="small"
                color="primary"
              >
                <EditIcon fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                color="error"
                onClick={onDelete}
                disabled={isDeleting}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Box>
          )}
        </Box>

        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          {question.content}
        </Typography>

        {question.attachedCode && (
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              bgcolor: 'grey.50',
              fontFamily: 'monospace',
              fontSize: '0.875rem',
              overflow: 'auto',
              maxHeight: 300,
              mb: 3,
            }}
          >
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
              <code>{question.attachedCode}</code>
            </pre>
          </Paper>
        )}

        <Box display="flex" alignItems="center" gap={2}>
          <Box display="flex" alignItems="center" gap={1}>
            <IconButton
              size="small"
              onClick={onLike}
              disabled={!user}
              color={question.isLiked ? 'primary' : 'default'}
            >
              <ThumbUpIcon fontSize="small" />
            </IconButton>
            <Typography variant="body2" color="text.secondary">
              {question.likes}
            </Typography>
            
            <IconButton
              size="small"
              onClick={onDislike}
              disabled={!user}
              color={question.isDisliked ? 'error' : 'default'}
            >
              <ThumbDownIcon fontSize="small" />
            </IconButton>
            <Typography variant="body2" color="text.secondary">
              {question.dislikes}
            </Typography>
          </Box>
          
          <Box display="flex" alignItems="center" gap={0.5}>
            <CommentIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              {question.answersCount} answers
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default QuestionHeader;
