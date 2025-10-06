import {
  Home as HomeIcon,
  Help as HelpIcon,
  People as PeopleIcon,
  Person as PersonIcon,
  Description as FileTextIcon,
  Add as AddIcon,
} from '@mui/icons-material';

import type { LanguageOption, NavItem } from '../types';

export const DRAWER_WIDTH = 280;

export const LANGUAGES: LanguageOption[] = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'csharp', label: 'C#' },
  { value: 'cpp', label: 'C++' },
  { value: 'c', label: 'C' },
  { value: 'rust', label: 'Rust' },
  { value: 'go', label: 'Go' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'swift', label: 'Swift' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'sql', label: 'SQL' },
  { value: 'shell', label: 'Shell' },
  { value: 'powershell', label: 'PowerShell' },
  { value: 'bash', label: 'Bash' },
];

export const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Home', icon: HomeIcon },
  { path: '/questions', label: 'Questions', icon: HelpIcon },
  { path: '/users', label: 'Users', icon: PeopleIcon },
];

export const USER_NAV_ITEMS: NavItem[] = [
  { path: '/account', label: 'My Account', icon: PersonIcon },
  { path: '/my-posts', label: 'My snippets', icon: FileTextIcon },
  { path: '/create-post', label: 'Post snippet', icon: AddIcon },
  { path: '/create-question', label: 'Ask question', icon: HelpIcon },
];

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTRATION: '/register',
  ACCOUNT: '/account',
  MY_POSTS: '/my-posts',
  CREATE_POST: '/create-post',
  CREATE_QUESTION: '/create-question',
  QUESTIONS: '/questions',
  USERS: '/users',
  POST: (id: string) => `/post/${id}`,
  POST_PATTERN: '/post/:id',
  QUESTION: (id: string) => `/question/${id}`,
  QUESTION_PATTERN: '/question/:id',
  USER: (id: string) => `/user/${id}`,
  USER_PATTERN: '/user/:id',
  EDIT_POST_PATTERN: '/edit-post/:id',
  EDIT_QUESTION_PATTERN: '/edit-question/:id',
} as const;

export const API_ENDPOINTS = {
  AUTH: '/auth',
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  REGISTER: '/register',
  USERS: '/users',
  SNIPPETS: '/snippets',
  QUESTIONS: '/questions',
  ANSWERS: '/answers',
  COMMENTS: '/comments',
  MARKS: '/marks',
  STATS: '/stats',
} as const;
