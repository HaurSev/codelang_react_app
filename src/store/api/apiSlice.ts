import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  CreateSnippetRequest,
  CreateSnippetResponse,
  CreateQuestionRequest,
  CreateQuestionResponse,
  CreateAnswerRequest,
  CreateAnswerResponse,
  CreateCommentRequest,
  CreateCommentResponse,
  CreateMarkRequest,
  CreateMarkResponse,
  GetUsersResponse,
  GetSnippetsResponse,
  GetQuestionsResponse,
  GetAnswersResponse,
  GetCommentsResponse,
  GetUserStatisticResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  AuthResponse,
} from '../../types/api';
import { API_ENDPOINTS } from '../../constants';

const API_BASE_URL = 'http://localhost:3000/api';

export interface ApiResponse<T> {
  success: boolean;
  count: number;
  data: T;
}

export interface User {
  id: string;
  username: string;
  role: string;
  snippets_count: string;
  questions_count: string;
  comments_count: string;
  answers_count: string;
}

export interface UserStatistic {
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
}

export interface Snippet {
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

export interface Question {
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
    user?: {
      id: string;
      username: string;
      role: string;
    };
  }>;
  isResolved: boolean;
}

export interface Answer {
  id: string;
  content: string;
  isCorrect: boolean;
  user?: {
    id: string;
    username: string;
    role: string;
  };
  question_title?: string;
}


export interface Mark {
  id: string;
  type: 'like' | 'dislike';
  author: string;
  snippet_language: string;
}

