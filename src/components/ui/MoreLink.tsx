import './MoreLink.css';

/** "전체보기 >" — 14 SemiBold + chevron-right 16 */
export function MoreLink({ href = '#', label = '전체보기' }: { href?: string; label?: string }) {
  return (
    <a className="ds-more t-label" href={href}>
      {label}
      <img src="assets/icons/chevron-right.svg" alt="" width={16} height={16} />
    </a>
  );
}
