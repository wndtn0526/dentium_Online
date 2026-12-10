/** 메인 페이지 정적 콘텐츠 — Figma 문구를 그대로 사용합니다. */

export const heroBanners = [
  { id: 'hb-1', image: 'assets/hero/banner-1.png', alt: 'Bright Cosmetic Festa 연말 혜택' },
  { id: 'hb-2', image: 'assets/hero/banner-2.png', alt: '어느 쪽을 선택해도, 내 임상에 딱 맞는 솔루션은 bright Implant!' },
  { id: 'hb-3', image: 'assets/hero/banner-3.png', alt: 'Aoralscan Elite Wireless 최대 15% 할인' },
  { id: 'hb-4', image: 'assets/hero/banner-4.png', alt: '브라이트몰이 더 다양해집니다 — 외부 상품 판매 START' },
];

export const quickMenus = [
  { id: 'seminar', label: '세미나 신청', icon: 'assets/quick/send.svg', tone: 'purple' },
  { id: 'product', label: '상품 입점', icon: 'assets/quick/package-2.svg', tone: 'yellow' },
  { id: 'partner', label: '협력업체 입점', icon: 'assets/quick/handshake.svg', tone: 'pink' },
  { id: 'event', label: '이벤트', icon: 'assets/quick/gift.svg', tone: 'red' },
  { id: 'notice', label: '공지사항', icon: 'assets/quick/megaphone.svg', tone: 'orange' },
  { id: 'guide', label: 'Digtal Guide', icon: 'assets/quick/cloud-download.svg', tone: 'green' },
  { id: 'library', label: '라이브러리', icon: 'assets/quick/book-open.svg', tone: 'teal' },
  { id: 'ifu', label: 'IFU 사용설명서', icon: 'assets/quick/book-search.svg', tone: 'blue' },
  { id: 'catalog', label: '카탈로그', icon: 'assets/quick/folder-open.svg', tone: 'cyan' },
] as const;

export const headerMenus = ['개원 상담', 'CT 문의', '체어 문의', 'IOS 문의', '인테리어', '세미나 신청'];

export type SeminarStatus = '모집중' | '마감';
export type Seminar = {
  id: string;
  type: 'hq' | 'region';
  title: string;
  status: SeminarStatus;
  summary: string;
  poster: string;
  /** 포스터 이미지 crop (Figma 기준: 폭 100% · 높이/상단 오프셋) */
  posterHeight: string;
  posterTop: string;
  bordered?: boolean;
  details: { label: string; value: string }[];
};

const venue = '광교 덴티움지식산업센터 16층 (경기 수원시 영통구 창룡대로256번길 76, 16층 세미나실)';

export const seminars: Seminar[] = [
  {
    id: 'sinus-gbr',
    type: 'hq',
    title: 'Sinus X GBR',
    status: '모집중',
    summary: 'Collange Graft를 활용한 Sinus 처치부터 Predictable GBR까지, 임상 적용 중심의 Hands-on 세미나',
    poster: 'assets/seminar/sinus-gbr.png',
    posterHeight: '212.18%',
    posterTop: '0.03%',
    details: [
      { label: '연자', value: '임현창 교수, 한호철 원장' },
      { label: '일시', value: '2026. 12. 19 (토) · 16:00 ~ 20:00' },
      { label: '장소', value: venue },
      { label: '정원', value: '50명' },
      { label: '등록비', value: '150,000원' },
    ],
  },
  {
    id: 'surgery-protocol',
    type: 'hq',
    title: 'The Ultimate Surgery Protocol',
    status: '마감',
    summary: '1년에 딱 한번, 세 가지 세미나를 한번에',
    poster: 'assets/seminar/surgery-protocol.png',
    posterHeight: '212.27%',
    posterTop: '-4.12%',
    bordered: true,
    details: [
      { label: '연자', value: '장근영 원장' },
      { label: '일시', value: '1회차 - 2026. 11. 07 (토) · 15:00 ~ 19:30 / 2회차 - 2026. 11. 08 (일) · 09:00 ~ 15:00' },
      { label: '장소', value: venue },
      { label: '정원', value: '30명' },
      { label: '등록비', value: '350,000원' },
    ],
  },
  {
    id: 'filler-toxin',
    type: 'hq',
    title: 'Filler & Toxin Seminar 11',
    status: '마감',
    summary: 'Beyond Volume, Bone Line Re-Contouring',
    poster: 'assets/seminar/filler-toxin.png',
    posterHeight: '210.36%',
    posterTop: '0.14%',
    bordered: true,
    details: [
      { label: '연자', value: '장성민 원장, 조영단 교수, 이강희 원장' },
      { label: '일시', value: '2026. 11 .21 (토) · 15:00 ~ 18:00' },
      { label: '장소', value: venue },
      { label: '정원', value: '50명' },
      { label: '등록비', value: '100,000원' },
    ],
  },
];

/** 탭 배지 숫자는 Figma 표기값(전체 37 · 본사 30 · 지역 7)입니다. 목록은 메인에 노출되는 3건만 있습니다. */
export const seminarTabs = [
  { id: 'all', label: '전체', count: 37 },
  { id: 'hq', label: '덴티움 세미나(본사)', count: 30 },
  { id: 'region', label: '지역 세미나', count: 7 },
] as const;

export const featuredVideo = {
  title: '연조직 대체재의 새로운 가능성 : Collagen Graft와 OSTEON™ Xeno Collagen의 특성을 활용한 임상 전략',
  image: 'assets/monday/feature-video.png',
  duration: '34분',
  meta: [
    { label: '연자', value: '한호철 원장 (올바로치과)' },
    { label: '게시일', value: '2026. 08. 24' },
    { label: '길이', value: '34분' },
  ],
};

export const pastVideos = [
  { id: 'pv-1', title: 'Beyond the Teeth : Wrinkle Reduction and Facial Volume Enhancement in Dentistry', image: 'assets/monday/past-1.png', duration: '22분', date: '2026. 11. 30' },
  { id: 'pv-2', title: '평온한 임플란트 임상을 위한 작은 선택들', image: 'assets/monday/past-2.png', duration: '25분', date: '2026. 11. 23' },
  { id: 'pv-3', title: '단단하게 만들어진 뼈! 이를 보호하는 것은 연조직!', image: 'assets/monday/past-3.png', duration: '25분', date: '2026. 11. 16' },
  { id: 'pv-4', title: '심미를 완성하는 파이널 터치 : Monalisa High Elastic Filler', image: 'assets/monday/past-4.png', duration: '26분', date: '2026. 11. 09' },
  { id: 'pv-5', title: '심미를 완성하는 파이널 터치 : Monalisa High Elastic Filler', image: 'assets/monday/past-4.png', duration: '26분', date: '2026. 11. 09' },
];

export const stats = [
  { value: '97.9%', label: 'Survival Rate', sub: '10년 장기 생존률' },
  { value: '+242', label: '임상 케이스', sub: '환자 74명 · IJPRD 게재' },
  { value: '23년+', label: '장기 임상 데이터', sub: '국내 최장 축적' },
];

export const supportChannels = [
  { label: '전화 상담', value: '070-7098-6383', href: 'tel:070-7098-6383', note: '평일 09:00 ~ 18:00 · 토 · 일 · 공휴일 휴무' },
  { label: '이메일', value: 'brightmall@dentium.com', href: 'mailto:brightmall@dentium.com', note: '영업일 기준 1일 이내 회신' },
];
