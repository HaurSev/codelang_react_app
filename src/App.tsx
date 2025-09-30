import './App.css'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { AuthProvider } from './contexts/AuthContext'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import { theme } from './theme/theme'
import { Registration } from './pages/Registration'
import { Login } from './pages/Login'
import { Home } from './pages/Home'
import { Post } from './pages/Post'
import { Account } from './pages/Account'
import { CreatePost } from './pages/CreatePost'
import { MyPosts } from './pages/MyPosts'
import { EditPost } from './pages/EditPost'
import { Users } from './pages/Users'
import { UserProfile } from './pages/UserProfile'
import { Questions } from './pages/Questions'
import { Question } from './pages/Question'
import { CreateQuestion } from './pages/CreateQuestion'
import { EditQuestion } from './pages/EditQuestion'
import ErrorBoundary from './components/ErrorBoundary'

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Routes>
            
            {/* Public routes */}
            <Route path="/" element={<Layout><Home /></Layout>} />
            <Route path="/post/:id" element={<Layout><Post /></Layout>} />
            <Route path="/question/:id" element={<Layout><ErrorBoundary><Question /></ErrorBoundary></Layout>} />
            <Route path="/users" element={<Layout><Users /></Layout>} />
            <Route path="/user/:id" element={<Layout><UserProfile /></Layout>} />
            <Route path="/questions" element={<Layout><Questions /></Layout>} />
            
            {/* Auth routes - only accessible when not logged in */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Registration />} />
            
            {/* Protected routes - only accessible when logged in */}
            <Route path="/account" element={<ProtectedRoute><Layout><Account /></Layout></ProtectedRoute>} />
            <Route path="/my-posts" element={<ProtectedRoute><Layout><MyPosts /></Layout></ProtectedRoute>} />
            <Route path="/create-post" element={<ProtectedRoute><Layout><CreatePost /></Layout></ProtectedRoute>} />
            <Route path="/edit-post/:id" element={<ProtectedRoute><Layout><EditPost /></Layout></ProtectedRoute>} />
            <Route path="/create-question" element={<ProtectedRoute><Layout><CreateQuestion /></Layout></ProtectedRoute>} />
            <Route path="/edit-question/:id" element={<ProtectedRoute><Layout><EditQuestion /></Layout></ProtectedRoute>} />
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
