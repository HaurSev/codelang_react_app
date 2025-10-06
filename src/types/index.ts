export interface Comment {
  id: string;
  content: string;
  author: {
    id: string;
    username: string;
  };
  createdAt: string;
  likes: number;
  dislikes: number;
  isLiked?: boolean;
  isDisliked?: boolean;
  isCorrect?: boolean;
}

export interface Question {
  id: string;
  title: string;
  content: string;
  attachedCode?: string;
  author: {
    id: string;
    username: string;
  };
  likes: number;
  dislikes: number;
  answersCount: number;
  commentsCount: number;
  isLiked?: boolean;
  isDisliked?: boolean;
  isOwner?: boolean;
  isAnswered?: boolean;
}

export interface Post {
  id: string;
  content: string;
  language: string;
  author: {
    id: string;
    username: string;
  };
  createdAt: string;
  updatedAt: string;
  likes: number;
  dislikes: number;
  commentsCount: number;
  isLiked?: boolean;
  isDisliked?: boolean;
  isOwner?: boolean;
}

export interface User {
  id: string;
  username: string;
  email: string;
  createdAt: string;
  postsCount: number;
  questionsCount: number;
  answersCount: number;
  likesReceived: number;
}

export interface LanguageOption {
  value: string;
  label: string;
}

export interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType;
}

export type LanguageColor = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'default';

export interface LanguageColors {
  [key: string]: LanguageColor;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
  };
}

export interface UserStatistic {
  postsCount: number;
  questionsCount: number;
  answersCount: number;
  likesReceived: number;
}

export interface SocketEventData {
  [key: string]: unknown;
}

export interface JoinRoomData {
  snippetId: string;
}

export interface LeaveRoomData {
  snippetId: string;
}

export interface CreateCommentData {
  snippetId: string;
  content: string;
}

export interface SocketEvents {
  joinRoom: JoinRoomData;
  leaveRoom: LeaveRoomData;
  createComment: CreateCommentData;
  newComment: Comment;
}