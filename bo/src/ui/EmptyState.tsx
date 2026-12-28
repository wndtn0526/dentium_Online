import type { ReactNode } from 'react';
import { BoIcon } from './BoIcon';
import './EmptyState.css';

/**
 * EmptyState — 브라이트몰 Library
 *  기본   : 안쪽 32 · 24 / 간격 16 / 제목 17 SemiBold · 설명 14 (주력 라인 '타입 없음' 3808:24073 · 자료 추가 창 3805:19769)
 *  compact: 안쪽 16 / 간격 8 / 제목 Label · 설명 Supporting (찾기 결과 없음 3636:67458 · 주력 라인 새 타입 3808:26704)
 *  dashed : 점선 테두리(Border/Default 4,4 · r8)
 */
export function EmptyState({
  title,
  desc,
  action,
  icon = <BoIcon name="search" size={24} strokeWidth={2.33} />,
  compact = false,
  dashed = false,
}: {
  title: ReactNode;
  desc?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  compact?: boolean;
  dashed?: boolean;
}) {
  return (
    <div className={`bo-none ${compact ? 'bo-none--compact' : ''} ${dashed ? 'bo-none--dashed' : ''}`.trim()} role="status">
      <span className="bo-none__icon" aria-hidden>
        {icon}
      </span>
      <div>
        <p className={compact ? 't-label' : 't-h3'}>{title}</p>
        {desc && <p className={`bo-muted ${compact ? 't-supporting' : 't-body'}`}>{desc}</p>}
      </div>
      {action}
    </div>
  );
}
