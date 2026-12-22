import './Divider.css';

/** 브라이트몰 Library — Divider. subtle = Border/Default, emphasized = Border/Emphasized */
export function Divider({ tone = 'subtle', className = '' }: { tone?: 'subtle' | 'emphasized'; className?: string }) {
  return <hr className={`ds-divider ds-divider--${tone} ${className}`} />;
}
