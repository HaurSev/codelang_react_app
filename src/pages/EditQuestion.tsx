import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useGetQuestionsQuery, useUpdateQuestionMutation } from '../store/api/apiSlice';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  CircularProgress,
  Alert,
  Paper,
} from '@mui/material';
import {
  Save as SaveIcon,
} from '@mui/icons-material';

const EditQuestion: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    attachedCode: ''
  });
  const [errors, setErrors] = useState<string[]>([]);

  const { data: questionsResponse, isLoading, error } = useGetQuestionsQuery();
  const [updateQuestion, { isLoading: isUpdating }] = useUpdateQuestionMutation();

  useEffect(() => {
    if (questionsResponse?.data?.data && id) {
      const question = questionsResponse.data.data.find((q) => q.id === id);
      
      if (question) {
        setFormData({
          title: question.title,
          content: question.description || '',
          attachedCode: question.attachedCode || ''
        });
      } else {
        setErrors(['Question not found']);
      }
    } else if (error) {
      setErrors(['Failed to load question']);
    }
  }, [questionsResponse, id, error]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors.length > 0) {
      setErrors([]);
    }
  };


  const validateForm = () => {
    const newErrors: string[] = [];
    
    if (!formData.title.trim()) {
      newErrors.push('Title is required');
    } else if (formData.title.length < 10) {
      newErrors.push('Title must be at least 10 characters long');
    }
    
    if (!formData.content.trim()) {
      newErrors.push('Question content is required');
    } else if (formData.content.length < 20) {
      newErrors.push('Question content must be at least 20 characters long');
    }
    
    
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !id) {
      setErrors(['You must be logged in to edit a question']);
      return;
    }
    
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      await updateQuestion({
        id,
        title: formData.title,
        description: formData.content,
        attachedCode: formData.attachedCode
      }).unwrap();
      
      navigate(`/question/${id}`);
    } catch (error: unknown) {
      const errorMessage = (error as { data?: { message?: string } })?.data?.message || 'Failed to update question. Please try again.';
      setErrors([errorMessage]);
    }
  };

  const handleCancel = () => {
    navigate('/questions');
  };

  if (!user) {
    return (
      <Box maxWidth="lg" mx="auto" textAlign="center" py={12}>
        <Typography variant="h4" gutterBottom>
          Please log in to edit questions
        </Typography>
      </Box>
    );
  }

  if (isLoading) {
    return (
      <Box maxWidth="lg" mx="auto" display="flex" justifyContent="center" py={12}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box maxWidth="lg" mx="auto">
      <Box mb={4}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          Edit Question
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Update your question
        </Typography>
      </Box>

      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {errors.length > 0 && (
          <Alert severity="error">
            {errors.map((error, index) => (
              <div key={index}>{error}</div>
            ))}
          </Alert>
        )}

       
        <Card elevation={1}>
          <CardContent>
            <Typography variant="h6" component="label" gutterBottom sx={{ fontWeight: 600 }}>
              Question Title
            </Typography>
            <TextField
              fullWidth
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="What's your question? Be specific and descriptive."
              variant="outlined"
              sx={{ mb: 1 }}
            />
            <Typography variant="body2" color="text.secondary">
              Be specific and descriptive. A good title helps others understand your question.
            </Typography>
          </CardContent>
        </Card>

       
        <Card elevation={1}>
          <CardContent>
            <Typography variant="h6" component="label" gutterBottom sx={{ fontWeight: 600 }}>
              Question Details
            </Typography>
            <TextField
              fullWidth
              id="content"
              name="content"
              value={formData.content}
              onChange={handleChange}
              placeholder="Provide details about your question. Include any relevant code, error messages, or context that might help others understand and answer your question."
              multiline
              rows={8}
              variant="outlined"
              sx={{ mb: 1 }}
            />
            <Typography variant="body2" color="text.secondary">
              Include relevant details, code snippets, error messages, or any context that helps explain your question.
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" component="label" gutterBottom sx={{ fontWeight: 600 }}>
              Attached Code (Optional)
            </Typography>
            <TextField
              fullWidth
              id="attachedCode"
              name="attachedCode"
              value={formData.attachedCode}
              onChange={handleChange}
              placeholder="Paste any relevant code here (optional)"
              multiline
              rows={6}
              variant="outlined"
              sx={{ mb: 1 }}
            />
            <Typography variant="body2" color="text.secondary">
              If your question involves code, paste it here for better context.
            </Typography>
          </CardContent>
        </Card>


       
        <Paper elevation={0} sx={{ p: 3, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Question Guidelines
          </Typography>
          <Box component="ul" sx={{ m: 0, pl: 2 }}>
            <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
              Be specific and provide enough context
            </Typography>
            <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
              Include relevant code snippets if applicable
            </Typography>
            <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
              Mention what you've already tried
            </Typography>
            <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
              Use clear and descriptive language
            </Typography>
          </Box>
        </Paper>

       
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Button
            type="button"
            onClick={handleCancel}
            variant="outlined"
            size="large"
          >
            Cancel
          </Button>
          
          <Button
            type="submit"
            disabled={isUpdating}
            variant="contained"
            startIcon={isUpdating ? <CircularProgress size={16} /> : <SaveIcon />}
            size="large"
          >
            {isUpdating ? 'Saving Changes...' : 'Save Changes'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export { EditQuestion };
