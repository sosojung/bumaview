/**
 * 사용자 관련 API 함수들
 */

import { api, buildQueryString } from './client';

interface Company {
  id: number;
  name: string;
  logo: string;
  question_count: number;
  job_count: number;
}

interface DashboardStats {
  liked_questions: number;
  folders_count: number;
  feedback_given: number;
  study_streak: number;
}

/**
 * 회사 목록 조회
 * GET /companies?sort=questions_count
 */
export async function getCompanies(params?: {
  sort?: 'questions_count' | 'name';
}): Promise<{ companies: Company[] }> {
  const queryString = buildQueryString(params || {});
  return await api.get(`/companies${queryString}`);
}

/**
 * 좋아요 추가
 * POST /likes
 */
export async function likeQuestion(questionId: number): Promise<{ success: boolean }> {
  return await api.post('/likes', {
    question_id: questionId,
  });
}

/**
 * 인기 랭킹 조회
 * GET /likes/ranking?limit=int
 */
export async function getLikesRanking(limit: number = 10): Promise<{ top_questions: any[] }> {
  const queryString = buildQueryString({ limit });
  return await api.get(`/likes/ranking${queryString}`);
}

/**
 * 폴더 생성
 * POST /folders
 */
export async function createFolder(
  name: string,
  isShared: boolean
): Promise<{ folder_id: number }> {
  return await api.post('/folders', {
    name,
    is_shared: isShared,
  });
}

/**
 * 폴더에 질문 추가
 * POST /folders/:id/add
 */
export async function addQuestionToFolder(
  folderId: number,
  questionId: number
): Promise<{ success: boolean }> {
  return await api.post(`/folders/${folderId}/add`, {
    question_id: questionId,
  });
}

/**
 * 폴더 목록 조회
 * GET /folders
 */
export async function getFolders(): Promise<{ folders: any[] }> {
  return await api.get('/folders');
}

/**
 * 피드백 제출
 * POST /feedback
 */
export async function submitFeedback(
  questionId: number,
  rating: number,
  comment: string
): Promise<{ feedback_id: number }> {
  return await api.post('/feedback', {
    question_id: questionId,
    rating,
    comment,
  });
}

/**
 * 대시보드 통계 조회
 * GET /stats/dashboard
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  return await api.get('/stats/dashboard');
}
