import { useEffect, useCallback } from 'react';
import { useSocket } from './useSocket';
import type { Comment } from '../store/api/apiSlice';

interface CommentSocketEvents {
  onNewComment: (comment: Comment) => void;
}

interface UseCommentSocketReturn {
  isConnected: boolean;
  joinSnippetRoom: (snippetId: string) => void;
  leaveSnippetRoom: (snippetId: string) => void;
  emitNewComment: (snippetId: string, content: string) => void;
}

export const useCommentSocket = (events: CommentSocketEvents): UseCommentSocketReturn => {
  const { socket, isConnected, emit, on, off } = useSocket();

  const joinSnippetRoom = useCallback((snippetId: string) => {
    if (socket && isConnected) {
      emit('joinRoom', { snippetId });
      console.log(`Joined snippet room: ${snippetId}`);
    }
  }, [socket, isConnected, emit]);

  const leaveSnippetRoom = useCallback((snippetId: string) => {
    if (socket && isConnected) {
      emit('leaveRoom', { snippetId });
      console.log(`Left snippet room: ${snippetId}`);
    }
  }, [socket, isConnected, emit]);

  const emitNewComment = useCallback((snippetId: string, content: string) => {
    if (socket && isConnected) {
      emit('createComment', { snippetId, content });
    }
  }, [socket, isConnected, emit]);


  useEffect(() => {
    if (!socket) return;

    const handleNewComment = (data: unknown) => {
      const comment = data as Comment;
      console.log('Received new comment:', comment);
      events.onNewComment(comment);
    };

    on('newComment', handleNewComment);

    return () => {
      off('newComment', handleNewComment);
    };
  }, [socket, on, off, events]);

  return {
    isConnected,
    joinSnippetRoom,
    leaveSnippetRoom,
    emitNewComment,
  };
};
