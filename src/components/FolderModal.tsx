import { useState, useEffect } from 'react';
import { X, FolderPlus, Folder, Square, CheckSquare } from 'lucide-react';
import {
  createFolder,
  addQuestionToFolder,
  getFolders,
  removeQuestionFromFolder,
  getQuestionFolders
} from '../api/user';

interface FolderData {
  folder_id: number;
  name: string;
  description: string | null;
  is_public: boolean;
  question_count: number;
  created_at: string;
}

interface FolderModalProps {
  questionId: number;
  onClose: () => void;
  onSave?: () => void;
}

export function FolderModal({ questionId, onClose, onSave }: FolderModalProps) {
  const [folders, setFolders] = useState<FolderData[]>([]);
  const [selectedFolders, setSelectedFolders] = useState<number[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [isShared, setIsShared] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadFolders = async () => {
    setLoading(true);

    try {
      // 실제 API 호출
      const response = await getFolders();
      setFolders(response.folders);

      // 현재 질문이 어떤 폴더에 포함되어 있는지 확인
      const questionFoldersResponse = await getQuestionFolders(questionId);
      setSelectedFolders(questionFoldersResponse.folder_ids);
    } catch (error) {
      console.error('폴더 로드 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '폴더를 불러오는데 실패했습니다.';
      alert(errorMessage);
      setFolders([]);
      setSelectedFolders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFolders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleFolder = async (folderId: number) => {
    const isCurrentlySelected = selectedFolders.includes(folderId);

    try {
      if (!isCurrentlySelected) {
        // 폴더에 질문 추가
        await addQuestionToFolder(folderId, questionId);
        setSelectedFolders(prev => [...prev, folderId]);
      } else {
        // 폴더에서 질문 제거
        await removeQuestionFromFolder(folderId, questionId);
        setSelectedFolders(prev => prev.filter(id => id !== folderId));
      }
    } catch (error) {
      console.error('폴더 토글 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '폴더 저장에 실패했습니다.';
      alert(errorMessage);
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;

    try {
      // 실제 폴더 생성 API 호출
      const response = await createFolder(newFolderName, isShared);

      // 폴더 목록 다시 로드
      await loadFolders();

      // 생성된 폴더 자동 선택 (체크박스 체크됨)
      setSelectedFolders(prev => [...prev, response.folder_id]);

      // 생성된 폴더에 현재 질문 추가
      await addQuestionToFolder(response.folder_id, questionId);

      setNewFolderName('');
      setIsShared(false);
      setShowCreateForm(false);
      alert('폴더가 생성되고 질문이 추가되었습니다!');
    } catch (error) {
      console.error('폴더 생성 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '폴더 생성에 실패했습니다.';
      alert(errorMessage);
    }
  };

  const handleSave = () => {
    // All changes are already applied in real-time
    onSave?.();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">폴더에 저장</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Create New Folder */}
          {showCreateForm ? (
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    폴더 이름
                  </label>
                  <input
                    type="text"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="새 폴더 이름을 입력하세요"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="is_shared"
                    checked={isShared}
                    onChange={(e) => setIsShared(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="is_shared" className="ml-2 text-sm text-gray-700">
                    공개 폴더로 만들기
                  </label>
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={handleCreateFolder}
                    disabled={!newFolderName.trim()}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    생성
                  </button>
                  <button
                    onClick={() => {
                      setShowCreateForm(false);
                      setNewFolderName('');
                      setIsShared(false);
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    취소
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowCreateForm(true)}
              className="w-full mb-6 flex items-center justify-center space-x-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
            >
              <FolderPlus className="w-5 h-5 text-blue-600" />
              <span className="text-blue-600">새 폴더 만들기</span>
            </button>
          )}

          {/* Folders List */}
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {folders.length === 0 ? (
                <div className="text-center py-8">
                  <Folder className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500">폴더가 없습니다</p>
                  <p className="text-sm text-gray-400 mt-1">
                    새 폴더를 만들어보세요
                  </p>
                </div>
              ) : (
                folders.map((folder) => {
                  const isSelected = selectedFolders.includes(folder.folder_id);
                  return (
                    <div
                      key={folder.folder_id}
                      onClick={() => handleToggleFolder(folder.folder_id)}
                      className={`w-full p-4 border rounded-lg cursor-pointer transition-all ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        {/* 체크박스 */}
                        <div className="flex-shrink-0 mt-0.5">
                          {isSelected ? (
                            <CheckSquare className="w-5 h-5 text-blue-600" />
                          ) : (
                            <Square className="w-5 h-5 text-gray-400" />
                          )}
                        </div>

                        {/* 폴더 정보 */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <Folder className={`w-4 h-4 flex-shrink-0 ${isSelected ? 'text-blue-600' : 'text-gray-400'}`} />
                            <h3 className={`font-medium truncate ${isSelected ? 'text-blue-900' : 'text-gray-900'}`}>
                              {folder.name}
                            </h3>
                            {folder.is_public && (
                              <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs flex-shrink-0">
                                공개
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">
                            {folder.question_count}개의 질문
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200">
          <div className="mb-3 text-center text-sm text-gray-600">
            {selectedFolders.length > 0 ? (
              <span>
                <span className="font-semibold text-blue-600">{selectedFolders.length}개</span>의 폴더에 저장됨
              </span>
            ) : (
              <span className="text-gray-400">선택된 폴더가 없습니다</span>
            )}
          </div>
          <button
            onClick={handleSave}
            className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            완료
          </button>
        </div>
      </div>
    </div>
  );
}
