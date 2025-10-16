/**
 * 관리자 전용 API 함수들
 */

import { api } from './client';

/**
 * 회사 생성
 * POST /admin/companies
 */
export async function createCompany(name: string): Promise<{
  company: { id: number; name: string };
  created: boolean;
  message: string;
}> {
  return await api.post('/admin/companies', { name });
}

/**
 * 직무 생성
 * POST /admin/jobs
 */
export async function createJob(name: string): Promise<{
  job: { id: number; name: string };
  created: boolean;
  message: string;
}> {
  return await api.post('/admin/jobs', { name });
}

/**
 * 사용되지 않는 회사 목록 조회
 * GET /admin/companies/unused
 */
export async function getUnusedCompanies(): Promise<{
  companies: Array<{ id: number; name: string; question_count: number }>;
}> {
  return await api.get('/admin/companies/unused');
}

/**
 * 사용되지 않는 직무 목록 조회
 * GET /admin/jobs/unused
 */
export async function getUnusedJobs(): Promise<{
  jobs: Array<{ id: number; name: string; question_count: number }>;
}> {
  return await api.get('/admin/jobs/unused');
}

/**
 * 회사 삭제
 * DELETE /admin/companies/:id
 */
export async function deleteCompany(companyId: number): Promise<{ message: string }> {
  return await api.delete(`/admin/companies/${companyId}`);
}

/**
 * 직무 삭제
 * DELETE /admin/jobs/:id
 */
export async function deleteJob(jobId: number): Promise<{ message: string }> {
  return await api.delete(`/admin/jobs/${jobId}`);
}

/**
 * 사용자 목록 조회 (Admin용)
 * GET /admin/users
 */
export async function getUsers(params?: {
  page?: number;
  limit?: number;
  role?: 'user' | 'admin';
}): Promise<{
  users: Array<{
    id: string;
    email: string;
    name: string;
    role: 'user' | 'admin';
    created_at: string;
  }>;
  total: number;
}> {
  // 쿼리 파라미터 생성
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.append('page', params.page.toString());
  if (params?.limit) queryParams.append('limit', params.limit.toString());
  if (params?.role) queryParams.append('role', params.role);

  const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
  return await api.get(`/admin/users${queryString}`);
}

/**
 * 사용자 역할 변경 (관리자 승인)
 * POST /auth/admin/approve
 */
export async function approveUserAsAdmin(userId: string): Promise<{ success: boolean }> {
  return await api.post('/auth/admin/approve', {
    user_id: userId,
  });
}
