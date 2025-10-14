/**
 * 커뮤니티 관련 API 함수들
 */

import { api, buildQueryString } from './client';

interface Post {
  id: number;
  title: string;
  content: string;
  author: string;
  created_at: string;
  views: number;
  likes: number;
  comments: number;
  is_pinned: boolean;
  is_approved: boolean;
  tags: string[];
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
  return await api.get(`/community/posts${queryString}`);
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
