import './Breadcrumbs.css';

/**
 * 브라이트몰 Library — Breadcrumbs / BreadcrumbItem
 *  - Link    : Body (17 Regular) · Text/Accent
 *  - Current : Label (17 SemiBold) · Text/Primary (마지막 항목)
 *  - 구분자 Slash "/" : Text/Secondary · 첫 항목에는 없음
 *  - Menu Chevron(20) : 같은 단계의 다른 카테고리가 있다는 표시
 *  Hovered 베리언트는 Rest와 모양이 같아 별도 스타일이 없습니다.
 */
export type Crumb = { label: string; href?: string; menu?: boolean };

export function Breadcrumbs({ items, className = '' }: { items: Crumb[]; className?: string }) {
  const last = items.length - 1;
  return (
    <nav className={`ds-breadcrumbs ${className}`.trim()} aria-label="현재 위치">
      <ol className="ds-breadcrumbs__items">
        {items.map((c, i) => {
          const current = i === last;
          const chevron = c.menu && (
            <img
              src={current ? 'assets/product/breadcrumb-chevron-current.svg' : 'assets/product/breadcrumb-chevron.svg'}
              alt=""
              width={20}
              height={20}
            />
          );
          return (
            <li key={`${i}-${c.label}`} className="ds-breadcrumbs__item">
              {i > 0 && (
                <span className="ds-breadcrumbs__sep t-body" aria-hidden>
                  /
                </span>
              )}
              {current ? (
                <span className="ds-breadcrumbs__link ds-breadcrumbs__link--current t-label" aria-current="page">
                  {c.label}
                  {chevron}
                </span>
              ) : (
                <a className="ds-breadcrumbs__link t-body" href={c.href ?? '#'}>
                  {c.label}
                  {chevron}
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
