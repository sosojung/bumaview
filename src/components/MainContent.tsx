import React, { useState, useEffect } from 'react';
import { Filter, List, Building2, Briefcase, FileText, Users, Heart, Trophy } from 'lucide-react';
import { QuestionList } from './QuestionList';
import { CompanyGrid } from './CompanyGrid';
import { JobGrid } from './JobGrid';
import { getDashboardStats, getLikesRanking } from '../api/user';

type FilterType = 'all' | 'company' | 'job';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
}

interface MainContentProps {
  user: User | null;
  onQuestionSelect: (questionId: number) => void;
  onCompanySelect: (companyId: number) => void;
}

interface Stats {
  total_questions: number;
  total_companies: number;
  total_jobs: number;
  popular_companies: Array<{ company: string; question_count: number }>;
  questions_by_year: Array<{ year: number; count: number }>;
}

interface PopularQuestion {
  id: number;
  content: string;
  company: string | null;
  job: string | null;
  like_count: number;
  year: number;
}

export function MainContent({ user, onQuestionSelect, onCompanySelect }: MainContentProps) {
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [stats, setStats] = useState<Stats | null>(null);
  const [popularQuestions, setPopularQuestions] = useState<PopularQuestion[]>([]);
  const [showRanking, setShowRanking] = useState(true); // 기본적으로 펼쳐진 상태

  useEffect(() => {
    const loadStats = async () => {
      try {
        const response = await getDashboardStats();
        setStats(response);
      } catch (error) {
        console.error('통계 로드 실패:', error);
      }
    };

    const loadPopularQuestions = async () => {
      try {
        const response = await getLikesRanking(10);
        console.log('인기 질문 로드 성공:', response.top_questions);
        setPopularQuestions(response.top_questions || []);
      } catch (error) {
        console.error('인기 질문 로드 실패:', error);
        setPopularQuestions([]);
      }
    };

    loadStats();
    loadPopularQuestions();
  }, []);

  const filterOptions = [
    { 
      id: 'all' as FilterType, 
      label: '전체', 
      icon: List,
      description: '모든 면접 질문'
    },
    { 
      id: 'company' as FilterType, 
      label: '회사별', 
      icon: Building2,
      description: '회사별 면접 질문'
    },
    { 
      id: 'job' as FilterType, 
      label: '직무별', 
      icon: Briefcase,
      description: '직무별 면접 질문'
    }
  ];

  const renderFilteredContent = () => {
    switch (activeFilter) {
      case 'all':
        return (
          <QuestionList
            companyId={null}
            onQuestionSelect={onQuestionSelect}
            user={user}
          />
        );
      case 'company':
        return (
          <CompanyGrid
            onCompanySelect={onCompanySelect}
          />
        );
      case 'job':
        return (
          <JobGrid
            onQuestionSelect={onQuestionSelect}
            user={user}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Section */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">전체 질문 수</p>
                <p className="text-3xl font-bold text-blue-600 mt-1">
                  {stats.total_questions.toLocaleString()}
                </p>
              </div>
              <FileText className="w-12 h-12 text-blue-200" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">등록된 회사</p>
                <p className="text-3xl font-bold text-green-600 mt-1">
                  {stats.total_companies.toLocaleString()}
                </p>
              </div>
              <Building2 className="w-12 h-12 text-green-200" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">직무 카테고리</p>
                <p className="text-3xl font-bold text-purple-600 mt-1">
                  {stats.total_jobs.toLocaleString()}
                </p>
              </div>
              <Users className="w-12 h-12 text-purple-200" />
            </div>
          </div>
        </div>
      )}

      {/* Popular Questions Ranking */}
      {popularQuestions.length > 0 && (
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200 shadow-sm overflow-hidden">
          {/* Header - Clickable */}
          <div
            onClick={() => setShowRanking(!showRanking)}
            className="p-6 cursor-pointer hover:bg-yellow-100/50 transition-colors  bg-white"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Trophy className="w-6 h-6 text-yellow-600" />
                <h2 className="text-xl font-bold text-gray-900">인기 질문 TOP 10</h2>
              </div>
              <span className="text-sm text-blue-600 font-medium">
                {showRanking ? '접기 ▲' : '펼치기 ▼'}
              </span>
            </div>

            {!showRanking && (
              <p className="text-center text-gray-600 text-sm mt-3">
                가장 많은 좋아요를 받은 질문 {popularQuestions.length}개를 확인해보세요
              </p>
            )}
          </div>

          {/* Questions List */}
          {showRanking && (
            <div className="px-6 pb-6 space-y-2">
              {popularQuestions.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>인기 질문 데이터를 불러오는 중입니다...</p>
                  <p className="text-sm mt-2">데이터가 없거나 좋아요를 받은 질문이 없습니다.</p>
                </div>
              ) : (
                popularQuestions.map((question, index) => {
                  console.log(`질문 ${index + 1}:`, question);
                  return (
                    <div
                      key={question.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuestionSelect(question.id);
                      }}
                      className="bg-white rounded-lg p-4 hover:shadow-md transition-all cursor-pointer border border-gray-200 hover:border-yellow-300"
                    >
                  <div className="flex items-start space-x-4">
                    {/* Ranking Badge */}
                    <div
                      className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
                      style={{
                        backgroundColor: index === 0 ? '#EAB308' : index === 1 ? '#9CA3AF' : index === 2 ? '#F97316' : '#E5E7EB',
                        color: index < 3 ? '#FFFFFF' : '#374151',
                        boxShadow: index < 3 ? '0 4px 6px -1px rgba(0, 0, 0, 0.1)' : 'none'
                      }}
                    >
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-900 font-medium mb-2 line-clamp-2">{question.content}</p>
                      <div className="flex items-center flex-wrap gap-2">
                        {question.company && (
                          <span className="inline-block px-2 py-1 text-xs font-semibold text-blue-600 bg-blue-50 rounded-full">
                            {question.company}
                          </span>
                        )}
                        {question.job && (
                          <span className="inline-block px-2 py-1 text-xs font-semibold text-green-600 bg-green-50 rounded-full">
                            {question.job}
                          </span>
                        )}
                        <span className="text-xs text-gray-500">{question.year}년</span>
                      </div>
                    </div>
                    <div className="flex-shrink-0 flex items-center space-x-1 text-red-500">
                      <Heart className="w-4 h-4 fill-current" />
                      <span className="font-semibold text-sm">{question.like_count}</span>
                    </div>
                  </div>
                </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}

      {/* Filter Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        {filterOptions.map((option) => {
          const Icon = option.icon;
          const isActive = activeFilter === option.id;
          
          return (
            <button
              key={option.id}
              onClick={() => setActiveFilter(option.id)}
              className={`flex flex-col items-center space-y-2 p-6 rounded-xl border-2 transition-all duration-200 min-w-[160px] ${
                isActive
                  ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-lg transform -translate-y-1'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50 hover:shadow-md'
              }`}
            >
              <Icon className={`w-8 h-8 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
              <div className="text-center">
                <div className={`font-semibold ${isActive ? 'text-blue-700' : 'text-gray-900'}`}>
                  {option.label}
                </div>
                <div className={`text-sm ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
                  {option.description}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter Indicator */}
      <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
        <Filter className="w-4 h-4" />
        <span>
          현재 보기: <span className="font-medium text-gray-700">
            {filterOptions.find(opt => opt.id === activeFilter)?.label}
          </span>
        </span>
      </div>

      {/* Content */}
      <div className="mt-8">
        {renderFilteredContent()}
      </div>
    </div>
  );
}