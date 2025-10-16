import React, { useState, useEffect } from 'react';
import { Briefcase, Calendar, Heart, Bookmark, BookmarkCheck } from 'lucide-react';
import { getJobNameInKorean } from '../utils/jobMapping';
import { getQuestions } from '../api/questions';
import { getJobs } from '../api/user';

interface Job {
  id: number;
  name: string;
  question_count: number;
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
  user: User | null;
}

export function JobGrid({ onQuestionSelect, user }: JobGridProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<number | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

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

    try {
      // 실제 API 호출
      const response = await getJobs();

      // 각 직무별 질문 수를 가져오기
      const jobsWithCounts = await Promise.all(
        response.jobs.map(async (job) => {
          try {
            const questionsResponse = await getQuestions({
              job_id: job.id,
              page: 1,
              limit: 1 // 개수만 확인하므로 1개만 요청
            });
            return {
              id: job.id,
              name: job.name,
              question_count: questionsResponse.total
            };
          } catch (error) {
            console.error(`직무 ${job.name} 질문 수 조회 실패:`, error);
            return {
              id: job.id,
              name: job.name,
              question_count: 0
            };
          }
        })
      );

      setJobs(jobsWithCounts);
    } catch (error) {
      console.error('직무 목록 로드 실패:', error);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const loadQuestionsByJob = async (jobId: number) => {
    setQuestionsLoading(true);

    try {
      const response = await getQuestions({
        job_id: jobId,
        page: 1,
        limit: 50 // 직무별 질문을 50개까지 표시
      });

      setQuestions(response.questions);
    } catch (error) {
      console.error('직무별 질문 로드 실패:', error);
      setQuestions([]);
    } finally {
      setQuestionsLoading(false);
    }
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
    getJobNameInKorean(job.name).toLowerCase().includes(searchQuery.toLowerCase())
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
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{getJobNameInKorean(job?.name || '')}</h2>
              <p className="text-gray-600">면접 질문 {job?.question_count || 0}개</p>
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
                      <span className="text-sm text-gray-600">
                        {getJobNameInKorean(question.job_title)}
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
            {/* Job Title */}
            <div className="mb-4">
              <h3 className="font-semibold text-gray-900 text-lg mb-2">
                {getJobNameInKorean(job.name)}
              </h3>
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