import React, { useState, useEffect, useCallback } from 'react';
import { Upload, Plus, Search, Edit, Trash2, Users, FileText, UserCheck } from 'lucide-react';
import { searchQuestionsAdmin, createQuestion, updateQuestion, deleteQuestion, bulkDeleteQuestions, bulkUploadQuestions } from '../api/questions';
import { getCompanies, getJobs } from '../api/user';
import { getJobNameInKorean } from '../utils/jobMapping';
import { getUsers, approveUserAsAdmin } from '../api/admin';

interface User {
  id: string;
  role: 'user' | 'admin';
}

interface UserListItem {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  created_at: string;
}

interface Question {
  id: number;
  year: number;
  company_name: string;
  job_title: string;
  question_text: string;
  created_at: string;
  ai_answer?: string;
  likes_count?: number;
  is_liked?: boolean;
}

interface AdminPanelProps {
  user: User | null;
  onDataChange?: () => void;
}

export function AdminPanel({ user, onDataChange }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'questions' | 'users' | 'bulk'>('questions');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    year: undefined as number | undefined,
    company: '',
    job: ''
  });
  const [newQuestion, setNewQuestion] = useState({
    year: new Date().getFullYear(),
    company_id: 0,
    job_id: 0,
    question_text: ''
  });
  const [companies, setCompanies] = useState<Array<{ id: number; name: string }>>([]);
  const [jobs, setJobs] = useState<Array<{ id: number; name: string }>>([]);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [selectedQuestions, setSelectedQuestions] = useState<number[]>([]);
  const [showNewQuestionModal, setShowNewQuestionModal] = useState(false);

  // 사용자 관리 관련 상태
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'admin'>('all');

  const loadQuestions = useCallback(async () => {
    setLoading(true);

    try {
      // 관리자용 검색 API 호출 (회사/직무 이름으로 필터링 가능)
      const response = await searchQuestionsAdmin({
        keyword: searchQuery || undefined,
        year: filters.year,
        company: filters.company || undefined,
        job: filters.job || undefined,
        page: 1,
        limit: 100 // 관리자 패널에서는 많은 질문 표시
      });

      setQuestions(response.questions);
    } catch (error) {
      console.error('질문 로드 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '질문을 불러오는데 실패했습니다.';
      alert(errorMessage);
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filters]);

  const loadCompaniesAndJobs = useCallback(async () => {
    try {
      const [companiesRes, jobsRes] = await Promise.all([
        getCompanies(),
        getJobs()
      ]);

      setCompanies(companiesRes.companies.map(c => ({ id: c.id, name: c.name })));
      setJobs(jobsRes.jobs);
    } catch (error) {
      console.error('회사/직무 목록 로드 실패:', error);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setLoading(true);

    try {
      const response = await getUsers({
        page: 1,
        limit: 100
      });

      setUsers(response.users);
    } catch (error) {
      console.error('사용자 목록 로드 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '사용자 목록을 불러오는데 실패했습니다.';
      alert(errorMessage);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleApproveUser = async (userId: string) => {
    if (!confirm('이 사용자를 관리자로 승인하시겠습니까?')) return;

    try {
      await approveUserAsAdmin(userId);

      // 로컬 상태 업데이트
      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, role: 'admin' as const } : u
      ));

      alert('사용자가 관리자로 승인되었습니다.');
    } catch (error) {
      console.error('사용자 승인 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '사용자 승인에 실패했습니다.';
      alert(errorMessage);
    }
  };

  useEffect(() => {
    if (activeTab === 'questions') {
      loadQuestions();
      loadCompaniesAndJobs(); // 회사/직무 목록 로드
    } else if (activeTab === 'users') {
      loadUsers();
    }
  }, [activeTab, loadQuestions, loadCompaniesAndJobs, loadUsers]);

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();

    // 유효성 검사
    if (!newQuestion.company_id || !newQuestion.job_id) {
      alert('회사와 직무를 선택해주세요.');
      return;
    }

    if (!newQuestion.question_text.trim()) {
      alert('질문 내용을 입력해주세요.');
      return;
    }

    setLoading(true);

    try {
      // 실제 질문 생성 API 호출
      await createQuestion({
        year: newQuestion.year,
        company_id: newQuestion.company_id,
        job_id: newQuestion.job_id,
        question_text: newQuestion.question_text
      });

      // 질문 목록 새로고침
      await loadQuestions();

      // 폼 초기화
      setNewQuestion({
        year: new Date().getFullYear(),
        company_id: 0,
        job_id: 0,
        question_text: ''
      });
      setShowNewQuestionModal(false);
      alert('질문이 성공적으로 생성되었습니다!');

      // 다른 컴포넌트들도 새로고침
      if (onDataChange) {
        onDataChange();
      }
    } catch (error) {
      console.error('질문 생성 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '질문 생성에 실패했습니다.';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion) return;

    // 유효성 검사
    if (!editingQuestion.year || editingQuestion.year < 2020 || editingQuestion.year > 2030) {
      alert('올바른 연도를 입력해주세요 (2020-2030)');
      return;
    }

    setLoading(true);

    try {
      // 회사와 직무는 이름으로 저장되어 있으므로 ID를 찾아야 함
      const company = companies.find(c => c.name === editingQuestion.company_name);
      const job = jobs.find(j => getJobNameInKorean(j.name) === editingQuestion.job_title);

      if (!company || !job) {
        alert('회사 또는 직무를 찾을 수 없습니다.');
        return;
      }

      // 질문 수정 API 호출
      await updateQuestion(editingQuestion.id, {
        question_text: editingQuestion.question_text,
        year: editingQuestion.year,
        company_id: company.id,
        job_id: job.id
      });

      // 질문 목록 새로고침
      await loadQuestions();

      setEditingQuestion(null);
      alert('질문이 성공적으로 수정되었습니다!');

      // 다른 컴포넌트들도 새로고침
      if (onDataChange) {
        onDataChange();
      }
    } catch (error) {
      console.error('질문 수정 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '질문 수정에 실패했습니다.';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuestion = async (questionId: number) => {
    if (!confirm('정말 이 질문을 삭제하시겠습니까?')) return;

    try {
      // 실제 삭제 API 호출
      await deleteQuestion(questionId);

      // 로컬 상태에서 제거
      setQuestions(prev => prev.filter(q => q.id !== questionId));
      alert('질문이 삭제되었습니다.');

      // 다른 컴포넌트들도 새로고침
      if (onDataChange) {
        onDataChange();
      }
    } catch (error) {
      console.error('삭제 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '삭제에 실패했습니다.';
      alert(errorMessage);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedQuestions.length === 0) return;
    if (!confirm(`선택된 ${selectedQuestions.length}개의 질문을 삭제하시겠습니까?`)) return;

    try {
      // 벌크 삭제 API 호출
      await bulkDeleteQuestions(selectedQuestions);

      // 로컬 상태에서 제거
      setQuestions(prev => prev.filter(q => !selectedQuestions.includes(q.id)));
      setSelectedQuestions([]);
      alert(`${selectedQuestions.length}개의 질문이 삭제되었습니다.`);

      // 다른 컴포넌트들도 새로고침
      if (onDataChange) {
        onDataChange();
      }
    } catch (error) {
      console.error('일괄 삭제 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '일괄 삭제에 실패했습니다.';
      alert(errorMessage);
    }
  };

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      // 실제 벌크 업로드 API 호출
      const response = await bulkUploadQuestions(file);

      // 백엔드 응답 형식에 맞춰 수정
      const stats = response as { count?: number; inserted_count?: number };
      alert(`${file.name} 파일이 성공적으로 업로드되었습니다.\n` +
            `업로드된 질문 수: ${stats.count || stats.inserted_count || 0}개`);

      // 질문 목록 새로고침
      await loadQuestions();

      // 다른 컴포넌트들도 새로고침
      if (onDataChange) {
        onDataChange();
      }
    } catch (error) {
      console.error('파일 업로드 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '파일 업로드에 실패했습니다.';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // 검색 실행 핸들러
  const handleSearch = () => {
    loadQuestions();
  };

  // 필터 초기화
  const handleResetFilters = () => {
    setSearchQuery('');
    setFilters({
      year: undefined,
      company: '',
      job: ''
    });
  };

  // 검색/필터가 적용되어 있는지 확인
  const hasActiveFilters = searchQuery || filters.year || filters.company || filters.job;

  if (user?.role !== 'admin') {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">접근 권한이 없습니다</h3>
        <p className="text-gray-500">관리자만 접근할 수 있는 페이지입니다.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">관리자 패널</h1>
          <p className="text-gray-600 mt-1">면접 질문과 사용자를 관리합니다</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'questions', label: '질문 관리', icon: FileText },
            { id: 'users', label: '사용자 관리', icon: Users },
            { id: 'bulk', label: '벌크 업로드', icon: Upload }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as 'questions' | 'users' | 'bulk')}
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

      {/* Content */}
      {activeTab === 'questions' && (
        <div className="space-y-6">
          {/* 검색 및 필터 */}
          <div className="bg-white rounded-lg border p-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  키워드 검색
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="질문 내용 검색..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  연도
                </label>
                <input
                  type="number"
                  placeholder="예: 2024"
                  value={filters.year || ''}
                  onChange={(e) => setFilters(prev => ({ ...prev, year: e.target.value ? parseInt(e.target.value) : undefined }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="2020"
                  max="2030"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  회사명
                </label>
                <input
                  type="text"
                  placeholder="회사명 입력 (부분 검색)"
                  value={filters.company}
                  onChange={(e) => setFilters(prev => ({ ...prev, company: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  직무명
                </label>
                <input
                  type="text"
                  placeholder="직무명 입력 (부분 검색)"
                  value={filters.job}
                  onChange={(e) => setFilters(prev => ({ ...prev, job: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-end space-x-2">
                <button
                  onClick={handleSearch}
                  className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Search className="w-4 h-4" />
                  <span>검색</span>
                </button>
                {hasActiveFilters && (
                  <button
                    onClick={handleResetFilters}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    초기화
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                총 {questions.length}개의 질문
              </div>
              
              {selectedQuestions.length > 0 && (
                <button
                  onClick={handleBulkDelete}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>선택 삭제 ({selectedQuestions.length})</span>
                </button>
              )}
            </div>

            <button
              onClick={() => setShowNewQuestionModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" />
              <span>새 질문 추가</span>
            </button>
          </div>

          {/* Questions Table */}
          <div className="bg-white rounded-lg border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <input
                        type="checkbox"
                        checked={selectedQuestions.length === questions.length && questions.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedQuestions(questions.map(q => q.id));
                          } else {
                            setSelectedQuestions([]);
                          }
                        }}
                        className="rounded"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      질문
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      회사
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      직무
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      생성일
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      작업
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {questions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                        {loading ? '로딩 중...' : '검색 결과가 없습니다.'}
                      </td>
                    </tr>
                  ) : (
                    questions.map((question) => (
                      <tr key={question.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={selectedQuestions.includes(question.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedQuestions(prev => [...prev, question.id]);
                              } else {
                                setSelectedQuestions(prev => prev.filter(id => id !== question.id));
                              }
                            }}
                            className="rounded"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 max-w-xs truncate">
                            {question.question_text}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {question.company_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {question.job_title}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(question.created_at).toLocaleDateString('ko-KR')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => setEditingQuestion(question)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteQuestion(question.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* 검색 및 필터 */}
          <div className="bg-white rounded-lg border p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  사용자 검색
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="이메일 또는 이름 검색..."
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  역할 필터
                </label>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as 'all' | 'user' | 'admin')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">전체</option>
                  <option value="user">일반 사용자</option>
                  <option value="admin">관리자</option>
                </select>
              </div>
            </div>
          </div>

          {/* 사용자 목록 */}
          <div className="bg-white rounded-lg border overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">사용자 목록</h3>
                <div className="text-sm text-gray-600">
                  총 {users.filter(u => {
                    const matchesSearch = userSearchQuery === '' ||
                      u.email.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                      u.name.toLowerCase().includes(userSearchQuery.toLowerCase());
                    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
                    return matchesSearch && matchesRole;
                  }).length}명
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      이메일
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      이름
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      역할
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      가입일
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      작업
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                        로딩 중...
                      </td>
                    </tr>
                  ) : users.filter(u => {
                    const matchesSearch = userSearchQuery === '' ||
                      u.email.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                      u.name.toLowerCase().includes(userSearchQuery.toLowerCase());
                    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
                    return matchesSearch && matchesRole;
                  }).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                        검색 결과가 없습니다.
                      </td>
                    </tr>
                  ) : (
                    users.filter(u => {
                      const matchesSearch = userSearchQuery === '' ||
                        u.email.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
                        u.name.toLowerCase().includes(userSearchQuery.toLowerCase());
                      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
                      return matchesSearch && matchesRole;
                    }).map((userItem) => (
                      <tr key={userItem.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {userItem.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {userItem.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            userItem.role === 'admin'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {userItem.role === 'admin' ? '관리자' : '일반 사용자'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(userItem.created_at).toLocaleDateString('ko-KR')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          {userItem.role === 'user' ? (
                            <button
                              onClick={() => handleApproveUser(userItem.id)}
                              className="flex items-center space-x-1 text-blue-600 hover:text-blue-900"
                            >
                              <UserCheck className="w-4 h-4" />
                              <span>관리자 승인</span>
                            </button>
                          ) : (
                            <span className="text-gray-400">승인 완료</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'bulk' && (
        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">벌크 업로드</h3>
          
          <div className="space-y-6">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              <div className="text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <div className="mt-4">
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <span className="mt-2 block text-sm font-medium text-gray-900">
                      CSV 또는 Excel 파일을 업로드하세요
                    </span>
                    <input
                      id="file-upload"
                      name="file-upload"
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      onChange={handleBulkUpload}
                      className="sr-only"
                    />
                    <span className="mt-2 block text-sm text-gray-500">
                      또는 파일을 드래그해서 놓으세요
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-2">파일 형식 안내</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <p>• 첫 번째 행은 헤더여야 합니다</p>
                <p>• 필수 컬럼: year, company_name, job_title, question_text</p>
                <p>• 선택 컬럼: difficulty (easy/medium/hard)</p>
                <p>• 최대 1,000개 질문까지 한 번에 업로드 가능</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Question Modal */}
      {editingQuestion && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">질문 수정</h3>
            
            <form onSubmit={handleUpdateQuestion} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  연도
                </label>
                <input
                  type="number"
                  value={editingQuestion.year}
                  onChange={(e) => setEditingQuestion(prev => prev ? { ...prev, year: parseInt(e.target.value) } : null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="2020"
                  max="2030"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  회사명
                </label>
                <select
                  value={editingQuestion.company_name}
                  onChange={(e) => setEditingQuestion(prev => prev ? { ...prev, company_name: e.target.value } : null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {companies.map(c => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  직무명
                </label>
                <select
                  value={editingQuestion.job_title}
                  onChange={(e) => setEditingQuestion(prev => prev ? { ...prev, job_title: e.target.value } : null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {jobs.map(j => (
                    <option key={j.id} value={getJobNameInKorean(j.name)}>{getJobNameInKorean(j.name)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  질문 내용
                </label>
                <textarea
                  value={editingQuestion.question_text}
                  onChange={(e) => setEditingQuestion(prev => prev ? { ...prev, question_text: e.target.value } : null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={4}
                  required
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingQuestion(null)}
                  className="flex-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? '수정 중...' : '질문 수정'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Question Modal */}
      {showNewQuestionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">새 질문 추가</h3>
            
            <form onSubmit={handleCreateQuestion} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  연도
                </label>
                <input
                  type="number"
                  value={newQuestion.year}
                  onChange={(e) => setNewQuestion(prev => ({ ...prev, year: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="2020"
                  max="2030"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  직무명
                </label>
                <select
                  value={newQuestion.job_id}
                  onChange={(e) => setNewQuestion(prev => ({ ...prev, job_id: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value={0}>직무 선택</option>
                  {jobs.map(j => (
                    <option key={j.id} value={j.id}>{getJobNameInKorean(j.name)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  회사명
                </label>
                <select
                  value={newQuestion.company_id}
                  onChange={(e) => setNewQuestion(prev => ({ ...prev, company_id: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value={0}>회사 선택</option>
                  {companies.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  질문 내용
                </label>
                <textarea
                  value={newQuestion.question_text}
                  onChange={(e) => setNewQuestion(prev => ({ ...prev, question_text: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={4}
                  required
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowNewQuestionModal(false)}
                  className="flex-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? '생성 중...' : '질문 생성'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}