import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Send as SendIcon,
} from '@mui/icons-material';

interface AnswerFormProps {
  onSubmit: (content: string) => Promise<void>;
  isSubmitting: boolean;
  error: string | null;
}

const AnswerForm: React.FC<AnswerFormProps> = ({
  onSubmit,
  isSubmitting,
  error,
}) => {
  const { user } = useAuth();
  const [content, setContent] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    
    try {
      await onSubmit(content);
      setContent('');
    } catch (err) {
      console.error('Error submitting answer:', err);
    }
  };

  if (!user) {
    return (
      <Card elevation={1} sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Answer this question
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Please log in to answer this question.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card elevation={1} sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Your Answer
        </Typography>
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            multiline
            rows={6}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your answer here..."
            variant="outlined"
            sx={{ mb: 2 }}
            disabled={isSubmitting}
          />
          
          <Button
            type="submit"
            variant="contained"
            startIcon={isSubmitting ? <CircularProgress size={20} /> : <SendIcon />}
            disabled={!content.trim() || isSubmitting}
          >
            {isSubmitting ? 'Posting...' : 'Post Answer'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default AnswerForm;
