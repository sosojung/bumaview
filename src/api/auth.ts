/**
 * 인증 관련 API 함수들
 */

import { api } from './client';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
}

interface LoginResponse {
  token: string;
  user: User;
}

interface RegisterResponse {
  user: User;
}

/**
 * 로그인
 * POST /auth/login
 */
export async function login(email: string, password: string): Promise<LoginResponse> {
  const response = await api.post('/auth/login', {
    email,
    password,
  });

  // 토큰 저장
  if (response.token) {
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
  }

  return response;
}

/**
 * 회원가입
 * POST /auth/register
 */
export async function register(
  email: string,
  password: string,
  name: string,
  role?: 'user' | 'admin'
): Promise<RegisterResponse> {
  const response = await api.post('/auth/register', {
    email,
    password,
    name,
    role: role || 'user', // role이 없으면 기본값 'user'
  });

  return response;
}

/**
 * 로그아웃
 * 로컬 스토리지에서 토큰 제거
 */
export function logout(): void {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

/**
 * 현재 로그인한 사용자 정보 가져오기
 */
export function getCurrentUser(): User | null {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;

  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

/**
 * Admin 승인
 * POST /auth/admin/approve
 */
export async function approveAdmin(userId: number): Promise<{ success: boolean }> {
  return await api.post('/auth/admin/approve', {
    user_id: userId,
  });
}
