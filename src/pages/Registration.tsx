import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ROUTES } from '../constants';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  CircularProgress,
  Alert,
  Container,
} from '@mui/material';
import {
  PersonAdd as PersonAddIcon,
  Person as PersonIcon,
  Lock as LockIcon,
  LockOutlined as LockOutlinedIcon,
} from '@mui/icons-material';

const Registration: React.FC = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
    
    if (!formData.username.trim()) {
      newErrors.push('Username is required');
    } else if (formData.username.length < 5) {
      newErrors.push('Username must be at least 5 characters long');
    }
    
    if (!formData.password) {
      newErrors.push('Password is required');
    } else {
      const passwordErrors = validatePassword(formData.password);
      newErrors.push(...passwordErrors);
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.push('Passwords do not match');
    }
    
    return newErrors;
  };

  const validatePassword = (password: string): string[] => {
    const errors: string[] = [];
    
    if (password.length < 6) {
      errors.push('Password must be at least 6 characters long');
    }
    
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    
    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/i.test(password)) {
      errors.push('Password must contain at least one special character');
    }
    
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    try {
      const success = await register(formData.username, formData.password, formData.confirmPassword);
      if (success) {
        navigate(ROUTES.LOGIN);
      } else {
        setErrors(['Registration failed. Please try again, or check if the API server is running.']);
      }
    } catch {
      setErrors(['An error occurred during registration. Please check if the API server is running.']);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        py: 3,
      }}
    >
      <Container maxWidth="sm">
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              bgcolor: 'primary.main',
              borderRadius: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 2,
            }}
          >
            <Typography variant="h4" sx={{ color: 'white', fontWeight: 'bold' }}>
              CODELANG
            </Typography>
          </Box>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
            Create your account
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Join our developer community
          </Typography>
        </Box>

        <Card elevation={3}>
          <CardContent sx={{ p: 4 }}>
            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {errors.length > 0 && (
                <Alert severity="error">
                  {errors.map((error, index) => (
                    <Box key={index} component="span" sx={{ display: 'block' }}>
                      {error}
                    </Box>
                  ))}
                </Alert>
              )}

              <TextField
                fullWidth
                id="username"
                name="username"
                label="Username"
                type="text"
                required
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter your username"
                slotProps={{
                  input: {
                    startAdornment: <PersonIcon sx={{ mr: 1, color: 'action.active' }} />,
                  }
                }}
              />

              <TextField
                fullWidth
                id="password"
                name="password"
                label="Password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                helperText="Password must be at least 6 characters with uppercase, lowercase, number, and special character"
                slotProps={{
                  input: {
                    startAdornment: <LockIcon sx={{ mr: 1, color: 'action.active' }} />,
                  }
                }}
              />

              <TextField
                fullWidth
                id="confirmPassword"
                name="confirmPassword"
                label="Confirm Password"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                slotProps={{
                  input: {
                    startAdornment: <LockOutlinedIcon sx={{ mr: 1, color: 'action.active' }} />,
                  }
                }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={isLoading}
                startIcon={isLoading ? <CircularProgress size={20} /> : <PersonAddIcon />}
                sx={{ mt: 2 }}
              >
                {isLoading ? 'Creating account...' : 'Create account'}
              </Button>
            </Box>

            <Box sx={{ mt: 4 }}>
              <Box sx={{ position: 'relative', mb: 3 }}>
                <Box
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: 0,
                    right: 0,
                    height: 1,
                    bgcolor: 'divider',
                  }}
                />
                <Box
                  sx={{
                    position: 'relative',
                    display: 'flex',
                    justifyContent: 'center',
                    bgcolor: 'background.paper',
                    px: 2,
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Already have an account?
                  </Typography>
                </Box>
              </Box>

              <Button
                component={Link}
                to={ROUTES.LOGIN}
                fullWidth
                variant="outlined"
                size="large"
              >
                Sign in to your account
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export { Registration };