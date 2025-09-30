import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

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

export interface Comment {
  id: string;
  content: string;
  user: {
    id: string;
    username: string;
    role: string;
  };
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
    getUsers: builder.query<{
      data: {
        data: User[];
        meta: {
          itemsPerPage: number;
          totalItems: number;
          currentPage: number;
          totalPages: number;
        };
        links: {
          current: string;
        };
      };
    }, void>({
      query: () => '/users',
      providesTags: ['User'],
    }),

    getUserStatistic: builder.query<{ data: UserStatistic }, string>({
      query: (userId) => `/users/${userId}/statistic`,
      providesTags: ['User'],
    }),

    getSnippets: builder.query<{
      data: {
        data: Snippet[];
        meta: {
          itemsPerPage: number;
          totalItems: number;
          currentPage: number;
          totalPages: number;
        };
        links: {
          current: string;
        };
      };
    }, void>({
      query: () => '/snippets',
      providesTags: ['Snippet'],
    }),

          createSnippet: builder.mutation<{ data: Snippet }, { code: string; language: string }>({
            query: (snippet) => ({
              url: '/snippets',
              method: 'POST',
              body: snippet,
            }),
            invalidatesTags: ['Snippet'],
          }),


    getQuestions: builder.query<{
      data: {
        data: Question[];
        meta: {
          itemsPerPage: number;
          totalItems: number;
          currentPage: number;
          totalPages: number;
        };
        links: {
          current: string;
        };
      };
    }, void>({
      query: () => '/questions',
      providesTags: ['Question'],
    }),

          createQuestion: builder.mutation<{ data: Question }, { title: string; description: string; attachedCode?: string }>({
            query: (question) => ({
              url: '/questions',
              method: 'POST',
              body: question,
            }),
            invalidatesTags: ['Question'],
          }),


    getAnswers: builder.query<{ data: Answer[] }, { questionId: string }>({
      query: ({ questionId }) => `/answers?questionId=${questionId}`,
      providesTags: ['Answer'],
    }),

          createAnswer: builder.mutation<{ data: Answer }, { content: string; questionId: string }>({
            query: (answer) => ({
              url: '/answers',
              method: 'POST',
              body: answer,
            }),
            invalidatesTags: ['Answer', 'Question'],
          }),


    getComments: builder.query<{ data: Comment[] }, { snippetId: string }>({
      query: ({ snippetId }) => `/comments?snippetId=${snippetId}`,
      providesTags: ['Comment'],
    }),

          createComment: builder.mutation<{ data: Comment }, { content: string; snippetId: string }>({
            query: (comment) => ({
              url: '/comments',
              method: 'POST',
              body: comment,
            }),
            invalidatesTags: ['Comment', 'Snippet'],
          }),


          createMark: builder.mutation<{ data: { mark: string }; message: string }, { mark: 'like' | 'dislike' | 'none'; snippetId: string }>({
            query: ({ mark, snippetId }) => ({
              url: `/snippets/${snippetId}/mark`,
              method: 'POST',
              body: { mark },
            }),
            invalidatesTags: ['Mark', 'Snippet'],
    }),

          getStats: builder.query<{ data: Stats }, void>({
            query: () => '/stats',
            providesTags: ['Stats'],
          }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserStatisticQuery,
  useGetSnippetsQuery,
  useCreateSnippetMutation,
  useGetQuestionsQuery,
  useCreateQuestionMutation,
  useGetAnswersQuery,
  useCreateAnswerMutation,
  useGetCommentsQuery,
  useCreateCommentMutation,
  useCreateMarkMutation,
  useGetStatsQuery,
} = apiSlice;
