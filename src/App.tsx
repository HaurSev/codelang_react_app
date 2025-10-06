import './App.css'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { AuthProvider } from './contexts/AuthContext'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import PublicRoute from './components/PublicRoute'
import { theme } from './theme/theme'
import { ROUTES } from './constants'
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
            
            <Route path={ROUTES.HOME} element={<Layout><Home /></Layout>} />
            <Route path={ROUTES.POST_PATTERN} element={<Layout><Post /></Layout>} />
            <Route path={ROUTES.QUESTION_PATTERN} element={<Layout><ErrorBoundary><Question /></ErrorBoundary></Layout>} />
            <Route path={ROUTES.USERS} element={<Layout><Users /></Layout>} />
            <Route path={ROUTES.USER_PATTERN} element={<Layout><UserProfile /></Layout>} />
            <Route path={ROUTES.QUESTIONS} element={<Layout><Questions /></Layout>} />
            
            <Route path={ROUTES.LOGIN} element={<PublicRoute><Login /></PublicRoute>} />
            <Route path={ROUTES.REGISTRATION} element={<PublicRoute><Registration /></PublicRoute>} />
            
            <Route path={ROUTES.ACCOUNT} element={<ProtectedRoute><Layout><Account /></Layout></ProtectedRoute>} />
            <Route path={ROUTES.MY_POSTS} element={<ProtectedRoute><Layout><MyPosts /></Layout></ProtectedRoute>} />
            <Route path={ROUTES.CREATE_POST} element={<ProtectedRoute><Layout><CreatePost /></Layout></ProtectedRoute>} />
            <Route path={ROUTES.EDIT_POST_PATTERN} element={<ProtectedRoute><Layout><EditPost /></Layout></ProtectedRoute>} />
            <Route path={ROUTES.CREATE_QUESTION} element={<ProtectedRoute><Layout><CreateQuestion /></Layout></ProtectedRoute>} />
            <Route path={ROUTES.EDIT_QUESTION_PATTERN} element={<ProtectedRoute><Layout><EditQuestion /></Layout></ProtectedRoute>} />
            
            <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
