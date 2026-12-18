import './MoreLink.css';

/** "전체보기 >" — Label(SemiBold) + chevron-right 16. 상품 레일 · 카테고리 헤더는 화살표 없이 글자만(Figma 2946:37938) */
export function MoreLink({ href = '#', label = '전체보기', chevron = true }: { href?: string; label?: string; chevron?: boolean }) {
  return (
    <a className="ds-more t-label" href={href}>
      {label}
      {chevron && <img src="assets/icons/chevron-right.svg" alt="" width={16} height={16} />}
    </a>
  );
}
