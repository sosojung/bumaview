import React, { useState, useEffect } from 'react';
import { MessageSquare, Heart, Calendar, Filter, ArrowLeft, FolderPlus } from 'lucide-react';
import { FolderModal } from './FolderModal';
import { getQuestions } from '../api/questions';
import { likeQuestion } from '../api/user';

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
}

interface User {
  id: string;
  role: 'user' | 'admin';
}

interface QuestionListProps {
  companyId: number | null;
  onQuestionSelect: (questionId: number) => void;
  searchQuery: string;
  user: User | null;
}

export function QuestionList({ companyId, onQuestionSelect, searchQuery, user }: QuestionListProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    year: '',
    job: '',
    difficulty: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [selectedQuestionForFolder, setSelectedQuestionForFolder] = useState<number | null>(null);

  useEffect(() => {
    loadQuestions();
  }, [companyId, filters, currentPage, searchQuery]);

  const loadQuestions = async () => {
    setLoading(true);

    try {
      // 실제 API 호출
      const response = await getQuestions({
        keyword: searchQuery,
        year: filters.year ? parseInt(filters.year) : undefined,
        company_id: companyId || undefined,
        // 주의: job_id는 백엔드에서 직무 ID를 제공해야 함
        // 현재는 job_title 문자열로 필터링하므로 백엔드와 조율 필요
        page: currentPage,
        limit: 10,
      });

      setQuestions(response.questions);
      setTotalPages(Math.ceil(response.total / 10));
    } catch (error) {
      console.error('질문 로드 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '질문을 불러오는데 실패했습니다.';
      alert(errorMessage);
      // 에러 시 빈 배열로 설정
      setQuestions([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (questionId: number) => {
    if (!user) return;

    try {
      // 실제 좋아요 API 호출
      await likeQuestion(questionId);

      // 성공하면 로컬 상태 업데이트
      setQuestions(prev => prev.map(q =>
        q.id === questionId
          ? {
              ...q,
              is_liked: !q.is_liked,
              likes_count: q.is_liked ? q.likes_count - 1 : q.likes_count + 1
            }
          : q
      ));
    } catch (error) {
      console.error('좋아요 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '좋아요에 실패했습니다.';
      alert(errorMessage);
    }
  };

  const handleOpenFolderModal = (questionId: number) => {
    if (!user) return;
    setSelectedQuestionForFolder(questionId);
    setShowFolderModal(true);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'hard': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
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
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-64 animate-pulse"></div>
        <div className="space-y-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="bg-white rounded-lg border p-6 animate-pulse">
              <div className="flex justify-between items-start mb-4">
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                </div>
                <div className="h-8 bg-gray-200 rounded w-16"></div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="h-4 bg-gray-200 rounded w-20"></div>
                <div className="h-4 bg-gray-200 rounded w-16"></div>
                <div className="h-4 bg-gray-200 rounded w-24"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">전체 면접 질문</h1>
          <p className="text-gray-600 mt-1">
            총 {questions.length}개의 질문
          </p>
        </div>

        <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
          <Filter className="w-4 h-4" />
          <span>필터</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            value={filters.year}
            onChange={(e) => setFilters(prev => ({ ...prev, year: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">전체 연도</option>
            <option value="2024">2024년</option>
            <option value="2023">2023년</option>
            <option value="2022">2022년</option>
          </select>

          <select
            value={filters.job}
            onChange={(e) => setFilters(prev => ({ ...prev, job: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">전체 직무</option>
            <option value="백엔드 개발자">백엔드 개발자</option>
            <option value="프론트엔드 개발자">프론트엔드 개발자</option>
            <option value="데이터 사이언티스트">데이터 사이언티스트</option>
            <option value="DevOps 엔지니어">DevOps 엔지니어</option>
            <option value="UI/UX 디자이너">UI/UX 디자이너</option>
          </select>

          <select
            value={filters.difficulty}
            onChange={(e) => setFilters(prev => ({ ...prev, difficulty: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">전체 난이도</option>
            <option value="easy">쉬움</option>
            <option value="medium">보통</option>
            <option value="hard">어려움</option>
          </select>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {questions.map((question) => (
          <div
            key={question.id}
            className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => onQuestionSelect(question.id)}
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <span className="text-sm text-blue-600 font-medium">
                    {question.year}년 • {question.job_title}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
                    {getDifficultyLabel(question.difficulty)}
                  </span>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2 leading-relaxed">
                  {question.question_text}
                </h3>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(question.created_at).toLocaleDateString('ko-KR')}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MessageSquare className="w-4 h-4" />
                  <span>면접 질문</span>
                </div>
              </div>

              {user && (
                <div className="flex items-center space-x-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenFolderModal(question.id);
                    }}
                    className="flex items-center space-x-1 px-3 py-1 rounded-lg hover:bg-gray-50 transition-colors"
                    title="폴더에 저장"
                  >
                    <FolderPlus className="w-4 h-4 text-gray-400 hover:text-blue-600 transition-colors" />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLike(question.id);
                    }}
                    className="flex items-center space-x-1 px-3 py-1 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Heart 
                      className={`w-4 h-4 ${question.is_liked ? 'text-red-500 fill-red-500' : 'text-gray-400'}`} 
                    />
                    <span className={`text-sm ${question.is_liked ? 'text-red-500' : 'text-gray-500'}`}>
                      {question.likes_count}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {questions.length === 0 && (
        <div className="text-center py-12">
          <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            질문이 없습니다
          </h3>
          <p className="text-gray-500">
            검색 조건을 변경해보세요
          </p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center space-x-2">
          {[...Array(totalPages)].map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentPage(index + 1)}
              className={`px-3 py-2 rounded-lg ${
                currentPage === index + 1
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      )}

      {/* Folder Modal */}
      {showFolderModal && selectedQuestionForFolder && (
        <FolderModal
          questionId={selectedQuestionForFolder}
          onClose={() => {
            setShowFolderModal(false);
            setSelectedQuestionForFolder(null);
          }}
        />
      )}
    </div>
  );
}