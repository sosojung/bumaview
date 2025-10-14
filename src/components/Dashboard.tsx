import React, { useState, useEffect, useCallback } from 'react';
import { Heart, Star, TrendingUp, Calendar, Award, Target, Folder, FolderOpen, Plus, Trash2 } from 'lucide-react';
import { getDashboardStats, getFolders } from '../api/user';

interface User {
  id: string;
  name: string;
  role: 'user' | 'admin';
}

interface DashboardStats {
  liked_questions: number;
  folders_count: number;
  feedback_given: number;
  study_streak: number;
}

interface Question {
  id: number;
  company_name: string;
  job_title: string;
  question_text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  liked_at?: string;
}

interface FolderData {
  id: number;
  name: string;
  is_shared: boolean;
  question_count: number;
  created_at: string;
  questions?: Question[];
}

interface DashboardProps {
  user: User | null;
}

export function Dashboard({ user }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'liked' | 'folders'>('overview');
  const [stats, setStats] = useState<DashboardStats>({
    liked_questions: 0,
    folders_count: 0,
    feedback_given: 0,
    study_streak: 0
  });
  const [likedQuestions, setLikedQuestions] = useState<Question[]>([]);
  const [folders, setFolders] = useState<FolderData[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<FolderData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);

    try {
      // 실제 API 호출
      const statsResponse = await getDashboardStats();
      setStats(statsResponse);

      const foldersResponse = await getFolders();
      setFolders(foldersResponse.folders);

      // TODO: 좋아요한 질문 목록을 가져오는 API가 명세에 없음
      // 임시로 빈 배열 설정
      setLikedQuestions([]);
    } catch (error) {
      console.error('대시보드 데이터 로드 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '대시보드 데이터를 불러오는데 실패했습니다.';
      alert(errorMessage);

      // 에러 시 빈 데이터 설정
      setStats({
        liked_questions: 0,
        folders_count: 0,
        feedback_given: 0,
        study_streak: 0
      });
      setFolders([]);
      setLikedQuestions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user, loadDashboardData]);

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

  if (!user) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">로그인이 필요합니다</h3>
        <p className="text-gray-500">대시보드를 이용하려면 로그인해주세요.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-48 animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, index) => (
            <div key={index} className="bg-white rounded-lg border p-6 animate-pulse">
              <div className="w-8 h-8 bg-gray-200 rounded mb-4"></div>
              <div className="h-6 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          안녕하세요, {user.name}님! 👋
        </h1>
        <p className="text-gray-600 mt-1">
          오늘도 면접 준비를 시작해보세요
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Heart className="w-8 h-8 text-red-500" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">좋아요한 질문</dt>
                <dd className="text-2xl font-bold text-gray-900">{stats.liked_questions}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Folder className="w-8 h-8 text-blue-500" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">폴더 수</dt>
                <dd className="text-2xl font-bold text-gray-900">{stats.folders_count}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Star className="w-8 h-8 text-yellow-500" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">피드백 수</dt>
                <dd className="text-2xl font-bold text-gray-900">{stats.feedback_given}</dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="w-8 h-8 text-green-500" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">연속 학습일</dt>
                <dd className="text-2xl font-bold text-gray-900">{stats.study_streak}일</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', label: '학습 현황', icon: Target },
            { id: 'liked', label: '좋아요한 질문', icon: Heart },
            { id: 'folders', label: '내 폴더', icon: Folder }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">최근 활동</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <Heart className="w-5 h-5 text-red-500" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900">네이버 백엔드 개발자 질문에 좋아요</p>
                  <p className="text-xs text-gray-500">2시간 전</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <Folder className="w-5 h-5 text-blue-500" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900">질문을 "백엔드 면접 준비" 폴더에 추가</p>
                  <p className="text-xs text-gray-500">5시간 전</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  <Star className="w-5 h-5 text-yellow-500" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900">AI 답변에 5점 피드백 남김</p>
                  <p className="text-xs text-gray-500">1일 전</p>
                </div>
              </div>
            </div>
          </div>

          {/* Study Goals */}
          <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">이번 주 목표</h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">질문 학습</span>
                  <span className="text-sm text-gray-500">15/20</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '75%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">피드백 작성</span>
                  <span className="text-sm text-gray-500">8/10</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: '80%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">연속 학습</span>
                  <span className="text-sm text-gray-500">7/7일</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-purple-600 h-2 rounded-full" style={{ width: '100%' }}></div>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <Award className="w-5 h-5 text-green-600 mr-2" />
                <span className="text-sm font-medium text-green-800">
                  7일 연속 학습 달성! 🎉
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'liked' && (
        <div className="bg-white rounded-lg border">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">좋아요한 질문</h3>
            <p className="text-sm text-gray-500 mt-1">
              총 {likedQuestions.length}개의 질문
            </p>
          </div>
          
          <div className="divide-y divide-gray-200">
            {likedQuestions.map((question) => (
              <div key={question.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="text-sm font-medium text-blue-600">
                        {question.company_name}
                      </span>
                      <span className="text-sm text-gray-500">
                        {question.job_title}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
                        {getDifficultyLabel(question.difficulty)}
                      </span>
                    </div>
                    <h4 className="text-base font-medium text-gray-900 mb-2">
                      {question.question_text}
                    </h4>
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="w-4 h-4 mr-1" />
                      <span>
                        {question.liked_at && new Date(question.liked_at).toLocaleDateString('ko-KR')}에 좋아요
                      </span>
                    </div>
                  </div>
                  <Heart className="w-5 h-5 text-red-500 fill-red-500 flex-shrink-0 ml-4" />
                </div>
              </div>
            ))}
          </div>

          {likedQuestions.length === 0 && (
            <div className="p-12 text-center">
              <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                좋아요한 질문이 없습니다
              </h3>
              <p className="text-gray-500">
                마음에 드는 질문에 좋아요를 눌러보세요
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'folders' && (
        <div>
          {selectedFolder ? (
            // Folder Detail View
            <div className="bg-white rounded-lg border">
              <div className="p-6 border-b border-gray-200">
                <button
                  onClick={() => setSelectedFolder(null)}
                  className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
                >
                  <span className="mr-2">←</span>
                  <span>폴더 목록으로</span>
                </button>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <FolderOpen className="w-6 h-6 text-blue-600" />
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{selectedFolder.name}</h3>
                      <p className="text-sm text-gray-500">
                        {selectedFolder.question_count}개의 질문
                      </p>
                    </div>
                    {selectedFolder.is_shared && (
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                        공개
                      </span>
                    )}
                  </div>
                  
                  <button className="flex items-center space-x-1 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                    <span>폴더 삭제</span>
                  </button>
                </div>
              </div>
              
              <div className="p-12 text-center">
                <p className="text-gray-500">
                  이 폴더의 질문 목록이 여기에 표시됩니다
                </p>
              </div>
            </div>
          ) : (
            // Folders List View
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">내 폴더</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    총 {folders.length}개의 폴더
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {folders.map((folder) => (
                  <button
                    key={folder.id}
                    onClick={() => setSelectedFolder(folder)}
                    className="bg-white border border-gray-200 rounded-lg p-6 hover:border-blue-500 hover:shadow-md transition-all text-left"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <Folder className="w-8 h-8 text-blue-600" />
                      {folder.is_shared && (
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">
                          공개
                        </span>
                      )}
                    </div>
                    
                    <h4 className="font-medium text-gray-900 mb-2">
                      {folder.name}
                    </h4>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>{folder.question_count}개의 질문</span>
                      <span>{new Date(folder.created_at).toLocaleDateString('ko-KR')}</span>
                    </div>
                  </button>
                ))}
              </div>

              {folders.length === 0 && (
                <div className="bg-white rounded-lg border p-12 text-center">
                  <Folder className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    폴더가 없습니다
                  </h3>
                  <p className="text-gray-500 mb-4">
                    질문을 폴더에 저장하여 체계적으로 정리해보세요
                  </p>
                  <button className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <Plus className="w-4 h-4" />
                    <span>첫 폴더 만들기</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}