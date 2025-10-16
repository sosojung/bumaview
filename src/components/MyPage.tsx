import { useState, useEffect } from 'react';
import { Folder, Plus, Eye, EyeOff, ChevronRight, X, Heart, MessageSquare, FileText, Calendar } from 'lucide-react';
import { getFolders, getFolderDetail, createFolder, getMyLikedQuestions, getMyPosts, getMyComments } from '../api/user';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
}

interface MyPageProps {
  user: User;
  onQuestionSelect: (questionId: number) => void;
}

interface FolderItem {
  folder_id: number;
  name: string;
  description: string | null;
  is_public: boolean;
  question_count: number;
  created_at: string;
}

interface FolderDetailData {
  folder_id: number;
  name: string;
  description: string | null;
  is_public: boolean;
  created_at: string;
  questions: Array<{
    question_id: number;
    content: string;
    company_name: string;
    job_name: string;
    year: number;
  }>;
}

interface LikedQuestion {
  id: number;
  content: string;
  year: number;
  company: string | null;
  job: string | null;
  created_at: string;
  likes_count: number;
  is_liked: boolean;
}

interface MyPost {
  id: number;
  content: string;
  author: string;
  author_id: string;
  created_at: string;
  moderated: boolean;
  moderation_status: 'pending' | 'approved' | 'rejected';
  rejection_reason?: string;
}

interface MyComment {
  id: number;
  comment: string;
  created_at: string;
  question_id: number | null;
  post_id: number | null;
  question_content: string | null;
  post_content: string | null;
}

type TabType = 'folders' | 'liked' | 'posts' | 'comments';

