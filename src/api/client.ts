/**
 * API 클라이언트 유틸리티
 * 모든 API 호출을 이 파일을 통해 수행합니다.
 */

// API 기본 URL (환경 변수에서 가져옴)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

/**
 * localStorage에서 토큰 가져오기
 */
const getToken = (): string | null => {
  return localStorage.getItem('token');
};

/**
 * API 에러 처리
 */
class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * 기본 fetch 래퍼 함수
 */
async function fetchAPI(
  endpoint: string,
  options: RequestInit = {}
): Promise<any> {
  const token = getToken();

  // 기본 헤더 설정
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // 토큰이 있으면 Authorization 헤더 추가
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    // 401 에러 (인증 실패) - 로그아웃 처리
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/'; // 메인 페이지로 리다이렉트
      throw new ApiError(401, '인증이 만료되었습니다. 다시 로그인해주세요.');
    }

    // 응답이 성공이 아니면 에러 처리
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        response.status,
        errorData.message || `API 오류: ${response.statusText}`
      );
    }

    // 204 No Content인 경우 빈 객체 반환
    if (response.status === 204) {
      return {};
    }

    // JSON 응답 파싱
    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    // 네트워크 에러 등
    throw new Error('서버와 연결할 수 없습니다. 네트워크를 확인해주세요.');
  }
}

/**
 * API 클라이언트 객체
 */
export const api = {
  /**
   * GET 요청
   */
  get: async (endpoint: string) => {
    return fetchAPI(endpoint, {
      method: 'GET',
    });
  },

  /**
   * POST 요청
   */
  post: async (endpoint: string, data?: any) => {
    return fetchAPI(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  },

  /**
   * PUT 요청
   */
  put: async (endpoint: string, data?: any) => {
    return fetchAPI(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  },

  /**
   * DELETE 요청
   */
  delete: async (endpoint: string, data?: any) => {
    return fetchAPI(endpoint, {
      method: 'DELETE',
      body: data ? JSON.stringify(data) : undefined,
    });
  },

  /**
   * Multipart/form-data POST 요청 (파일 업로드용)
   */
  upload: async (endpoint: string, formData: FormData) => {
    const token = getToken();
    const headers: HeadersInit = {};

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const url = `${API_BASE_URL}${endpoint}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new ApiError(
          response.status,
          errorData.message || `업로드 실패: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error('파일 업로드에 실패했습니다.');
    }
  },
};

/**
 * URL 쿼리 파라미터 생성 헬퍼 함수
 */
export function buildQueryString(params: Record<string, any>): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
}
