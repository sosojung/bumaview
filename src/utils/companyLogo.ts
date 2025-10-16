/**
 * 회사 로고 관련 유틸리티 함수
 */

/**
 * 회사 이름을 도메인으로 변환하는 매핑
 */
const companyDomainMap: Record<string, string> = {
  // 실제 DB에 있는 회사들
  '더스팟': 'thespot.co.kr',
  '바카티오': 'vacatio.co.kr',
  '신한은행': 'shinhan.com',
  '리얼시큐': 'realsecu.com',
  '공감오래컨텐츠': 'gonggam.co.kr',
  '달파': 'dalpha.io',
  '쏘카': 'socar.kr',
  '핀다': 'finda.co.kr',
  '라이너': 'getliner.com',
  '브랜치앤바운드': 'branchbound.com',
  '블루바이저': 'bluevisor.com',
  '잉카인터넷': 'inca.co.kr',
  '우리웍스': 'wooriworks.com',
  '아키스케치': 'archisketch.com',
  '샌드버그': 'sandburg.co.kr',
  '서플라이스': 'supplies.co.kr',
  '마이다스IT': 'midasit.com',
  '라포랩스': 'rapoportlabs.com',
  '사이버다임': 'cyberdyne.co.kr',
  '똑똑한개발자': 'smartdeveloper.co.kr',
  '드래프타입': 'draftype.com',
  '미르니': 'mirny.co.kr',
  '씨메스': 'cmes.co.kr',
  '아이디노': 'idino.co.kr',
  '썬컴': 'suncom.co.kr',
  '지오영': 'geoyoung.com',
  '큐오티': 'qti.co.kr',
  '후아': 'whoa.co.kr',
  'U2SR': 'u2sr.com',
  '니더': 'needer.co.kr',
  
  // 한국 IT 기업
  '네이버': 'naver.com',
  'NAVER': 'naver.com',
  '카카오': 'kakao.com',
  'Kakao': 'kakao.com',
  '라인': 'line.me',
  'LINE': 'line.me',
  '쿠팡': 'coupang.com',
  'Coupang': 'coupang.com',
  '배달의민족': 'woowahan.com',
  '우아한형제들': 'woowahan.com',
  '토스': 'toss.im',
  'Toss': 'toss.im',
  '당근마켓': 'daangn.com',
  '야놀자': 'yanolja.com',
  '직방': 'zigbang.com',
  '마켓컬리': 'kurly.com',
  
  // 한국 대기업
  '삼성전자': 'samsung.com',
  'Samsung': 'samsung.com',
  'LG전자': 'lge.com',
  'LG': 'lg.com',
  'SK하이닉스': 'skhynix.com',
  'SK': 'sk.com',
  '현대자동차': 'hyundai.com',
  '현대': 'hyundai.com',
  '기아': 'kia.com',
  
  // 글로벌 IT 기업
  'Google': 'google.com',
  '구글': 'google.com',
  'Meta': 'meta.com',
  'Facebook': 'facebook.com',
  '페이스북': 'facebook.com',
  'Apple': 'apple.com',
  '애플': 'apple.com',
  'Microsoft': 'microsoft.com',
  '마이크로소프트': 'microsoft.com',
  'Amazon': 'amazon.com',
  '아마존': 'amazon.com',
  'Netflix': 'netflix.com',
  '넷플릭스': 'netflix.com',
  'Uber': 'uber.com',
  '우버': 'uber.com',
  'Airbnb': 'airbnb.com',
  '에어비앤비': 'airbnb.com',
  'Tesla': 'tesla.com',
  '테슬라': 'tesla.com',
  'Spotify': 'spotify.com',
  '스포티파이': 'spotify.com',
};

/**
 * 회사 이름을 도메인으로 변환
 */
export function getCompanyDomain(companyName: string): string {
  // 매핑 테이블에서 찾기
  if (companyDomainMap[companyName]) {
    return companyDomainMap[companyName];
  }
  
  // 영문인 경우 소문자로 변환하고 .com 추가
  if (/^[A-Za-z\s]+$/.test(companyName)) {
    return `${companyName.toLowerCase().replace(/\s+/g, '')}.com`;
  }
  
  // 기본값: 회사 이름을 영문으로 변환 시도 (완벽하지 않음)
  return 'example.com';
}

/**
 * Clearbit Logo API URL 생성
 */
export function getClearbitLogoUrl(companyName: string): string {
  const domain = getCompanyDomain(companyName);
  return `https://logo.clearbit.com/${domain}`;
}

/**
 * Google Favicon API URL 생성 (백업용)
 */
export function getGoogleFaviconUrl(companyName: string, size: number = 128): string {
  const domain = getCompanyDomain(companyName);
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=${size}`;
}

/**
 * 회사 이름의 첫 글자 가져오기
 */
export function getCompanyInitial(companyName: string): string {
  return companyName.charAt(0).toUpperCase();
}

/**
 * 회사 이름 기반 색상 인덱스 계산
 */
export function getCompanyColorIndex(companyName: string, maxColors: number = 6): number {
  let hash = 0;
  for (let i = 0; i < companyName.length; i++) {
    hash = companyName.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % maxColors;
}

/**
 * 회사 로고 URL 우선순위 리스트 생성
 * 1. DB에 저장된 logo_url
 * 2. Clearbit Logo API
 * 3. Google Favicon API
 */
export function getCompanyLogoUrls(companyName: string, dbLogoUrl?: string | null): string[] {
  const urls: string[] = [];
  
  // 1. DB에 저장된 URL이 있으면 우선 사용
  if (dbLogoUrl && dbLogoUrl.trim()) {
    urls.push(dbLogoUrl);
  }
  
  // 2. Clearbit Logo API
  urls.push(getClearbitLogoUrl(companyName));
  
  // 3. Google Favicon API
  urls.push(getGoogleFaviconUrl(companyName));
  
  return urls;
}
