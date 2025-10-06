import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Editor } from '@monaco-editor/react';
import { useCreateSnippetMutation } from '../store/api/apiSlice';
import { LANGUAGES } from '../constants';
import type { SelectChangeEvent } from '@mui/material/Select';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  CircularProgress,
  Alert,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Save as SaveIcon,
  Close as CloseIcon,
  Code as CodeIcon,
} from '@mui/icons-material';

const CreatePost: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState<{
    language: string;
    content: string;
  }>({
    language: 'javascript',
    content: ''
  });
  const [errors, setErrors] = useState<string[]>([]);
  
  const [createSnippet, { isLoading }] = useCreateSnippetMutation();

  const handleSelectChange = (e: SelectChangeEvent) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const handleEditorChange = (value: string | undefined) => {
    setFormData(prev => ({
      ...prev,
      content: value || ''
    }));
  };

  const validateForm = () => {
    const newErrors: string[] = [];
    
    if (!formData.content.trim()) {
      newErrors.push('Code content is required');
    } else if (formData.content.length < 10) {
      newErrors.push('Code content must be at least 10 characters long');
    }
    
    
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      setErrors(['You must be logged in to create a post']);
      return;
    }
    
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

        try {
          await createSnippet({
            code: formData.content,
            language: formData.language
          }).unwrap();

          navigate('/');
        } catch (error) {
          console.error('Error creating snippet:', error);
          setErrors(['An error occurred while creating the snippet. Please try again.']);
        }
  };

  const handleCancel = () => {
    navigate('/');
  };

  if (!user) {
    return (
      <Box maxWidth="lg" mx="auto" textAlign="center" py={12}>
        <Typography variant="h4" gutterBottom>
          Please log in to create a post
        </Typography>
      </Box>
    );
  }

  return (
    <Box maxWidth="xl" mx="auto">
      <Box mb={4}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          Create New Post
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Share your code snippet with the community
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
              Programming Language
            </Typography>
            <FormControl fullWidth>
              <InputLabel>Language</InputLabel>
              <Select
                id="language"
                name="language"
                value={formData.language}
                onChange={handleSelectChange}
                label="Language"
              >
                {LANGUAGES.map((lang) => (
                  <MenuItem key={lang.value} value={lang.value}>
                    {lang.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </CardContent>
        </Card>


      
        <Card elevation={1}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={1} mb={2}>
              <CodeIcon color="action" />
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Code Content
              </Typography>
            </Box>
            <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
              <Editor
                height="400px"
                language={formData.language}
                value={formData.content}
                onChange={handleEditorChange}
                theme="vs-light"
                options={{
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  fontSize: 14,
                  lineNumbers: 'on',
                  roundedSelection: false,
                  scrollbar: {
                    vertical: 'auto',
                    horizontal: 'auto'
                  },
                  automaticLayout: true,
                  wordWrap: 'on'
                }}
              />
            </Paper>
          </CardContent>
        </Card>

        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Button
            type="button"
            onClick={handleCancel}
            variant="outlined"
            startIcon={<CloseIcon />}
            size="large"
          >
            Cancel
          </Button>
          
          <Button
            type="submit"
            disabled={isLoading}
            variant="contained"
            startIcon={isLoading ? <CircularProgress size={16} /> : <SaveIcon />}
            size="large"
          >
            {isLoading ? 'Creating Post...' : 'Create Post'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export { CreatePost };
