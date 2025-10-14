import React, { useState, useEffect, useCallback } from 'react';
import { Upload, Plus, Search, Edit, Trash2, Users, FileText, TrendingUp } from 'lucide-react';
import { getQuestions, deleteQuestion, bulkUploadQuestions } from '../api/questions';

interface User {
  id: string;
  role: 'user' | 'admin';
}

interface Question {
  id: number;
  year: number;
  company_name: string;
  job_title: string;
  question_text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  created_at: string;
  ai_answer?: string;
  likes_count?: number;
  is_liked?: boolean;
}

interface AdminPanelProps {
  user: User | null;
}

export function AdminPanel({ user }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'questions' | 'users' | 'bulk'>('overview');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newQuestion, setNewQuestion] = useState({
    year: new Date().getFullYear(),
    company_name: '',
    job_title: '',
    question_text: '',
    difficulty: 'medium' as 'easy' | 'medium' | 'hard'
  });
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [selectedQuestions, setSelectedQuestions] = useState<number[]>([]);
  const [showNewQuestionModal, setShowNewQuestionModal] = useState(false);

  const loadQuestions = useCallback(async () => {
    setLoading(true);

    try {
      // 실제 API 호출
      const response = await getQuestions({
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
  }, []);

  useEffect(() => {
    if (activeTab === 'questions') {
      loadQuestions();
    }
  }, [activeTab, loadQuestions]);

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // TODO: UI와 API 스펙 불일치
      // - API는 company_id, job_id (숫자)를 요구
      // - UI는 company_name, job_title (문자열)을 입력받음
      // 임시 해결: 회사명/직무명을 직접 입력하는 대신 드롭다운으로 선택하도록 UI 수정 필요
      alert('죄송합니다. 현재 질문 생성 기능은 API와 UI 스펙 불일치로 인해 사용할 수 없습니다.\n\n' +
            '문제: API는 company_id와 job_id(숫자)를 요구하지만, UI는 회사명과 직무명(문자열)을 입력받습니다.\n' +
            '해결책: 회사와 직무를 드롭다운에서 선택하도록 UI를 수정해야 합니다.');

      setShowNewQuestionModal(false);
    } catch (error) {
      console.error('질문 생성 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '질문 생성에 실패했습니다.';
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
      // 각 질문을 순차적으로 삭제
      for (const questionId of selectedQuestions) {
        await deleteQuestion(questionId);
      }

      // 로컬 상태에서 제거
      setQuestions(prev => prev.filter(q => !selectedQuestions.includes(q.id)));
      setSelectedQuestions([]);
      alert(`${selectedQuestions.length}개의 질문이 삭제되었습니다.`);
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

      alert(`${file.name} 파일이 성공적으로 업로드되었습니다.\n` +
            `업로드된 질문: ${response.count}개\n` +
            `AI 답변 생성: ${response.ai_generated ? '완료' : '진행 중'}`);

      // 질문 목록 새로고침
      await loadQuestions();
    } catch (error) {
      console.error('파일 업로드 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '파일 업로드에 실패했습니다.';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const filteredQuestions = questions.filter(q =>
    q.question_text.toLowerCase().includes(searchQuery.toLowerCase()) ||
    q.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    q.job_title.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
            { id: 'overview', label: '개요', icon: TrendingUp },
            { id: 'questions', label: '질문 관리', icon: FileText },
            { id: 'users', label: '사용자 관리', icon: Users },
            { id: 'bulk', label: '벌크 업로드', icon: Upload }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as 'overview' | 'questions' | 'users' | 'bulk')}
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
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FileText className="w-8 h-8 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">총 질문 수</dt>
                  <dd className="text-2xl font-bold text-gray-900">1,247</dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="w-8 h-8 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">등록 사용자</dt>
                  <dd className="text-2xl font-bold text-gray-900">523</dd>
                </dl>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="w-8 h-8 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">이번 달 조회</dt>
                  <dd className="text-2xl font-bold text-gray-900">12,450</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'questions' && (
        <div className="space-y-6">
          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="질문 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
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
                        checked={selectedQuestions.length === filteredQuestions.length && filteredQuestions.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedQuestions(filteredQuestions.map(q => q.id));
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
                      난이도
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
                  {filteredQuestions.map((question) => (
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
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          question.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                          question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {question.difficulty === 'easy' ? '쉬움' : 
                           question.difficulty === 'medium' ? '보통' : '어려움'}
                        </span>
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
                  ))}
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

      {/* New Question Modal */}
      {showNewQuestionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">새 질문 추가</h3>
            
            <form onSubmit={handleCreateQuestion} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    회사명
                  </label>
                  <input
                    type="text"
                    value={newQuestion.company_name}
                    onChange={(e) => setNewQuestion(prev => ({ ...prev, company_name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    직무
                  </label>
                  <input
                    type="text"
                    value={newQuestion.job_title}
                    onChange={(e) => setNewQuestion(prev => ({ ...prev, job_title: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    난이도
                  </label>
                  <select
                    value={newQuestion.difficulty}
                    onChange={(e) => setNewQuestion(prev => ({ ...prev, difficulty: e.target.value as 'easy' | 'medium' | 'hard' }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="easy">쉬움</option>
                    <option value="medium">보통</option>
                    <option value="hard">어려움</option>
                  </select>
                </div>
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