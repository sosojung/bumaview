import React, { useState, useEffect } from 'react';
import { ArrowLeft, Heart, FolderPlus, Share2, Flag, Calendar, Building2, Briefcase, Star } from 'lucide-react';
import { FolderModal } from './FolderModal';
import { getQuestionDetail } from '../api/questions';
import { likeQuestion, submitFeedback } from '../api/user';

interface Question {
  id: number;
  year: number;
  company_name: string;
  job_title: string;
  question_text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  likes_count: number;
  is_liked?: boolean;
  created_at: string;
  ai_answer: string;
  metadata: {
    interview_type: string;
    category: string;
    tags: string[];
  };
}

interface User {
  id: string;
  role: 'user' | 'admin';
}

interface QuestionDetailProps {
  questionId: number | null;
  user: User | null;
  onBack: () => void;
}

export function QuestionDetail({ questionId, user, onBack }: QuestionDetailProps) {
  const [question, setQuestion] = useState<Question | null>(null);
  const [loading, setLoading] = useState(true);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [feedback, setFeedback] = useState({ rating: 0, comment: '' });

  useEffect(() => {
    if (questionId) {
      loadQuestion();
    }
  }, [questionId]);

  const loadQuestion = async () => {
    if (!questionId) return;

    setLoading(true);

    try {
      // 실제 API 호출
      const response = await getQuestionDetail(questionId);

      // API 응답 구조에 맞게 데이터 병합
      setQuestion({
        ...response.question,
        ai_answer: response.ai_answer,
        metadata: response.metadata
      });
    } catch (error) {
      console.error('질문 로드 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '질문을 불러오는데 실패했습니다.';
      alert(errorMessage);
      setQuestion(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user || !question) return;

    try {
      // 실제 좋아요 API 호출
      await likeQuestion(question.id);

      // 성공하면 로컬 상태 업데이트
      setQuestion(prev => prev ? {
        ...prev,
        is_liked: !prev.is_liked,
        likes_count: prev.is_liked ? prev.likes_count - 1 : prev.likes_count + 1
      } : null);
    } catch (error) {
      console.error('좋아요 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '좋아요에 실패했습니다.';
      alert(errorMessage);
    }
  };

  const handleOpenFolderModal = () => {
    if (!user || !question) return;
    setShowFolderModal(true);
  };

  const handleShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title: `부마뷰 - ${question?.company_name} 면접 질문`,
        text: question?.question_text,
        url: window.location.href
      });
    } else {
      await navigator.clipboard.writeText(window.location.href);
      alert('링크가 클립보드에 복사되었습니다!');
    }
  };

  const handleFeedbackSubmit = async () => {
    if (!question || feedback.rating === 0) return;

    try {
      // 실제 피드백 API 호출
      await submitFeedback(question.id, feedback.rating, feedback.comment);

      setShowFeedbackModal(false);
      setFeedback({ rating: 0, comment: '' });
      alert('피드백이 제출되었습니다!');
    } catch (error) {
      console.error('피드백 제출 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '피드백 제출에 실패했습니다.';
      alert(errorMessage);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'hard': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '쉬움';
      case 'medium': return '보통';
      case 'hard': return '어려움';
      default: return '알 수 없음';
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center space-x-4">
          <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-8 bg-gray-200 rounded w-48 animate-pulse"></div>
        </div>
        <div className="bg-white rounded-lg border p-6 space-y-4">
          <div className="h-6 bg-gray-200 rounded w-3/4 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-4/5 animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">질문을 찾을 수 없습니다</h3>
        <button
          onClick={onBack}
          className="text-blue-600 hover:text-blue-700"
        >
          목록으로 돌아가기
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>목록으로 돌아가기</span>
        </button>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleShare}
            className="flex items-center space-x-1 px-3 py-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>공유</span>
          </button>
          
          <button className="flex items-center space-x-1 px-3 py-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition-colors">
            <Flag className="w-4 h-4" />
            <span>신고</span>
          </button>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {/* Question Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-3">
                <div className="flex items-center space-x-2 text-sm text-blue-600">
                  <Building2 className="w-4 h-4" />
                  <span className="font-medium">{question.company_name}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Briefcase className="w-4 h-4" />
                  <span>{question.job_title}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Calendar className="w-4 h-4" />
                  <span>{question.year}년</span>
                </div>
              </div>
              
              <h1 className="text-2xl font-bold text-gray-900 leading-relaxed mb-4">
                {question.question_text}
              </h1>

              <div className="flex items-center space-x-3">
                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getDifficultyColor(question.difficulty)}`}>
                  {getDifficultyLabel(question.difficulty)}
                </span>
                <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm font-medium">
                  {question.metadata.interview_type}
                </span>
                <span className="px-3 py-1 bg-purple-50 text-purple-600 rounded-full text-sm font-medium">
                  {question.metadata.category}
                </span>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-4">
            {question.metadata.tags.map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm"
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* Actions */}
          {user && (
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex items-center space-x-4">
                <button
                  onClick={handleLike}
                  className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Heart 
                    className={`w-5 h-5 ${question.is_liked ? 'text-red-500 fill-red-500' : 'text-gray-400'}`} 
                  />
                  <span className={`${question.is_liked ? 'text-red-500' : 'text-gray-600'}`}>
                    좋아요 {question.likes_count}
                  </span>
                </button>

                <button
                  onClick={handleOpenFolderModal}
                  className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <FolderPlus className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-600">
                    폴더에 저장
                  </span>
                </button>
              </div>

              <button
                onClick={() => setShowFeedbackModal(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <Star className="w-5 h-5" />
                <span>피드백</span>
              </button>
            </div>
          )}
        </div>

        {/* AI Answer */}
        <div className="p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">AI 답변</h2>
            <p className="text-sm text-gray-500">
              이 답변은 AI가 생성한 참고용 답변입니다. 실제 면접에서는 본인만의 경험과 지식을 바탕으로 답변해주세요.
            </p>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-6">
            <div className="prose max-w-none">
              <div className="whitespace-pre-line text-gray-800 leading-relaxed">
                {question.ai_answer}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">피드백 남기기</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  이 질문이 도움이 되었나요?
                </label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => setFeedback(prev => ({ ...prev, rating }))}
                      className={`w-8 h-8 rounded-full ${
                        feedback.rating >= rating
                          ? 'bg-yellow-400 text-white'
                          : 'bg-gray-200 text-gray-400 hover:bg-gray-300'
                      }`}
                    >
                      <Star className="w-4 h-4 mx-auto" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  추가 의견 (선택사항)
                </label>
                <textarea
                  value={feedback.comment}
                  onChange={(e) => setFeedback(prev => ({ ...prev, comment: e.target.value }))}
                  placeholder="이 질문에 대한 의견이나 개선사항을 알려주세요..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowFeedbackModal(false)}
                className="flex-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                취소
              </button>
              <button
                onClick={handleFeedbackSubmit}
                disabled={feedback.rating === 0}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                제출
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Folder Modal */}
      {showFolderModal && questionId && (
        <FolderModal
          questionId={questionId}
          onClose={() => setShowFolderModal(false)}
        />
      )}
    </div>
  );
}