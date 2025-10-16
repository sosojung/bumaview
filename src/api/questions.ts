/**
 * 질문 관련 API 함수들
 */

import { api, buildQueryString } from './client';
import { getJobNameInKorean } from '../utils/jobMapping';

interface Question {
  id: number;
  year: number;
  company_name: string;
  job_title: string;
  question_text: string;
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

interface BackendQuestion {
  id: number;
  year: number;
  company?: string;
  job?: string;
  content?: string;
  answer?: string;
  created_at: string;
  likes_count?: number;
  is_liked?: boolean;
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
  const response = await api.get(`/questions${queryString}`);

  // 백엔드 응답을 프론트엔드 형식으로 변환
  return {
    questions: response.questions.map((q: BackendQuestion) => ({
      id: q.id,
      year: q.year,
      company_name: q.company || '',
      job_title: getJobNameInKorean(q.job),
      question_text: q.content || '',
      likes_count: q.likes_count || 0,
      is_liked: q.is_liked || false,
      created_at: q.created_at,
      ai_answer: q.answer || ''
    })),
    total: response.total
  };
}

/**
 * 질문 상세 조회
 * GET /questions/:id
 */
export async function getQuestionDetail(id: number): Promise<QuestionDetailResponse> {
  const response = await api.get(`/questions/${id}`);

  // 백엔드 응답을 프론트엔드 형식으로 변환
  return {
    question: {
      id: response.question.id,
      year: response.question.year,
      company_name: response.question.company || '',
      job_title: getJobNameInKorean(response.question.job),
      question_text: response.question.content || '',
      likes_count: response.question.likes_count || response.metadata?.like_count || 0,
      is_liked: response.question.is_liked || false,
      created_at: response.question.created_at,
      ai_answer: response.ai_answer || ''
    },
    ai_answer: response.ai_answer || 'AI 답변이 아직 생성되지 않았습니다.',
    metadata: {
      interview_type: '일반 면접',
      category: getJobNameInKorean(response.question.job) || '기타',
      tags: []
    }
  };
}

/**
 * 질문 생성 (Admin only)
 * POST /admin/questions
 */
export async function createQuestion(data: {
  year: number;
  company_id: number;
  job_id: number;
  question_text: string;
}): Promise<{ question_id: number; ai_answer: string }> {
  return await api.post('/admin/questions', data);
}

/**
 * 질문 수정 (Admin only)
 * PUT /admin/questions/:id
 */
export async function updateQuestion(
  id: number,
  data: {
    question_text?: string;
    year?: number;
    company_id?: number;
    job_id?: number;
  }
): Promise<{ updated: Question }> {
  return await api.put(`/admin/questions/${id}`, data);
}

/**
 * 질문 삭제 (Admin only)
 * DELETE /admin/questions/:id
 */
export async function deleteQuestion(id: number): Promise<{ success: boolean }> {
  return await api.delete(`/admin/questions/${id}`);
}

/**
 * 질문 벌크 삭제 (Admin only)
 * DELETE /admin/questions/bulk
 */
export async function bulkDeleteQuestions(ids: number[]): Promise<{ count: number }> {
  return await api.delete('/admin/questions/bulk', { ids });
}

/**
 * 질문 벌크 업로드 (Admin only)
 * POST /admin/questions/bulk
 */
export async function bulkUploadQuestions(
  file: File
): Promise<{ count: number; ai_generated: boolean }> {
  const formData = new FormData();
  formData.append('file', file);

  return await api.upload('/admin/questions/bulk', formData);
}

/**
 * 관리자용 질문 검색/필터 (Admin only)
 * GET /admin/questions/search?keyword=str&year=int&company=str&job=str&page=int&limit=int
 * 
 * 일반 사용자 API와 차이점:
 * - company_id 대신 company (회사 이름 문자열) 사용
 * - job_id 대신 job (직무 이름 문자열) 사용
 * - 부분 일치 검색 지원
 */
export async function searchQuestionsAdmin(params: {
  keyword?: string;
  year?: number;
  company?: string;
  job?: string;
  page?: number;
  limit?: number;
}): Promise<QuestionsResponse> {
  const queryString = buildQueryString(params);
  const response = await api.get(`/admin/questions/search${queryString}`);

  // 백엔드 응답을 프론트엔드 형식으로 변환
  return {
    questions: response.questions.map((q: BackendQuestion) => ({
      id: q.id,
      year: q.year,
      company_name: q.company || '',
      job_title: getJobNameInKorean(q.job),
      question_text: q.content || '',
      likes_count: 0, // 관리자 API는 좋아요 정보 미포함
      is_liked: false,
      created_at: q.created_at,
      ai_answer: q.answer || ''
    })),
    total: response.total
  };
}
