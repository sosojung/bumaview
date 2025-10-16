import React, { useState, useEffect } from 'react';
import { MessageSquare, Heart, Calendar, FolderPlus, X, Search } from 'lucide-react';
import { FolderModal } from './FolderModal';
import { getQuestions } from '../api/questions';
import { likeQuestion, getJobs, getCompanies } from '../api/user';
import { getJobNameInKorean } from '../utils/jobMapping';

interface Question {
  id: number;
  year: number;
  company_name: string;
  job_title: string;
  question_text: string;
  likes_count: number;
  is_liked?: boolean;
  created_at: string;
}

interface Job {
  id: number;
  name: string;
}

interface Company {
  id: number;
  name: string;
}

interface User {
  id: string;
  role: 'user' | 'admin';
}

interface QuestionListProps {
  companyId: number | null;
  onQuestionSelect: (questionId: number) => void;
  user: User | null;
}

export function QuestionList({ companyId, onQuestionSelect, user }: QuestionListProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    year: '',
    company_id: '',
    job_id: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [selectedQuestionForFolder, setSelectedQuestionForFolder] = useState<number | null>(null);

  // 직무 목록 로드
  useEffect(() => {
    const loadJobs = async () => {
      try {
        const response = await getJobs();
        
        // 직무 목록 정렬: 프론트엔드(front) -> 나머지 -> 백엔드(back)
        const sortedJobs = [...response.jobs].sort((a, b) => {
          const aName = a.name.toLowerCase();
          const bName = b.name.toLowerCase();
          
          // 프론트엔드 관련 직무를 최우선
          if (aName.includes('front') && !bName.includes('front')) return -1;
          if (!aName.includes('front') && bName.includes('front')) return 1;
          
          // 백엔드 관련 직무를 최하위
          if (aName.includes('back') && !bName.includes('back')) return 1;
          if (!aName.includes('back') && bName.includes('back')) return -1;
          
          // 나머지는 ID 순서
          return a.id - b.id;
        });
        
        setJobs(sortedJobs);
      } catch (error) {
        console.error('직무 목록 로드 실패:', error);
      }
    };

    loadJobs();
  }, []);

  // 회사 목록 로드
  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const response = await getCompanies();
        setCompanies(response.companies.map(c => ({ id: c.id, name: c.name })));
      } catch (error) {
        console.error('회사 목록 로드 실패:', error);
      }
    };

    loadCompanies();
  }, []);

  const loadQuestions = async () => {
    setLoading(true);

    try {
      // 실제 API 호출
      const response = await getQuestions({
        keyword: searchQuery,
        year: filters.year ? parseInt(filters.year) : undefined,
        company_id: filters.company_id ? parseInt(filters.company_id) : (companyId || undefined),
        job_id: filters.job_id ? parseInt(filters.job_id) : undefined,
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
      setIsInitialLoad(false); // 첫 로딩 완료
    }
  };

  useEffect(() => {
    loadQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companyId, filters, currentPage, searchQuery]);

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

  const handleResetFilters = () => {
    setFilters({
      year: '',
      company_id: '',
      job_id: ''
    });
    setSearchQuery('');
    setCurrentPage(1);
  };

  // 필터 변경 시 페이지를 1로 리셋
  const handleFilterChange = (filterKey: keyof typeof filters, value: string) => {
    setFilters(prev => ({ ...prev, [filterKey]: value }));
    setCurrentPage(1); // 필터 변경 시 항상 첫 페이지로
  };

  // 검색어 변경 시 페이지를 1로 리셋
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const hasActiveFilters = filters.year || filters.company_id || filters.job_id || searchQuery;

  // 초기 로딩 시에만 스켈레톤 표시
  if (isInitialLoad && loading) {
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
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border p-4">
        <div className="grid grid-cols-1 gap-4">
          {/* 검색창 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              키워드 검색
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="질문 내용 검색..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* 필터들 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                연도
              </label>
              <select
                value={filters.year}
                onChange={(e) => handleFilterChange('year', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">전체 연도</option>
                <option value="2025">2025년</option>
                <option value="2024">2024년</option>
                <option value="2023">2023년</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                회사
              </label>
              <select
                value={filters.company_id}
                onChange={(e) => handleFilterChange('company_id', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">전체 회사</option>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                직무
              </label>
              <select
                value={filters.job_id}
                onChange={(e) => handleFilterChange('job_id', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">전체 직무</option>
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {getJobNameInKorean(job.name)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* 초기화 버튼 */}
        {hasActiveFilters && (
          <div className="mt-4 flex justify-end">
            <button
              onClick={handleResetFilters}
              className="flex items-center space-x-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <X className="w-4 h-4" />
              <span>필터 초기화</span>
            </button>
          </div>
        )}
      </div>

      {/* Questions List */}
      <div className="space-y-4 relative">
        {/* 로딩 오버레이 (필터 변경 시) */}
        {loading && !isInitialLoad && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg">
            <div className="flex flex-col items-center space-y-2">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm text-gray-600">질문을 불러오는 중...</span>
            </div>
          </div>
        )}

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