export interface CreateSnippetRequest {
  code: string;
  language: string;
}

export interface CreateSnippetResponse {
  data: {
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
  };
}

export interface CreateQuestionRequest {
  title: string;
  description: string;
  attachedCode?: string;
}

export interface CreateQuestionResponse {
  data: {
    id: string;
    title: string;
    content: string;
    author: {
      id: string;
      username: string;
    };
    createdAt: string;
    updatedAt: string;
    likes: number;
    dislikes: number;
    answersCount: number;
    commentsCount: number;
  };
}

export interface CreateAnswerRequest {
  content: string;
  questionId: string;
}

export interface CreateAnswerResponse {
  data: {
    id: string;
    content: string;
    author: {
      id: string;
      username: string;
    };
    createdAt: string;
    likes: number;
    dislikes: number;
  };
}

export interface CreateCommentRequest {
  content: string;
  snippetId: string;
}

export interface CreateCommentResponse {
  data: {
    id: string;
    content: string;
    author: {
      id: string;
      username: string;
    };
    createdAt: string;
    likes: number;
    dislikes: number;
  };
}

export interface CreateMarkRequest {
  mark: 'like' | 'dislike' | 'none';
  snippetId: string;
}

export interface CreateMarkResponse {
  data: {
    mark: string;
  };
  message: string;
}

export interface GetUsersResponse {
  data: {
    data: Array<{
      id: string;
      username: string;
      email: string;
      createdAt: string;
      postsCount: number;
      questionsCount: number;
      answersCount: number;
      likesReceived: number;
    }>;
    meta: {
      total: number;
      page: number;
      limit: number;
    };
  };
}

export interface GetSnippetsResponse {
  data: {
    data: Array<{
      id: string;
      code: string;
      language: string;
      user: {
        id: string;
        username: string;
        role: string;
      };
      marks: Array<{
        id: string;
        type: 'like' | 'dislike';
        user: {
          id: string;
          username: string;
          role: string;
        };
      }>;
      comments: Array<{
        id: string;
        content: string;
        user?: {
          id: string;
          username: string;
          role: string;
        };
      }>;
    }>;
    meta: {
      total: number;
      page: number;
      limit: number;
    };
  };
}

export interface GetQuestionsResponse {
  data: {
    data: Array<{
      id: string;
      title: string;
      description: string;
      attachedCode?: string;
      user: {
        id: string;
        username: string;
        role: string;
      };
      answers: Array<{
        id: string;
        content: string;
        isCorrect: boolean;
      }>;
      isResolved: boolean;
    }>;
    meta: {
      total: number;
      page: number;
      limit: number;
    };
  };
}

export interface GetAnswersResponse {
  data: Array<{
    id: string;
    content: string;
    user: {
      id: string;
      username: string;
      role: string;
    };
    isCorrect: boolean;
  }>;
}

export interface GetCommentsResponse {
  data: Array<{
    id: string;
    content: string;
    user: {
      id: string;
      username: string;
      role: string;
    };
    createdAt: string;
    likes: number;
    dislikes: number;
  }>;
}

export interface GetUserStatisticResponse {
  data: {
    id: string;
    username: string;
    role: string;
    statistic: {
      snippetsCount: number;
      rating: number;
      commentsCount: number;
      likesCount: number;
      dislikesCount: number;
      questionsCount: number;
      correctAnswersCount: number;
      regularAnswersCount: number;
    };
  };
}

export interface ApiSnippet {
  id: string;
  title: string;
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
}

export interface ApiQuestion {
  id: string;
  title: string;
  description: string;
  attachedCode?: string;
  user: {
    id: string;
    username: string;
    role: string;
  };
  answers: Array<{
    id: string;
    content: string;
    isCorrect: boolean;
  }>;
  isResolved: boolean;
}

export interface ApiAnswer {
  id: string;
  content: string;
  user: {
    id: string;
    username: string;
    role: string;
  };
  createdAt: string;
  likes: number;
  dislikes: number;
  isLiked?: boolean;
  isDisliked?: boolean;
  isCorrect?: boolean;
}

export interface ApiComment {
  id: string;
  content: string;
  user: {
    id: string;
    username: string;
    role: string;
  };
  createdAt: string;
  likes: number;
  dislikes: number;
  isLiked?: boolean;
  isDisliked?: boolean;
}

export interface ApiUser {
  id: string;
  username: string;
  email: string;
  createdAt: string;
  postsCount: number;
  questionsCount: number;
  answersCount: number;
  likesReceived: number;
  role?: string;
}

export interface ApiSnippetResponse {
  id: string;
  code: string;
  language: string;
  user: {
    id: string;
    username: string;
    role: string;
  };
  marks: Array<{
    id: string;
    type: 'like' | 'dislike';
    user: {
      id: string;
      username: string;
      role: string;
    };
  }>;
  comments: Array<{
    id: string;
    content: string;
    user?: {
      id: string;
      username: string;
      role: string;
    };
  }>;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  data: {
    id: string;
    username: string;
    role: string;
  };
  message: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  confirmPassword: string;
}

export interface RegisterResponse {
  data: {
    id: string;
    username: string;
    role: string;
  };
  message: string;
}

export interface AuthResponse {
  data: {
    id: string;
    username: string;
    role: string;
  };
}