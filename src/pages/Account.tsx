import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useGetUserStatisticQuery, useUpdateProfileMutation, useUpdatePasswordMutation, useDeleteUserMutation } from '../store/api/apiSlice';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  TextField,
  Avatar,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
  BarChart as BarChartIcon,
  Edit as EditIcon,
  Lock as LockIcon,
  Save as SaveIcon,
  Close as CloseIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';

const Account: React.FC = () => {
  const { user, logout } = useAuth();
  const { data: userStatisticResponse, isLoading: statisticLoading } = useGetUserStatisticQuery(
    user?.id || '',
    { skip: !user?.id }
  );
  const [updateProfile, { isLoading: isUpdatingProfile }] = useUpdateProfileMutation();
  const [updatePassword, { isLoading: isUpdatingPassword }] = useUpdatePasswordMutation();
  const [deleteUser, { isLoading: isDeletingUser }] = useDeleteUserMutation();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [profileData, setProfileData] = useState({
    username: user?.username || ''
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState<string[]>([]);

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);

    try {
      if (!profileData.username.trim()) {
        setErrors(['Username is required']);
        return;
      }
      
      await updateProfile({ username: profileData.username }).unwrap();
      setIsEditingProfile(false);
      window.location.reload(); 
    } catch (error: unknown) {
      const errorMessage = (error as { data?: { message?: string } })?.data?.message || 'Failed to update profile';
      setErrors([errorMessage]);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);

    try {
      if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
        setErrors(['All password fields are required']);
        return;
      }
      
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        setErrors(['New passwords do not match']);
        return;
      }
      
      const passwordErrors = validatePassword(passwordData.newPassword);
      if (passwordErrors.length > 0) {
        setErrors(passwordErrors);
        return;
      }
      
      await updatePassword({
        oldPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      }).unwrap();
      
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setIsChangingPassword(false);
    } catch (error: unknown) {
      const errorMessage = (error as { data?: { message?: string } })?.data?.message || 'Failed to change password';
      setErrors([errorMessage]);
    }
  };

  const cancelEdit = () => {
    setProfileData({
      username: user?.username || ''
    });
    setIsEditingProfile(false);
    setErrors([]);
  };

  const cancelPasswordChange = () => {
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setIsChangingPassword(false);
    setErrors([]);
  };

  const handleDeleteAccount = async () => {
    const confirmText = 'DELETE MY ACCOUNT';
    const userInput = window.prompt(
      `⚠️ WARNING: This action cannot be undone!\n\nThis will permanently delete your account and all your data (posts, comments, etc.).\n\nType "${confirmText}" to confirm:`
    );
    
    if (userInput === confirmText) {
      try {
        await deleteUser().unwrap();
        await logout();
        window.location.href = '/';
      } catch (error: unknown) {
        const errorMessage = (error as { data?: { message?: string } })?.data?.message || 'Failed to delete account';
        setErrors([errorMessage]);
      }
    }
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
    
    if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }
    
    return errors;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!user) {
    return (
      <Box maxWidth="lg" mx="auto" textAlign="center" py={12}>
        <Typography variant="h4" gutterBottom>
          Please log in to view your account
        </Typography>
      </Box>
    );
  }

  return (
    <Box maxWidth="lg" mx="auto">
      <Box mb={4}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          My Account
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Manage your profile and account settings
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 3 }}>
        <Box sx={{ flex: { lg: 2 } }}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
                  Profile Information
                </Typography>
                {!isEditingProfile && (
                  <Button
                    startIcon={<EditIcon />}
                    onClick={() => setIsEditingProfile(true)}
                    variant="outlined"
                    color="primary"
                  >
                    Edit
                  </Button>
                )}
              </Box>

              {errors.length > 0 && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {errors.map((error, index) => (
                    <div key={index}>{error}</div>
                  ))}
                </Alert>
              )}

              {isEditingProfile ? (
                <Box component="form" onSubmit={handleSaveProfile} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <TextField
                    label="Username"
                    name="username"
                    value={profileData.username}
                    onChange={handleProfileChange}
                    fullWidth
                    required
                  />
                  

                  <Box display="flex" gap={2}>
                    <Button
                      type="submit"
                      disabled={isUpdatingProfile}
                      variant="contained"
                      startIcon={isUpdatingProfile ? <CircularProgress size={16} /> : <SaveIcon />}
                    >
                      {isUpdatingProfile ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button
                      type="button"
                      onClick={cancelEdit}
                      variant="outlined"
                      startIcon={<CloseIcon />}
                    >
                      Cancel
                    </Button>
                  </Box>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <PersonIcon color="action" />
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Username
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 500 }}>
                        {user.username}
                      </Typography>
                    </Box>
                  </Box>
                  
                  
                  <Box display="flex" alignItems="center" gap={2}>
                    <CalendarIcon color="action" />
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Member since
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 500 }}>
                        {formatDate(user.createdAt)}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>

          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
                  Change Password
                </Typography>
                {!isChangingPassword && (
                  <Button
                    startIcon={<LockIcon />}
                    onClick={() => setIsChangingPassword(true)}
                    variant="outlined"
                    color="primary"
                  >
                    Change
                  </Button>
                )}
              </Box>

              {isChangingPassword ? (
                <Box component="form" onSubmit={handleChangePassword} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <TextField
                    label="Current Password"
                    name="currentPassword"
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    fullWidth
                    required
                  />
                  
                  <TextField
                    label="New Password"
                    name="newPassword"
                    type="password"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    fullWidth
                    required
                  />
                  
                  <TextField
                    label="Confirm New Password"
                    name="confirmPassword"
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    fullWidth
                    required
                  />

                  <Box display="flex" gap={2}>
                    <Button
                      type="submit"
                      disabled={isUpdatingPassword}
                      variant="contained"
                      startIcon={isUpdatingPassword ? <CircularProgress size={16} /> : <SaveIcon />}
                    >
                      {isUpdatingPassword ? 'Changing...' : 'Change Password'}
                    </Button>
                    <Button
                      type="button"
                      onClick={cancelPasswordChange}
                      variant="outlined"
                      startIcon={<CloseIcon />}
                    >
                      Cancel
                    </Button>
                  </Box>
                </Box>
              ) : (
                <Typography color="text.secondary">
                  Click "Change" to update your password
                </Typography>
              )}
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ flex: { lg: 1 } }}>
          <Card>
            <CardContent>
              <Typography variant="h5" component="h2" sx={{ fontWeight: 600, mb: 3 }}>
                Statistics
              </Typography>
              
              {statisticLoading ? (
                <Box display="flex" justifyContent="center" py={4}>
                  <CircularProgress />
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ bgcolor: 'primary.light' }}>
                      <BarChartIcon color="primary" />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Posts Created
                      </Typography>
                      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                        {userStatisticResponse?.data?.statistic?.snippetsCount || 0}
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ bgcolor: 'success.light' }}>
                      <BarChartIcon color="success" />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Comments Made
                      </Typography>
                      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                        {userStatisticResponse?.data?.statistic?.commentsCount || 0}
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ bgcolor: 'warning.light' }}>
                      <BarChartIcon color="warning" />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Likes Received
                      </Typography>
                      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                        {userStatisticResponse?.data?.statistic?.likesCount || 0} 
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ bgcolor: 'info.light' }}>
                      <BarChartIcon color="info" />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Questions Asked
                      </Typography>
                      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                        {userStatisticResponse?.data?.statistic?.questionsCount || 0}
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ bgcolor: 'secondary.light' }}>
                      <BarChartIcon color="secondary" />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        Answers Given
                      </Typography>
                      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                        {(userStatisticResponse?.data?.statistic?.correctAnswersCount || 0) + (userStatisticResponse?.data?.statistic?.regularAnswersCount || 0)}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>

          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h5" component="h2" sx={{ fontWeight: 600, mb: 3 }}>
                Account Actions
              </Typography>
              
              <Button
                onClick={logout}
                variant="outlined"
                color="error"
                fullWidth
                startIcon={<CloseIcon />}
                sx={{ 
                  borderColor: 'error.main',
                  color: 'error.main',
                  '&:hover': {
                    borderColor: 'error.dark',
                    backgroundColor: 'error.light',
                    color: 'error.dark',
                  }
                }}
              >
                Sign Out
              </Button>
              
              <Button
                onClick={handleDeleteAccount}
                disabled={isDeletingUser}
                variant="contained"
                color="error"
                fullWidth
                startIcon={isDeletingUser ? <CircularProgress size={16} /> : <DeleteIcon />}
                sx={{ 
                  mt: 2,
                  backgroundColor: 'error.main',
                  '&:hover': {
                    backgroundColor: 'error.dark',
                  },
                  '&:disabled': {
                    backgroundColor: 'error.light',
                  }
                }}
              >
                {isDeletingUser ? 'Deleting Account...' : 'Delete Account'}
              </Button>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};

export { Account };
