import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Editor } from '@monaco-editor/react';
import { useGetSnippetsQuery, type Snippet } from '../store/api/apiSlice';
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

const EditPost: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    language: 'javascript',
    content: '',
    description: ''
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const { data: snippetsResponse, isLoading, error } = useGetSnippetsQuery();

  const languages = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'typescript', label: 'TypeScript' },
    { value: 'python', label: 'Python' },
    { value: 'java', label: 'Java' },
    { value: 'csharp', label: 'C#' },
    { value: 'cpp', label: 'C++' },
    { value: 'css', label: 'CSS' },
    { value: 'html', label: 'HTML' },
    { value: 'php', label: 'PHP' },
    { value: 'ruby', label: 'Ruby' },
    { value: 'go', label: 'Go' },
    { value: 'rust', label: 'Rust' },
    { value: 'swift', label: 'Swift' },
    { value: 'kotlin', label: 'Kotlin' },
    { value: 'sql', label: 'SQL' },
    { value: 'json', label: 'JSON' },
    { value: 'xml', label: 'XML' },
    { value: 'yaml', label: 'YAML' },
    { value: 'markdown', label: 'Markdown' },
    { value: 'bash', label: 'Bash' }
  ];

  
  useEffect(() => {
    if (snippetsResponse?.data?.data && id) {
      const snippet = snippetsResponse.data.data.find((s: Snippet) => s.id === id);
      
      if (snippet) {
        setFormData({
          title: `${snippet.language} snippet by ${snippet.user?.username || 'Unknown'}`,
          language: snippet.language,
          content: snippet.code,
          description: `Code snippet in ${snippet.language}`
        });
      } else {
        setErrors(['Post not found']);
      }
    } else if (error) {
      setErrors(['Failed to load post']);
    }
  }, [snippetsResponse, id, error]);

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

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSelectChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name as string]: value as string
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
    
    if (!formData.title.trim()) {
      newErrors.push('Title is required');
    } else if (formData.title.length < 5) {
      newErrors.push('Title must be at least 5 characters long');
    }
    
    if (!formData.content.trim()) {
      newErrors.push('Code content is required');
    } else if (formData.content.length < 10) {
      newErrors.push('Code content must be at least 10 characters long');
    }
    
    if (!formData.description.trim()) {
      newErrors.push('Description is required');
    } else if (formData.description.length < 10) {
      newErrors.push('Description must be at least 10 characters long');
    }
    
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !id) {
      setErrors(['You must be logged in to edit a post']);
      return;
    }
    
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Post update (mock):', {
        id,
        code: formData.content,
        language: formData.language
      });
      
      setErrors(['Post editing is not supported by the API. This is a mock implementation.']);
    } catch (error) {
      console.error('Error updating post:', error);
      setErrors(['Failed to update post. Please try again.']);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    navigate(`/post/${id}`);
  };

  if (!user) {
    return (
      <Box maxWidth="lg" mx="auto" textAlign="center" py={12}>
        <Typography variant="h4" gutterBottom>
          Please log in to edit posts
        </Typography>
      </Box>
    );
  }

  if (isLoading) {
    return (
      <Box maxWidth="xl" mx="auto" display="flex" justifyContent="center" py={12}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box maxWidth="xl" mx="auto">
      <Box mb={4}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          Edit Post
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Update your code snippet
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
              Post Title
            </Typography>
            <TextField
              fullWidth
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter a descriptive title for your code snippet"
              variant="outlined"
            />
          </CardContent>
        </Card>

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
                {languages.map((lang) => (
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
            <Typography variant="h6" component="label" gutterBottom sx={{ fontWeight: 600 }}>
              Description
            </Typography>
            <TextField
              fullWidth
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe what your code does, any requirements, or how to use it"
              multiline
              rows={4}
              variant="outlined"
            />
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
            disabled={isSaving}
            variant="contained"
            startIcon={isSaving ? <CircularProgress size={16} /> : <SaveIcon />}
            size="large"
          >
            {isSaving ? 'Saving Changes...' : 'Save Changes'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export { EditPost };
