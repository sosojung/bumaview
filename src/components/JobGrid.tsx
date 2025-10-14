import React, { useState, useEffect } from 'react';
import { Briefcase, TrendingUp, Users, Calendar, Heart, Bookmark, BookmarkCheck } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Job {
  id: string;
  title: string;
  category: string;
  question_count: number;
  company_count: number;
  avg_difficulty: 'easy' | 'medium' | 'hard';
  popular_companies: string[];
  icon: string;
}

interface Question {
  id: number;
  company_name: string;
  job_title: string;
  question_text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  likes_count: number;
  is_liked?: boolean;
  is_bookmarked?: boolean;
  created_at: string;
}

interface User {
  id: string;
  role: 'user' | 'admin';
}

interface JobGridProps {
  onQuestionSelect: (questionId: number) => void;
  searchQuery: string;
  user: User | null;
}

export function JobGrid({ onQuestionSelect, searchQuery, user }: JobGridProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [questionsLoading, setQuestionsLoading] = useState(false);

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    if (selectedJob) {
      loadQuestionsByJob(selectedJob);
    }
  }, [selectedJob]);

  const loadJobs = async () => {
    setLoading(true);
    
    // Mock data - replace with actual API call
    const mockJobs: Job[] = [
      {
        id: 'backend',
        title: '백엔드 개발자',
        category: '개발',
        question_count: 245,
        company_count: 28,
        avg_difficulty: 'medium',
        popular_companies: ['네이버', '카카오', '쿠팡'],
        icon: '⚙️'
      },
      {
        id: 'frontend',
        title: '프론트엔드 개발자',
        category: '개발',
        question_count: 189,
        company_count: 24,
        avg_difficulty: 'medium',
        popular_companies: ['토스', '당근마켓', '라인'],
        icon: '🎨'
      },
      {
        id: 'fullstack',
        title: '풀스택 개발자',
        category: '개발',
        question_count: 156,
        company_count: 18,
        avg_difficulty: 'hard',
        popular_companies: ['스타트업', '중소기업'],
        icon: '🚀'
      },
      {
        id: 'data-scientist',
        title: '데이터 사이언티스트',
        category: '데이터',
        question_count: 134,
        company_count: 15,
        avg_difficulty: 'hard',
        popular_companies: ['네이버', '카카오', '삼성'],
        icon: '📊'
      },
      {
        id: 'devops',
        title: 'DevOps 엔지니어',
        category: '인프라',
        question_count: 98,
        company_count: 12,
        avg_difficulty: 'hard',
        popular_companies: ['쿠팡', '배민', '토스'],
        icon: '🔧'
      },
      {
        id: 'mobile',
        title: '모바일 개발자',
        category: '개발',
        question_count: 87,
        company_count: 16,
        avg_difficulty: 'medium',
        popular_companies: ['카카오', '라인', '토스'],
        icon: '📱'
      },
      {
        id: 'ai-engineer',
        title: 'AI 엔지니어',
        category: 'AI/ML',
        question_count: 76,
        company_count: 9,
        avg_difficulty: 'hard',
        popular_companies: ['네이버', 'SK텔레콤', 'LG'],
        icon: '🤖'
      },
      {
        id: 'product-manager',
        title: '프로덕트 매니저',
        category: '기획',
        question_count: 65,
        company_count: 11,
        avg_difficulty: 'medium',
        popular_companies: ['토스', '당근마켓', '야놀자'],
        icon: '💡'
      },
      {
        id: 'ui-ux',
        title: 'UI/UX 디자이너',
        category: '디자인',
        question_count: 54,
        company_count: 13,
        avg_difficulty: 'easy',
        popular_companies: ['카카오', '토스', '네이버'],
        icon: '🎯'
      }
    ];

    setTimeout(() => {
      setJobs(mockJobs);
      setLoading(false);
    }, 500);
  };

  const loadQuestionsByJob = async (jobId: string) => {
    setQuestionsLoading(true);
    
    // Mock data - replace with actual API call
    const mockQuestions: Question[] = [
      {
        id: 1,
        company_name: '네이버',
        job_title: '백엔드 개발자',
        question_text: 'Spring Boot와 Spring Framework의 차이점을 설명해주세요.',
        difficulty: 'medium',
        likes_count: 24,
        is_liked: false,
        is_bookmarked: false,
        created_at: '2024-01-15'
      },
      {
        id: 2,
        company_name: '카카오',
        job_title: '백엔드 개발자',
        question_text: 'Database 정규화가 무엇인지 설명하고, 1NF, 2NF, 3NF의 차이점을 설명해주세요.',
        difficulty: 'hard',
        likes_count: 18,
        is_liked: false,
        is_bookmarked: true,
        created_at: '2024-01-20'
      }
    ];

    setTimeout(() => {
      setQuestions(mockQuestions);
      setQuestionsLoading(false);
    }, 500);
  };

  const handleLike = async (questionId: number) => {
    if (!user) return;
    
    setQuestions(prev => prev.map(q => 
      q.id === questionId 
        ? { 
            ...q, 
            is_liked: !q.is_liked,
            likes_count: q.is_liked ? q.likes_count - 1 : q.likes_count + 1
          }
        : q
    ));
  };

  const handleBookmark = async (questionId: number) => {
    if (!user) return;
    
    setQuestions(prev => prev.map(q => 
      q.id === questionId 
        ? { ...q, is_bookmarked: !q.is_bookmarked }
        : q
    ));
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

  const filteredJobs = jobs.filter(job =>
    job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredQuestions = questions.filter(q =>
    q.question_text.toLowerCase().includes(searchQuery.toLowerCase()) ||
    q.company_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="bg-white rounded-xl border p-6 animate-pulse">
              <div className="w-12 h-12 bg-gray-200 rounded-lg mb-4"></div>
              <div className="h-6 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mb-4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (selectedJob) {
    const job = jobs.find(j => j.id === selectedJob);
    
    return (
      <div className="space-y-6">
        {/* Back to Jobs */}
        <button
          onClick={() => setSelectedJob(null)}
          className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
        >
          <span>← 직무 목록으로 돌아가기</span>
        </button>

        {/* Job Header */}
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center space-x-4">
            <div className="text-4xl">{job?.icon}</div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{job?.title}</h2>
              <p className="text-gray-600">{job?.category} 분야</p>
            </div>
          </div>
        </div>

        {/* Questions */}
        <div className="space-y-4">
          {questionsLoading ? (
            [...Array(3)].map((_, index) => (
              <div key={index} className="bg-white rounded-lg border p-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))
          ) : (
            filteredQuestions.map((question) => (
              <div
                key={question.id}
                className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => onQuestionSelect(question.id)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-sm text-blue-600 font-medium">
                        {question.company_name}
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
                  </div>

                  {user && (
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBookmark(question.id);
                        }}
                        className="flex items-center space-x-1 px-3 py-1 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        {question.is_bookmarked ? (
                          <BookmarkCheck className="w-4 h-4 text-blue-600" />
                        ) : (
                          <Bookmark className="w-4 h-4 text-gray-400" />
                        )}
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
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">직무별 면접 질문</h2>
        <p className="text-gray-600">
          {filteredJobs.length}개 직무의 면접 질문을 확인해보세요
        </p>
      </div>

      {/* Jobs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredJobs.map((job) => (
          <div
            key={job.id}
            onClick={() => setSelectedJob(job.id)}
            className="bg-white rounded-xl border border-gray-200 p-6 cursor-pointer hover:shadow-lg hover:border-blue-300 transition-all duration-200 transform hover:-translate-y-1"
          >
            {/* Job Icon & Title */}
            <div className="flex items-start space-x-4 mb-4">
              <div className="text-3xl">{job.icon}</div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">
                  {job.title}
                </h3>
                <p className="text-sm text-gray-500 mb-2">{job.category}</p>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(job.avg_difficulty)}`}>
                  평균 {getDifficultyLabel(job.avg_difficulty)}
                </span>
              </div>
            </div>

            {/* Stats */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center text-blue-600">
                  <Briefcase className="w-4 h-4 mr-1" />
                  <span>면접 질문</span>
                </div>
                <span className="font-semibold text-blue-600">
                  {job.question_count}개
                </span>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center text-green-600">
                  <Users className="w-4 h-4 mr-1" />
                  <span>채용 회사</span>
                </div>
                <span className="font-semibold text-green-600">
                  {job.company_count}개
                </span>
              </div>
            </div>

            {/* Popular Companies */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500 mb-2">주요 채용 회사</p>
              <div className="flex flex-wrap gap-1">
                {job.popular_companies.slice(0, 3).map((company, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                  >
                    {company}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Button */}
            <div className="mt-4">
              <button className="w-full bg-blue-50 text-blue-600 py-2 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium">
                질문 보기
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredJobs.length === 0 && (
        <div className="text-center py-12">
          <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            검색 결과가 없습니다
          </h3>
          <p className="text-gray-500">
            다른 검색어로 시도해보세요
          </p>
        </div>
      )}
    </div>
  );
}