export interface Stats {
  totalUsers: number;
  totalQuestions: number;
  totalAnswers: number;
  totalSnippets: number;
  totalComments: number;
  totalMarks: number;
}

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    credentials: 'include',
    prepareHeaders: (headers) => {
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['User', 'Snippet', 'Question', 'Answer', 'Comment', 'Mark', 'Stats'],
  endpoints: (builder) => ({
    getUsers: builder.query<GetUsersResponse, void>({
      query: () => API_ENDPOINTS.USERS,
      providesTags: ['User'],
    }),

    getUserStatistic: builder.query<GetUserStatisticResponse, string>({
      query: (userId) => `${API_ENDPOINTS.USERS}/${userId}/statistic`,
      providesTags: ['User'],
    }),

    getSnippets: builder.query<GetSnippetsResponse, void>({
      query: () => API_ENDPOINTS.SNIPPETS,
      providesTags: ['Snippet'],
    }),

    createSnippet: builder.mutation<CreateSnippetResponse, CreateSnippetRequest>({
      query: (snippet) => ({
        url: API_ENDPOINTS.SNIPPETS,
        method: 'POST',
        body: snippet,
      }),
      invalidatesTags: ['Snippet'],
    }),

    updateSnippet: builder.mutation<CreateSnippetResponse, { id: string; code: string; language: string }>({
      query: ({ id, code, language }) => ({
        url: `${API_ENDPOINTS.SNIPPETS}/${id}`,
        method: 'PATCH',
        body: { code, language },
      }),
      invalidatesTags: ['Snippet'],
    }),

    deleteSnippet: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `${API_ENDPOINTS.SNIPPETS}/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Snippet'],
    }),


    getQuestions: builder.query<GetQuestionsResponse, void>({
      query: () => API_ENDPOINTS.QUESTIONS,
      providesTags: ['Question'],
    }),

    createQuestion: builder.mutation<CreateQuestionResponse, CreateQuestionRequest>({
      query: (question) => ({
        url: API_ENDPOINTS.QUESTIONS,
        method: 'POST',
        body: question,
      }),
      invalidatesTags: ['Question'],
    }),

    updateQuestion: builder.mutation<CreateQuestionResponse, { id: string; title: string; description: string; attachedCode?: string }>({
      query: ({ id, title, description, attachedCode }) => ({
        url: `${API_ENDPOINTS.QUESTIONS}/${id}`,
        method: 'PATCH',
        body: { title, description, attachedCode },
      }),
      invalidatesTags: ['Question'],
    }),

    deleteQuestion: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `${API_ENDPOINTS.QUESTIONS}/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Question'],
    }),


    getAnswers: builder.query<GetAnswersResponse, { questionId: string }>({
      query: ({ questionId }) => `${API_ENDPOINTS.ANSWERS}?questionId=${questionId}`,
      providesTags: ['Answer'],
    }),

    createAnswer: builder.mutation<CreateAnswerResponse, CreateAnswerRequest>({
      query: (answer) => ({
        url: API_ENDPOINTS.ANSWERS,
        method: 'POST',
        body: answer,
      }),
      invalidatesTags: ['Answer', 'Question'],
    }),


    getComments: builder.query<GetCommentsResponse, { snippetId: string }>({
      query: ({ snippetId }) => `${API_ENDPOINTS.COMMENTS}?snippetId=${snippetId}`,
      providesTags: ['Comment'],
    }),

    createComment: builder.mutation<CreateCommentResponse, CreateCommentRequest>({
      query: (comment) => ({
        url: API_ENDPOINTS.COMMENTS,
        method: 'POST',
        body: comment,
      }),
      invalidatesTags: ['Comment', 'Snippet'],
    }),


    createMark: builder.mutation<CreateMarkResponse, CreateMarkRequest>({
      query: ({ mark, snippetId }) => ({
        url: `${API_ENDPOINTS.SNIPPETS}/${snippetId}/mark`,
        method: 'POST',
        body: { mark },
      }),
      invalidatesTags: ['Mark', 'Snippet'],
    }),

    getStats: builder.query<{ data: Stats }, void>({
      query: () => API_ENDPOINTS.STATS,
      providesTags: ['Stats'],
    }),

    updateProfile: builder.mutation<{ data: { id: string; username: string; role: string } }, { username: string }>({
      query: (profileData) => ({
        url: '/me',
        method: 'PATCH',
        body: profileData,
      }),
      invalidatesTags: ['User'],
    }),

    updatePassword: builder.mutation<{ message: string }, { oldPassword: string; newPassword: string }>({
      query: (passwordData) => ({
        url: '/me/password',
        method: 'PATCH',
        body: passwordData,
      }),
    }),

    deleteUser: builder.mutation<{ message: string }, void>({
      query: () => ({
        url: '/me',
        method: 'DELETE',
      }),
    }),

    deleteComment: builder.mutation<{ id: number; content: string; user: { id: number; username: string; role: string } }, string>({
      query: (id) => ({
        url: `${API_ENDPOINTS.COMMENTS}/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Comment', 'Snippet'],
    }),

    markAnswerState: builder.mutation<{ message: string }, { id: string; state: 'correct' | 'incorrect' }>({
      query: ({ id, state }) => ({
        url: `${API_ENDPOINTS.ANSWERS}/${id}/state/${state}`,
        method: 'PUT',
      }),
      invalidatesTags: ['Answer', 'Question'],
    }),

    deleteAnswer: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `${API_ENDPOINTS.ANSWERS}/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Answer', 'Question'],
    }),

    checkAuth: builder.query<AuthResponse, void>({
      query: () => API_ENDPOINTS.AUTH,
      providesTags: ['User'],
    }),

    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (credentials) => ({
        url: API_ENDPOINTS.LOGIN,
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['User'],
    }),

    register: builder.mutation<RegisterResponse, RegisterRequest>({
      query: (userData) => ({
        url: API_ENDPOINTS.REGISTER,
        method: 'POST',
        body: userData,
      }),
      invalidatesTags: ['User'],
    }),

    logout: builder.mutation<{ message: string }, void>({
      query: () => ({
        url: API_ENDPOINTS.LOGOUT,
        method: 'POST',
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserStatisticQuery,
  useGetSnippetsQuery,
  useCreateSnippetMutation,
  useUpdateSnippetMutation,
  useDeleteSnippetMutation,
  useGetQuestionsQuery,
  useCreateQuestionMutation,
  useUpdateQuestionMutation,
  useDeleteQuestionMutation,
  useGetAnswersQuery,
  useCreateAnswerMutation,
  useGetCommentsQuery,
  useCreateCommentMutation,
  useCreateMarkMutation,
  useGetStatsQuery,
  useUpdateProfileMutation,
  useUpdatePasswordMutation,
  useDeleteUserMutation,
  useDeleteCommentMutation,
  useMarkAnswerStateMutation,
  useDeleteAnswerMutation,
  useCheckAuthQuery,
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
} = apiSlice;
