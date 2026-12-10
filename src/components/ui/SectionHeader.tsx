import type { ReactNode } from 'react';
import './SectionHeader.css';

/** 섹션 타이틀(H1 29) + 서브(Large Regular 20, Text/Secondary) + 우측 액션 */
type SectionHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  level?: 'h1' | 'h2';
  id?: string;
};

export function SectionHeader({ title, description, action, level = 'h1', id }: SectionHeaderProps) {
  const Heading = level === 'h1' ? 'h2' : 'h3';
  return (
    <header className="section-header">
      <div className="section-header__row">
        <Heading id={id} className={`section-header__title ${level === 'h1' ? 't-h1' : 't-h2'}`}>
          {title}
        </Heading>
        {action}
      </div>
      {description && <p className="section-header__desc t-large-regular">{description}</p>}
    </header>
  );
}