export function MyPage({ onQuestionSelect }: MyPageProps) {
  const [activeTab, setActiveTab] = useState<TabType>('folders');
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<FolderDetailData | null>(null);
  const [likedQuestions, setLikedQuestions] = useState<LikedQuestion[]>([]);
  const [myPosts, setMyPosts] = useState<MyPost[]>([]);
  const [myComments, setMyComments] = useState<MyComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderIsPublic, setNewFolderIsPublic] = useState(false);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      switch (activeTab) {
        case 'folders':
          await loadFolders();
          break;
        case 'liked':
          await loadLikedQuestions();
          break;
        case 'posts':
          await loadMyPosts();
          break;
        case 'comments':
          await loadMyComments();
          break;
      }
    } catch (error) {
      console.error('데이터 로드 실패:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadFolders = async () => {
    const response = await getFolders();
    setFolders(response.folders);
  };

  const loadFolderDetail = async (folderId: number) => {
    try {
      const response = await getFolderDetail(folderId);
      setSelectedFolder(response);
    } catch (error) {
      console.error('폴더 상세 조회 실패:', error);
    }
  };

  const loadLikedQuestions = async () => {
    const questions = await getMyLikedQuestions();
    setLikedQuestions(questions);
  };

  const loadMyPosts = async () => {
    const posts = await getMyPosts();
    setMyPosts(posts);
  };

  const loadMyComments = async () => {
    const comments = await getMyComments();
    setMyComments(comments);
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;

    try {
      await createFolder(newFolderName, newFolderIsPublic);
      await loadFolders();
      setShowCreateModal(false);
      setNewFolderName('');
      setNewFolderIsPublic(false);
    } catch (error) {
      console.error('폴더 생성 실패:', error);
      alert('폴더 생성에 실패했습니다.');
    }
  };

  if (loading && !selectedFolder) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // 폴더 상세 보기
  if (selectedFolder) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSelectedFolder(null)}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ChevronRight className="w-5 h-5 rotate-180" />
            <span>뒤로 가기</span>
          </button>
        </div>

        {/* Folder Info */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{selectedFolder.name}</h2>
              {selectedFolder.description && (
                <p className="text-gray-600 mt-2">{selectedFolder.description}</p>
              )}
            </div>
            <div className="flex items-center space-x-2">
              {selectedFolder.is_public ? (
                <span className="flex items-center px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm">
                  <Eye className="w-4 h-4 mr-1" />
                  공개
                </span>
              ) : (
                <span className="flex items-center px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
                  <EyeOff className="w-4 h-4 mr-1" />
                  비공개
                </span>
              )}
            </div>
          </div>
          <p className="text-sm text-gray-500">
            질문 {selectedFolder.questions.length}개 · 생성일: {new Date(selectedFolder.created_at).toLocaleDateString('ko-KR')}
          </p>
        </div>

        {/* Questions List */}
        <div className="space-y-4">
          {selectedFolder.questions.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
              <Folder className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                저장된 질문이 없습니다
              </h3>
              <p className="text-gray-500">
                관심있는 질문을 폴더에 저장해보세요!
              </p>
            </div>
          ) : (
            selectedFolder.questions.map((question) => (
              <div
                key={question.question_id}
                onClick={() => onQuestionSelect(question.question_id)}
                className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-sm font-medium">
                        {question.company_name}
                      </span>
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm">
                        {question.job_name}
                      </span>
                      <span className="text-sm text-gray-500">{question.year}년</span>
                    </div>
                    <p className="text-gray-900 line-clamp-2">{question.content}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">마이페이지</h1>
          <p className="text-gray-600 mt-1">
            나의 활동 내역을 확인하세요
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-8">
          <button
            onClick={() => setActiveTab('folders')}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'folders'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Folder className="w-4 h-4" />
              <span>내 폴더</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('liked')}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'liked'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Heart className="w-4 h-4" />
              <span>좋아요한 질문</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('posts')}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'posts'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4" />
              <span>작성한 글</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('comments')}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'comments'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-2">
              <MessageSquare className="w-4 h-4" />
              <span>작성한 댓글</span>
            </div>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {/* Folders Tab */}
        {activeTab === 'folders' && (
          <>
            <div className="flex justify-end">
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Plus className="w-4 h-4" />
                <span>새 폴더</span>
              </button>
            </div>

            {folders.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <Folder className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  폴더가 없습니다
                </h3>
                <p className="text-gray-500 mb-4">
                  새 폴더를 만들어 질문을 정리해보세요!
                </p>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  첫 폴더 만들기
                </button>
              </div>
            ) : (
              <div className="grid gap-4">
                {folders.map((folder) => (
                  <div
                    key={folder.folder_id}
                    onClick={() => loadFolderDetail(folder.folder_id)}
                    className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <Folder className="w-5 h-5 text-blue-600" />
                          <h3 className="text-lg font-semibold text-gray-900">
                            {folder.name}
                          </h3>
                          {folder.is_public ? (
                            <span className="flex items-center px-2 py-1 bg-green-50 text-green-700 rounded-full text-xs">
                              <Eye className="w-3 h-3 mr-1" />
                              공개
                            </span>
                          ) : (
                            <span className="flex items-center px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                              <EyeOff className="w-3 h-3 mr-1" />
                              비공개
                            </span>
                          )}
                        </div>
                        {folder.description && (
                          <p className="text-gray-600 text-sm mb-2">{folder.description}</p>
                        )}
                        <div className="flex items-center text-sm text-gray-500">
                          <span>질문 {folder.question_count}개</span>
                          <span className="mx-2">·</span>
                          <span>{new Date(folder.created_at).toLocaleDateString('ko-KR')}</span>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* Liked Questions Tab */}
        {activeTab === 'liked' && (
          <>
            {likedQuestions.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  좋아요한 질문이 없습니다
                </h3>
                <p className="text-gray-500">
                  관심있는 질문에 좋아요를 눌러보세요!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {likedQuestions.map((question) => (
                  <div
                    key={question.id}
                    onClick={() => onQuestionSelect(question.id)}
                    className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-sm font-medium">
                            {question.company}
                          </span>
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm">
                            {question.job}
                          </span>
                          <span className="text-sm text-gray-500">{question.year}년</span>
                        </div>
                        <p className="text-gray-900 line-clamp-2">{question.content}</p>
                      </div>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Heart className="w-4 h-4 text-red-500 fill-red-500 mr-1" />
                      <span>{question.likes_count}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* My Posts Tab */}
        {activeTab === 'posts' && (
          <>
            {myPosts.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  작성한 게시물이 없습니다
                </h3>
                <p className="text-gray-500">
                  커뮤니티에 첫 게시물을 작성해보세요!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {myPosts.map((post) => {
                  // content에서 제목과 본문 분리 (# 제목\n\n본문 형식)
                  const lines = post.content.split('\n');
                  const titleLine = lines.find((line: string) => line.startsWith('# '));
                  const title = titleLine ? titleLine.replace('# ', '') : '제목 없음';
                  const content = lines.filter((line: string) => !line.startsWith('# ')).join('\n').trim();

                  return (
                    <div
                      key={post.id}
                      className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                            {post.moderation_status === 'pending' && (
                              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                                승인 대기
                              </span>
                            )}
                            {post.moderation_status === 'approved' && (
                              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                                승인됨
                              </span>
                            )}
                            {post.moderation_status === 'rejected' && (
                              <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                                승인 거부됨
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 line-clamp-2">{content}</p>
                          {post.moderation_status === 'rejected' && post.rejection_reason && (
                            <p className="mt-2 text-sm text-red-600">
                              거부 사유: {post.rejection_reason}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center text-sm text-gray-500">
                        <Calendar className="w-4 h-4 mr-1" />
                        <span>{new Date(post.created_at).toLocaleDateString('ko-KR')}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* My Comments Tab */}
        {activeTab === 'comments' && (
          <>
            {myComments.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  작성한 댓글이 없습니다
                </h3>
                <p className="text-gray-500">
                  질문이나 게시물에 댓글을 남겨보세요!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {myComments.map((comment) => (
                  <div
                    key={comment.id}
                    className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="mb-3">
                      <p className="text-gray-900">{comment.comment}</p>
                    </div>
                    {comment.question_content && (
                      <div className="bg-gray-50 rounded p-3 mb-3">
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">질문:</span> {comment.question_content}
                        </p>
                      </div>
                    )}
                    {comment.post_content && (
                      <div className="bg-gray-50 rounded p-3 mb-3">
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">게시물:</span> {comment.post_content}
                        </p>
                      </div>
                    )}
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="w-4 h-4 mr-1" />
                      <span>{new Date(comment.created_at).toLocaleDateString('ko-KR')}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Create Folder Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">새 폴더 만들기</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  폴더 이름
                </label>
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="폴더 이름을 입력하세요"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={newFolderIsPublic}
                  onChange={(e) => setNewFolderIsPublic(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="isPublic" className="text-sm text-gray-700">
                  다른 사용자에게 공개
                </label>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  취소
                </button>
                <button
                  onClick={handleCreateFolder}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  생성
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
