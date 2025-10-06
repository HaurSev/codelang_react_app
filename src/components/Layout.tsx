import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { DRAWER_WIDTH, NAV_ITEMS, USER_NAV_ITEMS, ROUTES } from '../constants';
import { LAYOUT_COLORS, LAYOUT_SPACING, LAYOUT_DIMENSIONS } from '../theme/theme';
import {
  AppBar,
  Toolbar,
  Typography,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Avatar,
  Box,
  Button,
  Divider,
} from '@mui/material';
import {
  Logout as LogoutIcon,
  Menu as MenuIcon,
  Code as CodeIcon,
  AccountCircle as UserIcon,
} from '@mui/icons-material';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate(ROUTES.HOME);
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const isActive = (path: string) => location.pathname === path;

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: LAYOUT_SPACING.userContainerPadding, display: 'flex', alignItems: 'center', gap: LAYOUT_SPACING.userContainerGap }}>
        <Avatar sx={{ bgcolor: LAYOUT_COLORS.avatar }}>
          <UserIcon />
        </Avatar>
        <Box>
          <Typography variant="body1" sx={{ color: 'white', fontWeight: 500 }}>
            {user?.username || 'Guest'}
          </Typography>
        </Box>
      </Box>
      
      <Divider sx={{ borderColor: LAYOUT_COLORS.divider }} />
      
      <List sx={{ flex: 1, px: LAYOUT_SPACING.listPaddingX }}>
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
          <ListItem key={path} disablePadding>
            <ListItemButton
              component={Link}
              to={path}
              selected={isActive(path)}
              sx={{
                color: 'white',
                '&.Mui-selected': {
                  backgroundColor: LAYOUT_COLORS.selected,
                },
                '&:hover': {
                  backgroundColor: LAYOUT_COLORS.hover,
                },
              }}
            >
              <ListItemIcon sx={{ color: 'white', minWidth: LAYOUT_SPACING.iconMinWidth }}>
                <Icon />
              </ListItemIcon>
              <ListItemText primary={label} />
            </ListItemButton>
          </ListItem>
        ))}
        
        {user && (
          <>
            <Divider sx={{ borderColor: LAYOUT_COLORS.divider, my: LAYOUT_SPACING.dividerMargin }} />
            {USER_NAV_ITEMS.map(({ path, label, icon: Icon }) => (
              <ListItem key={path} disablePadding>
                <ListItemButton
                  component={Link}
                  to={path}
                  selected={isActive(path)}
                  sx={{
                    color: 'white',
                    '&.Mui-selected': {
                      backgroundColor: LAYOUT_COLORS.selected,
                    },
                    '&:hover': {
                      backgroundColor: LAYOUT_COLORS.hover,
                    },
                  }}
                >
                  <ListItemIcon sx={{ color: 'white', minWidth: LAYOUT_SPACING.iconMinWidth }}>
                    <Icon />
                  </ListItemIcon>
                  <ListItemText primary={label} />
                </ListItemButton>
              </ListItem>
            ))}
          </>
        )}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: LAYOUT_DIMENSIONS.minHeight }}>
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: LAYOUT_SPACING.menuButtonMargin, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          
          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
            <CodeIcon sx={{ mr: LAYOUT_SPACING.iconMargin }} />
            <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>
              CODELANG
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: LAYOUT_SPACING.userContainerGap }}>
            {user ? (
              <>
                <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' } }}>
                  Welcome, {user.username}
                </Typography>
                <Button
                  color="inherit"
                  onClick={handleLogout}
                  startIcon={<LogoutIcon />}
                  sx={{ 
                    border: `1px solid ${LAYOUT_COLORS.buttonBorder}`,
                    '&:hover': {
                      border: `1px solid ${LAYOUT_COLORS.buttonBorderHover}`,
                    }
                  }}
                >
                  SIGN OUT
                </Button>
              </>
            ) : (
              <Box sx={{ display: 'flex', gap: LAYOUT_SPACING.buttonGap }}>
                <Button
                  component={Link}
                  to={ROUTES.LOGIN}
                  color="inherit"
                  sx={{ 
                    border: `1px solid ${LAYOUT_COLORS.buttonBorder}`,
                    '&:hover': {
                      border: `1px solid ${LAYOUT_COLORS.buttonBorderHover}`,
                    }
                  }}
                >
                  Login
                </Button>
                <Button
                  component={Link}
                  to={ROUTES.REGISTRATION}
                  variant="contained"
                  sx={{ 
                    backgroundColor: 'white',
                    color: 'primary.main',
                    '&:hover': {
                      backgroundColor: LAYOUT_COLORS.registerButtonHover,
                    }
                  }}
                >
                  Register
                </Button>
              </Box>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH },
          }}
        >
          {drawer}
        </Drawer>
        
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: LAYOUT_SPACING.mainPadding,
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          mt: LAYOUT_SPACING.mainMarginTop,
          backgroundColor: 'background.default',
          minHeight: LAYOUT_DIMENSIONS.mainMinHeight,
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

export default Layout;
