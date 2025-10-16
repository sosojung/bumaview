import React, { useState, useEffect, useCallback } from 'react';
import { Plus, MessageSquare, Heart, Eye, Calendar, User, Pin, TrendingUp, Search, Check, X } from 'lucide-react';
import { getPosts, createPost, moderatePost } from '../api/community';

interface User {
  id: string;
  name: string;
  role: 'user' | 'admin';
}

interface Post {
  id: number;
  title: string;
  content: string;
  author: string;
  author_id: string;
  created_at: string;
  views: number;
  likes: number;
  comments: number;
  is_pinned: boolean;
  is_approved: boolean;
  tags: string[];
}

interface CommunityBoardProps {
  user: User | null;
}

export function CommunityBoard({ user }: CommunityBoardProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'latest' | 'popular' | 'views'>('latest');
  const [currentPage, setCurrentPage] = useState(1);
  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    tags: [] as string[]
  });

  const loadPosts = useCallback(async () => {
    setLoading(true);

    try {
      // 실제 API 호출
      const response = await getPosts({
        page: currentPage,
        limit: 10
      });

      console.log('게시물 로드 성공:', response);
      setPosts(response.posts || []);
    } catch (error) {
      console.error('게시물 로드 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '게시물을 불러오는데 실패했습니다.';
      console.error('에러 상세:', errorMessage);
      // alert을 제거하고 콘솔에만 로그
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    loadPosts();
  }, [sortBy, currentPage, loadPosts]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      // 실제 게시물 생성 API 호출
      console.log('게시물 작성 시도:', { title: newPost.title, content: newPost.content, tags: newPost.tags });
      
      await createPost({
        title: newPost.title,
        content: newPost.content,
        tags: newPost.tags
      });

      console.log('게시물 작성 성공, 목록 새로고침 중...');
      
      // 게시물 목록 새로고침
      await loadPosts();

      setNewPost({ title: '', content: '', tags: [] });
      setShowNewPostModal(false);
      alert('게시물이 작성되었습니다!');
    } catch (error) {
      console.error('게시물 작성 실패:', error);
      const errorMessage = error instanceof Error ? error.message : '게시물 작성에 실패했습니다.';
      console.error('에러 상세:', errorMessage);
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (postId: number) => {
    if (!user) return;

    setPosts(prev => prev.map(post =>
      post.id === postId
        ? { ...post, likes: post.likes + 1 }
        : post
    ));
  };

  const handleModerate = async (postId: number, approved: boolean) => {
    if (!user || user.role !== 'admin') return;

    try {
      await moderatePost(postId, approved);

      // 게시물 목록 새로고침
      await loadPosts();

      alert(approved ? '게시물이 승인되었습니다.' : '게시물이 거부되었습니다.');
    } catch (error) {
      console.error('모더레이션 실패:', error);
      alert('모더레이션 처리에 실패했습니다.');
    }
  };

  const filteredPosts = posts.filter(post => {
    // 가시성 규칙:
    // 1. 관리자는 모든 게시물을 볼 수 있음
    // 2. 작성자 본인은 자기가 쓴 글을 볼 수 있음 (승인 대기 중이어도)
    // 3. 일반 사용자는 승인된 게시물만 볼 수 있음
    const isVisible =
      user?.role === 'admin' ||
      post.is_approved ||
      (user && post.author_id === user.id);

    // 검색 필터
    const matchesSearch =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    return isVisible && matchesSearch;
  });

  const sortedPosts = [...filteredPosts].sort((a, b) => {
    // Always show pinned posts first
    if (a.is_pinned && !b.is_pinned) return -1;
    if (!a.is_pinned && b.is_pinned) return 1;
    
    switch (sortBy) {
      case 'latest':
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      case 'popular':
        return b.likes - a.likes;
      case 'views':
        return b.views - a.views;
      default:
        return 0;
    }
  });

  if (loading && posts.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-48 animate-pulse"></div>
        <div className="space-y-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="bg-white rounded-lg border p-6 animate-pulse">
              <div className="flex justify-between items-start mb-4">
                <div className="space-y-2 flex-1">
                  <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
              <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">커뮤니티 게시판</h1>
          <p className="text-gray-600 mt-1">
            면접 경험과 노하우를 공유해보세요
          </p>
        </div>
        
        {user && (
          <button
            onClick={() => setShowNewPostModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            <span>글 작성</span>
          </button>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="게시물 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'latest' | 'popular' | 'views')}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="latest">최신순</option>
          <option value="popular">인기순</option>
          <option value="views">조회순</option>
        </select>
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        {sortedPosts.map((post) => (
          <div
            key={post.id}
            className={`bg-white rounded-lg border p-6 hover:shadow-md transition-shadow cursor-pointer ${
              post.is_pinned ? 'border-blue-200 bg-blue-50/30' : ''
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  {post.is_pinned && (
                    <Pin className="w-4 h-4 text-blue-600" />
                  )}
                  <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600">
                    {post.title}
                  </h3>
                  {!post.is_approved && (
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                      승인 대기
                    </span>
                  )}
                </div>
                
                <p className="text-gray-600 mb-3 line-clamp-2">
                  {post.content}
                </p>

                <div className="flex flex-wrap gap-2 mb-3">
                  {post.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <User className="w-4 h-4" />
                    <span>{post.author}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(post.created_at).toLocaleDateString('ko-KR')}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span>{post.views}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MessageSquare className="w-4 h-4" />
                    <span>{post.comments}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex items-center space-x-4">
                {user && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLike(post.id);
                    }}
                    className="flex items-center space-x-1 px-3 py-1 text-gray-600 hover:text-red-600 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Heart className="w-4 h-4" />
                    <span>{post.likes}</span>
                  </button>
                )}
              </div>

              <div className="flex items-center space-x-2">
                {/* 관리자 전용 승인/거부 버튼 */}
                {user?.role === 'admin' && !post.is_approved && (
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleModerate(post.id, true);
                      }}
                      className="flex items-center space-x-1 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      <Check className="w-4 h-4" />
                      <span>승인</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleModerate(post.id, false);
                      }}
                      className="flex items-center space-x-1 px-3 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                    >
                      <X className="w-4 h-4" />
                      <span>거부</span>
                    </button>
                  </div>
                )}

                {/* 인기 게시물 표시 */}
                {post.is_approved && (
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <TrendingUp className="w-4 h-4" />
                    <span>인기 게시물</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {sortedPosts.length === 0 && (
        <div className="text-center py-12">
          <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            게시물이 없습니다
          </h3>
          <p className="text-gray-500">
            첫 번째 게시물을 작성해보세요!
          </p>
        </div>
      )}

      {/* New Post Modal */}
      {showNewPostModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">새 게시물 작성</h3>
            
            <form onSubmit={handleCreatePost} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  제목
                </label>
                <input
                  type="text"
                  value={newPost.title}
                  onChange={(e) => setNewPost(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="게시물 제목을 입력하세요"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  내용
                </label>
                <textarea
                  value={newPost.content}
                  onChange={(e) => setNewPost(prev => ({ ...prev, content: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={8}
                  placeholder="게시물 내용을 입력하세요"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  태그 (선택사항)
                </label>
                <input
                  type="text"
                  placeholder="태그를 쉼표로 구분하여 입력하세요 (예: 네이버, 백엔드, 면접후기)"
                  onChange={(e) => {
                    const tags = e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag);
                    setNewPost(prev => ({ ...prev, tags }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-sm text-yellow-800">
                  {user?.role === 'admin' 
                    ? '관리자 권한으로 즉시 게시됩니다.'
                    : '게시물은 관리자 승인 후 게시됩니다.'
                  }
                </p>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowNewPostModal(false)}
                  className="flex-1 px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? '작성 중...' : '게시물 작성'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}