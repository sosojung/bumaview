/**
 * 질문 관련 API 함수들
 */

import { api, buildQueryString } from './client';

interface Question {
  id: number;
  year: number;
  company_name: string;
  job_title: string;
  question_text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  likes_count: number;
  is_liked?: boolean;
  created_at: string;
  ai_answer?: string;
  metadata?: {
    interview_type: string;
    category: string;
    tags: string[];
  };
}

interface QuestionsResponse {
  questions: Question[];
  total: number;
}

interface QuestionDetailResponse {
  question: Question;
  ai_answer: string;
  metadata: {
    interview_type: string;
    category: string;
    tags: string[];
  };
}

/**
 * 질문 목록 조회 (검색/필터)
 * GET /questions?keyword=str&year=int&company_id=int&job_id=int&page=int&limit=int
 */
export async function getQuestions(params: {
  keyword?: string;
  year?: number;
  company_id?: number;
  job_id?: number;
  page?: number;
  limit?: number;
}): Promise<QuestionsResponse> {
  const queryString = buildQueryString(params);
  return await api.get(`/questions${queryString}`);
}

/**
 * 질문 상세 조회
 * GET /questions/:id
 */
export async function getQuestionDetail(id: number): Promise<QuestionDetailResponse> {
  return await api.get(`/questions/${id}`);
}

/**
 * 질문 생성 (Admin only)
 * POST /questions
 */
export async function createQuestion(data: {
  year: number;
  company_id: number;
  job_id: number;
  question_text: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}): Promise<{ question_id: number; ai_answer: string }> {
  return await api.post('/questions', data);
}

/**
 * 질문 수정 (Admin only)
 * PUT /questions/:id
 */
export async function updateQuestion(
  id: number,
  data: {
    question_text?: string;
    ai_answer?: string;
    difficulty?: 'easy' | 'medium' | 'hard';
  }
): Promise<{ updated: Question }> {
  return await api.put(`/questions/${id}`, data);
}

/**
 * 질문 삭제 (Admin only)
 * DELETE /questions/:id
 */
export async function deleteQuestion(id: number): Promise<{ success: boolean }> {
  return await api.delete(`/questions/${id}`);
}

/**
 * 질문 벌크 삭제 (Admin only)
 * DELETE /questions/bulk
 */
export async function bulkDeleteQuestions(ids: number[]): Promise<{ count: number }> {
  return await api.post('/questions/bulk', { ids });
}

/**
 * 질문 벌크 업로드 (Admin only)
 * POST /questions/bulk
 */
export async function bulkUploadQuestions(
  file: File
): Promise<{ count: number; ai_generated: boolean }> {
  const formData = new FormData();
  formData.append('file', file);

  return await api.upload('/questions/bulk', formData);
}
