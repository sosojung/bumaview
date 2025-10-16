/**
 * 직무 ID/이름을 한국어로 변환하는 유틸리티 함수들
 */

// 직무 매핑 객체
export const JOB_NAME_MAP: Record<string, string> = {
  // 영문 약어
  'front': '프론트엔드',
  'back': '백엔드',
  'frontend': '프론트엔드',
  'backend': '백엔드',
  'fullstack': '풀스택',
  'mobile': '모바일',
  'devops': 'DevOps',
  'data': '데이터 사이언티스트',
  'ai': '인공지능',
  'ml': '머신러닝',
  'pm': '프로덕트 매니저',
  'design': 'UI/UX 디자이너',
  'qa': 'QA 엔지니어',
  'security': '보안',
  'infra': '인프라',
  'blockchain': '블록체인',
  'game': '게임',
  'embedded': '임베디드',
  'ios': 'iOS',
  'android': '안드로이드',
  'web': '웹',
  'server': '서버',
  'database': '데이터베이스',
  'network': '네트워크',
  'cloud': '클라우드',
  'bigdata': '빅데이터',
  
  // 영문 전체
  'Frontend Developer': '프론트엔드 개발자',
  'Backend Developer': '백엔드 개발자',
  'Full Stack Developer': '풀스택 개발자',
  'Mobile Developer': '모바일 개발자',
  'DevOps Engineer': 'DevOps 엔지니어',
  'Data Scientist': '데이터 사이언티스트',
  'AI Engineer': '인공지능 엔지니어',
  'ML Engineer': '머신러닝 엔지니어',
  'Product Manager': '프로덕트 매니저',
  'UI/UX Designer': 'UI/UX 디자이너',
  'QA Engineer': 'QA 엔지니어',
  'Security Engineer': '보안 엔지니어',
  'Infrastructure Engineer': '인프라 엔지니어',
  'Blockchain Developer': '블록체인 개발자',
  'Game Developer': '게임 개발자',
  'Embedded Developer': '임베디드 개발자',
  'iOS Developer': 'iOS 개발자',
  'Android Developer': '안드로이드 개발자',
  'Web Developer': '웹 개발자',
  'Server Engineer': '서버 엔지니어',
  'Database Administrator': '데이터베이스 관리자',
  'Network Engineer': '네트워크 엔지니어',
  'Cloud Engineer': '클라우드 엔지니어',
  'Big Data Engineer': '빅데이터 엔지니어',
  
  // 한국어 (이미 한국어인 경우 그대로 반환)
  '프론트엔드': '프론트엔드',
  '프론트엔드 개발자': '프론트엔드 개발자',
  '백엔드': '백엔드',
  '백엔드 개발자': '백엔드 개발자',
  '풀스택': '풀스택',
  '풀스택 개발자': '풀스택 개발자',
  '모바일': '모바일',
  '모바일 개발자': '모바일 개발자',
  'DevOps': 'DevOps',
  'DevOps 엔지니어': 'DevOps 엔지니어',
  '데이터 사이언티스트': '데이터 사이언티스트',
  '인공지능': '인공지능',
  '인공지능 엔지니어': '인공지능 엔지니어',
  '머신러닝': '머신러닝',
  '머신러닝 엔지니어': '머신러닝 엔지니어',
  '프로덕트 매니저': '프로덕트 매니저',
  'UI/UX 디자이너': 'UI/UX 디자이너',
  'QA 엔지니어': 'QA 엔지니어',
  '보안': '보안',
  '보안 엔지니어': '보안 엔지니어',
  '인프라': '인프라',
  '인프라 엔지니어': '인프라 엔지니어',
  '블록체인': '블록체인',
  '블록체인 개발자': '블록체인 개발자',
  '게임': '게임',
  '게임 개발자': '게임 개발자',
  '임베디드': '임베디드',
  '임베디드 개발자': '임베디드 개발자',
  'iOS': 'iOS',
  'iOS 개발자': 'iOS 개발자',
  '안드로이드': '안드로이드',
  '안드로이드 개발자': '안드로이드 개발자',
  '웹': '웹',
  '웹 개발자': '웹 개발자',
  '서버': '서버',
  '서버 엔지니어': '서버 엔지니어',
  '데이터베이스': '데이터베이스',
  '데이터베이스 관리자': '데이터베이스 관리자',
  '네트워크': '네트워크',
  '네트워크 엔지니어': '네트워크 엔지니어',
  '클라우드': '클라우드',
  '클라우드 엔지니어': '클라우드 엔지니어',
  '빅데이터': '빅데이터',
  '빅데이터 엔지니어': '빅데이터 엔지니어',
};

/**
 * 직무 이름을 한국어로 변환
 * @param jobName - 영문 또는 한국어 직무 이름
 * @returns 한국어 직무 이름
 */
export function getJobNameInKorean(jobName: string | null | undefined): string {
  if (!jobName) return '기타';
  
  // 대소문자 구분 없이 검색하기 위해 소문자로 변환
  const lowerJobName = jobName.toLowerCase();
  
  // 매핑 객체에서 찾기 (대소문자 구분 없이)
  for (const [key, value] of Object.entries(JOB_NAME_MAP)) {
    if (key.toLowerCase() === lowerJobName) {
      return value;
    }
  }
  
  // 매핑에 없으면 원본 반환
  return jobName;
}

/**
 * 여러 직무 이름을 한국어로 변환
 * @param jobNames - 직무 이름 배열
 * @returns 한국어 직무 이름 배열
 */
export function getJobNamesInKorean(jobNames: string[]): string[] {
  return jobNames.map(getJobNameInKorean);
}
