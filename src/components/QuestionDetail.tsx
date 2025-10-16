import { useState, useEffect } from 'react';
import { ArrowLeft, Heart, FolderPlus, Share2, Flag, Calendar, Building2, Briefcase, Star, MessageSquare, User } from 'lucide-react';
import { FolderModal } from './FolderModal';
import { getQuestionDetail } from '../api/questions';
import { likeQuestion, submitFeedback, getQuestionFeedbacks } from '../api/user';

interface Question {
  id: number;
  year: number;
  company_name: string;
  job_title: string;
  question_text: string;
  likes_count: number;
  is_liked?: boolean;
  created_at: string;
  metadata?: {
    interview_type?: string;
    category?: string;
    tags?: string[];
  };
}

interface Feedback {
  id: number;
  rating: number;
  comment: string;
  author: string;
  author_id: string;
  created_at: string;
}

interface UserType {
  id: string;
  role: 'user' | 'admin';
}

interface QuestionDetailProps {
  questionId: number | null;
  user: UserType | null;
  onBack: () => void;
}

export function QuestionDetail({ questionId, user, onBack }: QuestionDetailProps) {
  const [question, setQuestion] = useState<Question | null>(null);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [newFeedback, setNewFeedback] = useState({ rating: 0, comment: '' });

  useEffect(() => {
    if (questionId) {
      loadQuestion();
      loadFeedbacks();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionId]);

  const loadQuestion = async () => {
    if (!questionId) return;

    setLoading(true);

    try {
      const response = await getQuestionDetail(questionId);
      setQuestion({
        ...response.question,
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

  const loadFeedbacks = async () => {
    if (!questionId) return;

    try {
      const response = await getQuestionFeedbacks(questionId);
      setFeedbacks(response.feedbacks);
    } catch (error) {
      console.error('피드백 로드 실패:', error);
    }
  };

  const handleLike = async () => {
    if (!user || !question) return;

    try {
      await likeQuestion(question.id);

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
    if (!question || newFeedback.rating === 0) return;

    try {
      await submitFeedback(question.id, newFeedback.rating, newFeedback.comment);

      setShowFeedbackForm(false);
      setNewFeedback({ rating: 0, comment: '' });
      alert('피드백이 제출되었습니다!');

      // 피드백 목록 새로고침
      await loadFeedbacks();
    } catch (error) {
      console.error('피드백 제출 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '피드백 제출에 실패했습니다.';
      alert(errorMessage);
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
                <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm font-medium">
                  {question.metadata?.interview_type || '일반 면접'}
                </span>
                <span className="px-3 py-1 bg-purple-50 text-purple-600 rounded-full text-sm font-medium">
                  {question.metadata?.category || question.job_title}
                </span>
              </div>
            </div>
          </div>

          {/* Tags */}
          {question.metadata?.tags && question.metadata.tags.length > 0 && (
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
          )}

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
            </div>
          )}
        </div>

        {/* Feedbacks Section (댓글 형태) */}
        <div className="p-6 bg-gray-50">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <MessageSquare className="w-5 h-5" />
              <span>피드백 ({feedbacks.length})</span>
            </h2>
            {user && !showFeedbackForm && (
              <button
                onClick={() => setShowFeedbackForm(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Star className="w-4 h-4" />
                <span>피드백 남기기</span>
              </button>
            )}
          </div>

          {/* Feedback Form */}
          {showFeedbackForm && (
            <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
              <h3 className="text-md font-semibold text-gray-900 mb-4">새 피드백 작성</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    이 질문이 도움이 되었나요?
                  </label>
                  <div className="flex items-center space-x-2">
                    {[1, 2, 3, 4, 5].map((rating) => {
                      const isSelected = newFeedback.rating >= rating;
                      return (
                        <button
                          key={rating}
                          onClick={() => setNewFeedback(prev => ({ ...prev, rating }))}
                          className="transition-transform hover:scale-110"
                          type="button"
                        >
                          <Star
                            className={`w-8 h-8 transition-colors ${
                              isSelected
                                ? 'text-yellow-400'
                                : 'text-gray-300 hover:text-yellow-200'
                            }`}
                            fill={isSelected ? '#facc15' : 'none'}
                            strokeWidth={2}
                          />
                        </button>
                      );
                    })}
                    {newFeedback.rating > 0 && (
                      <span className="ml-2 text-sm text-gray-600">
                        ({newFeedback.rating}점)
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    의견
                  </label>
                  <textarea
                    value={newFeedback.comment}
                    onChange={(e) => setNewFeedback(prev => ({ ...prev, comment: e.target.value }))}
                    placeholder="이 질문에 대한 의견을 남겨주세요..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={4}
                  />
                </div>
              </div>

              <div className="flex space-x-3 mt-4">
                <button
                  onClick={() => {
                    setShowFeedbackForm(false);
                    setNewFeedback({ rating: 0, comment: '' });
                  }}
                  className="flex-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  취소
                </button>
                <button
                  onClick={handleFeedbackSubmit}
                  disabled={newFeedback.rating === 0}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  제출
                </button>
              </div>
            </div>
          )}

          {/* Feedback List */}
          <div className="space-y-4">
            {feedbacks.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                <p>아직 피드백이 없습니다.</p>
                <p className="text-sm mt-1">첫 피드백을 남겨보세요!</p>
              </div>
            ) : (
              feedbacks.map((feedback) => (
                <div key={feedback.id} className="bg-white rounded-lg border border-gray-200 p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{feedback.author}</div>
                        <div className="text-sm text-gray-500">
                          {new Date(feedback.created_at).toLocaleDateString('ko-KR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < feedback.rating
                              ? 'text-yellow-400 fill-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap">{feedback.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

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
