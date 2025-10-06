import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useGetQuestionsQuery, useGetAnswersQuery, useCreateAnswerMutation, useDeleteQuestionMutation, useMarkAnswerStateMutation, useDeleteAnswerMutation } from '../store/api/apiSlice';
import type { Question as QuestionType } from '../types';
import QuestionHeader from '../components/QuestionHeader';
import AnswerList from '../components/AnswerList';
import AnswerForm from '../components/AnswerForm';
import {
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';

const Question: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [question, setQuestion] = useState<QuestionType | null>(null);
  const [answers, setAnswers] = useState<Array<{
    id: string;
    content: string;
    author: { id: string; username: string };
    likes: number;
    dislikes: number;
    isLiked?: boolean;
    isDisliked?: boolean;
    isCorrect?: boolean;
  }>>([]);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [localLikes, setLocalLikes] = useState<Record<string, { likes: number; dislikes: number; isLiked: boolean; isDisliked: boolean }>>({});

  const { data: questionsResponse, isLoading: questionsLoading } = useGetQuestionsQuery();
  const { data: answersResponse, isLoading: answersLoading, error: answersError } = useGetAnswersQuery(
    id ? { questionId: id } : { questionId: '0' },
    { skip: !id }
  );
  const [createAnswer, { isLoading: isCreatingAnswer }] = useCreateAnswerMutation();
  const [deleteQuestion, { isLoading: isDeletingQuestion }] = useDeleteQuestionMutation();
  const [markAnswerState, { isLoading: isMarkingAnswer }] = useMarkAnswerStateMutation();
  const [deleteAnswer, { isLoading: isDeletingAnswer }] = useDeleteAnswerMutation();

  const isLoading = questionsLoading || answersLoading;
  useEffect(() => {
    try {
      if (questionsResponse?.data?.data && id) {
        const apiQuestion = questionsResponse.data.data.find((q) => q.id === id);
        
        if (apiQuestion && apiQuestion.id && apiQuestion.title) {
          const answersCount = apiQuestion.answers?.length || 0;
          const localLikeData = localLikes[apiQuestion.id] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
          
          const questionData: QuestionType = {
            id: apiQuestion.id,
            title: apiQuestion.title || 'Untitled Question',
            content: apiQuestion.description || 'No description provided',
            attachedCode: apiQuestion.attachedCode || '',
            author: {
              id: apiQuestion.user?.id || apiQuestion.id,
              username: apiQuestion.user?.username || 'Anonymous'
            },
            likes: localLikeData.likes,
            dislikes: localLikeData.dislikes,
            answersCount,
            commentsCount: 0,
            isLiked: localLikeData.isLiked,
            isDisliked: localLikeData.isDisliked,
            isAnswered: apiQuestion.isResolved || false,
            isOwner: !!(user?.id && apiQuestion.user?.id && user.id === apiQuestion.user.id)
          };
          setQuestion(questionData);
        } else {
          setQuestion(null);
        }
      } else if (!questionsLoading) {
        setQuestion(null);
      }
    } catch (error) {
      console.error('Error loading question data:', error);
      setQuestion(null);
    }
  }, [questionsResponse, id, user?.id, questionsLoading, localLikes]);

  useEffect(() => {
    try {
      if (answersResponse?.data && answersResponse.data.length > 0) {
        const formattedAnswers = answersResponse.data.map((answer) => {
          const localLikeData = localLikes[answer.id] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
          
          return {
            id: answer.id,
            content: answer.content,
            author: {
              id: answer.user?.id || answer.id,
              username: answer.user?.username || 'Anonymous'
            },
            likes: localLikeData.likes,
            dislikes: localLikeData.dislikes,
            isLiked: localLikeData.isLiked,
            isDisliked: localLikeData.isDisliked,
            isCorrect: answer.isCorrect || false
          };
        });
        setAnswers(formattedAnswers);
      } else if (!answersLoading && question) {
        setAnswers([]);
      }
    } catch (error) {
      console.error('Error loading answers:', error);
      setAnswers([]);
    }
  }, [answersResponse, answersLoading, question, localLikes]);

  const handleLikeQuestion = () => {
    if (!question || !user) return;
    
    const currentLikes = localLikes[question.id] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
    const newLikes = currentLikes.isLiked ? currentLikes.likes - 1 : currentLikes.likes + 1;
    const newIsLiked = !currentLikes.isLiked;
    const newIsDisliked = false;
    const newDislikes = currentLikes.isDisliked ? currentLikes.dislikes - 1 : currentLikes.dislikes;
    
    setLocalLikes(prev => ({
      ...prev,
      [question.id]: {
        likes: newLikes,
        dislikes: newDislikes,
        isLiked: newIsLiked,
        isDisliked: newIsDisliked
      }
    }));
  };

  const handleDislikeQuestion = () => {
    if (!question || !user) return;
    
    const currentLikes = localLikes[question.id] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
    const newDislikes = currentLikes.isDisliked ? currentLikes.dislikes - 1 : currentLikes.dislikes + 1;
    const newIsDisliked = !currentLikes.isDisliked;
    const newIsLiked = false;
    const newLikes = currentLikes.isLiked ? currentLikes.likes - 1 : currentLikes.likes;
    
    setLocalLikes(prev => ({
      ...prev,
      [question.id]: {
        likes: newLikes,
        dislikes: newDislikes,
        isLiked: newIsLiked,
        isDisliked: newIsDisliked
      }
    }));
  };

  const handleDeleteQuestion = async () => {
    if (!question || !user || question.author.id !== user.id) return;
    
    if (window.confirm('Are you sure you want to delete this question? This action cannot be undone.')) {
      try {
        await deleteQuestion(question.id).unwrap();
        navigate('/questions');
      } catch (error) {
        console.error('Error deleting question:', error);
        alert('Failed to delete question. Please try again.');
      }
    }
  };

  const handleSubmitAnswer = async (content: string) => {
    if (!question || !user) return;
    
    setSubmitError(null);
    try {
      await createAnswer({
        content,
        questionId: question.id
      }).unwrap();
    } catch (error) {
      console.error('Error creating answer:', error);
      setSubmitError('Failed to post answer. Please try again.');
    }
  };

  const handleLikeAnswer = (answerId: string) => {
    if (!user) return;
    
    const currentLikes = localLikes[answerId] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
    const newLikes = currentLikes.isLiked ? currentLikes.likes - 1 : currentLikes.likes + 1;
    const newIsLiked = !currentLikes.isLiked;
    const newIsDisliked = false;
    const newDislikes = currentLikes.isDisliked ? currentLikes.dislikes - 1 : currentLikes.dislikes;
    
    setLocalLikes(prev => ({
      ...prev,
      [answerId]: {
        likes: newLikes,
        dislikes: newDislikes,
        isLiked: newIsLiked,
        isDisliked: newIsDisliked
      }
    }));
  };

  const handleDislikeAnswer = (answerId: string) => {
    if (!user) return;
    
    const currentLikes = localLikes[answerId] || { likes: 0, dislikes: 0, isLiked: false, isDisliked: false };
    const newDislikes = currentLikes.isDisliked ? currentLikes.dislikes - 1 : currentLikes.dislikes + 1;
    const newIsDisliked = !currentLikes.isDisliked;
    const newIsLiked = false;
    const newLikes = currentLikes.isLiked ? currentLikes.likes - 1 : currentLikes.likes;
    
    setLocalLikes(prev => ({
      ...prev,
      [answerId]: {
        likes: newLikes,
        dislikes: newDislikes,
        isLiked: newIsLiked,
        isDisliked: newIsDisliked
      }
    }));
  };

  const handleMarkAnswerCorrect = async (answerId: string) => {
    if (!question || !user || question.author.id !== user.id) return;
    
    try {
      await markAnswerState({ id: answerId, state: 'correct' }).unwrap();
    } catch (error) {
      console.error('Error marking answer as correct:', error);
      alert('Failed to mark answer as correct. Please try again.');
    }
  };

  const handleDeleteAnswer = async (answerId: string) => {
    if (!user) return;
    
    if (window.confirm('Are you sure you want to delete this answer? This action cannot be undone.')) {
      try {
        await deleteAnswer(answerId).unwrap();
      } catch (error) {
        console.error('Error deleting answer:', error);
        alert('Failed to delete answer. Please try again.');
      }
    }
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (answersError) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        Error loading answers: {answersError.toString()}
      </Alert>
    );
  }

  if (!question) {
    return (
      <Box textAlign="center" py={8}>
        <Alert severity="warning">
          Question not found or you don't have permission to view it.
        </Alert>
      </Box>
    );
  }

  return (
    <Box maxWidth="lg" mx="auto">
      <QuestionHeader
        question={question}
        onLike={handleLikeQuestion}
        onDislike={handleDislikeQuestion}
        onDelete={handleDeleteQuestion}
        isDeleting={isDeletingQuestion}
      />

      <AnswerForm
        onSubmit={handleSubmitAnswer}
        isSubmitting={isCreatingAnswer}
        error={submitError}
      />

      <AnswerList
        answers={answers}
        onLike={handleLikeAnswer}
        onDislike={handleDislikeAnswer}
        onMarkCorrect={handleMarkAnswerCorrect}
        onDelete={handleDeleteAnswer}
        isMarking={isMarkingAnswer}
        isDeleting={isDeletingAnswer}
        questionOwnerId={question.author.id}
      />
    </Box>
  );
};

export { Question };
