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
  total_questions: number;
  total_companies: number;
  total_jobs: number;
  popular_companies: Array<{ company: string; question_count: number }>;
  questions_by_year: Array<{ year: number; count: number }>;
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
export async function getLikesRanking(limit: number = 10): Promise<{
  top_questions: Array<{
    id: number;
    content: string;
    company: string | null;
    job: string | null;
    like_count: number;
    year: number;
  }>;
}> {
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
export async function getFolders(): Promise<{
  folders: Array<{
    folder_id: number;
    name: string;
    description: string | null;
    is_public: boolean;
    question_count: number;
    created_at: string;
  }>;
}> {
  return await api.get('/folders');
}

/**
 * 폴더 상세 조회
 * GET /folders/:id
 */
export async function getFolderDetail(folderId: number): Promise<{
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
}> {
  const response = await api.get(`/folders/${folderId}`);

  // 백엔드 응답을 프론트엔드 형식으로 변환
  return {
    folder_id: response.folder.folder_id,
    name: response.folder.name,
    description: response.folder.description,
    is_public: response.folder.is_public,
    created_at: response.folder.created_at,
    questions: response.questions.map((q: {
      id: number;
      content: string;
      company: string | null;
      job: string | null;
      year: number;
    }) => ({
      question_id: q.id, // 백엔드는 id, 프론트엔드는 question_id
      content: q.content,
      company_name: q.company || '', // 백엔드는 company, 프론트엔드는 company_name
      job_name: q.job || '', // 백엔드는 job, 프론트엔드는 job_name
      year: q.year
    }))
  };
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

/**
 * 직무 목록 조회
 * GET /jobs
 */
export async function getJobs(): Promise<{ jobs: Array<{ id: number; name: string }> }> {
  return await api.get('/jobs');
}

/**
 * 폴더에서 질문 제거
 * DELETE /folders/:folder_id/questions/:question_id
 */
export async function removeQuestionFromFolder(
  folderId: number,
  questionId: number
): Promise<{ message: string }> {
  return await api.delete(`/folders/${folderId}/questions/${questionId}`);
}

/**
 * 특정 질문이 포함된 폴더 ID 목록 조회
 * GET /questions/:question_id/folders
 */
export async function getQuestionFolders(questionId: number): Promise<{ folder_ids: number[] }> {
  return await api.get(`/questions/${questionId}/folders`);
}

/**
 * 내가 좋아요한 질문 목록 조회
 * GET /users/me/liked-questions
 */
export async function getMyLikedQuestions() {
  const response = await api.get('/users/me/liked-questions');
  return response.questions || [];
}

/**
 * 내가 작성한 커뮤니티 게시물 목록 조회
 * GET /users/me/posts
 */
export async function getMyPosts() {
  const response = await api.get('/users/me/posts');
  return response.posts || [];
}

/**
 * 내가 작성한 댓글 목록 조회
 * GET /users/me/comments
 */
export async function getMyComments() {
  const response = await api.get('/users/me/comments');
  return response.comments || [];
}

/**
 * 특정 질문의 피드백 목록 조회
 * GET /questions/:question_id/feedbacks
 */
export async function getQuestionFeedbacks(questionId: number): Promise<{
  feedbacks: Array<{
    id: number;
    rating: number;
    comment: string;
    author: string;
    author_id: string;
    created_at: string;
  }>;
}> {
  return await api.get(`/questions/${questionId}/feedbacks`);
}
