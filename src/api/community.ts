/**
 * 커뮤니티 관련 API 함수들
 */

import { api, buildQueryString } from './client';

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

interface BackendPost {
  id: number;
  content: string;
  author: string;
  author_id: string;
  created_at: string;
  moderated: boolean;
  moderation_status: 'pending' | 'approved' | 'rejected';
  rejection_reason?: string;
}

/**
 * 커뮤니티 게시물 목록 조회
 * GET /community/posts?page=int&limit=int
 */
export async function getPosts(params: {
  page?: number;
  limit?: number;
}): Promise<{ posts: Post[]; total: number }> {
  const queryString = buildQueryString(params);
  const response = await api.get(`/community/posts${queryString}`);

  // 백엔드 응답을 프론트엔드 형식으로 변환
  return {
    posts: response.posts.map((post: BackendPost) => {
      // content에서 제목과 본문 분리 (# 제목\n\n본문 형식)
      const lines = post.content.split('\n');
      const titleLine = lines.find(line => line.startsWith('# '));
      const title = titleLine ? titleLine.replace('# ', '') : '제목 없음';
      const content = lines.filter(line => !line.startsWith('# ')).join('\n').trim();

      return {
        id: post.id,
        title: title,
        content: content,
        author: post.author,
        author_id: post.author_id,
        created_at: post.created_at,
        views: 0, // 백엔드에서 제공하지 않음
        likes: 0, // 백엔드에서 제공하지 않음
        comments: 0, // 백엔드에서 제공하지 않음
        is_pinned: false, // 백엔드에서 제공하지 않음
        is_approved: post.moderated,
        tags: [] // 백엔드에서 제공하지 않음
      };
    }),
    total: response.total
  };
}

/**
 * 커뮤니티 게시물 작성
 * POST /community/posts
 */
export async function createPost(data: {
  title: string;
  content: string;
  tags?: string[];
}): Promise<{ post_id: number }> {
  return await api.post('/community/posts', data);
}

/**
 * 게시물 모더레이션 (Admin only)
 * PUT /community/posts/:id/moderate
 */
export async function moderatePost(
  postId: number,
  approved: boolean
): Promise<{ success: boolean }> {
  return await api.put(`/community/posts/${postId}/moderate`, {
    approved,
  });
}
