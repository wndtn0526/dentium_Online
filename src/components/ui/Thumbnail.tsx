import './Thumbnail.css';

/**
 * 브라이트몰 Library — Thumbnail
 *  - src 가 있으면 이미지
 *  - placeholder: Core/Neutral 배경 + 24px 이미지 아이콘
 *  - skeleton: Core/Neutral 배경 + Wash 스켈레톤
 */
type ThumbnailProps = {
  src?: string;
  alt?: string;
  variant?: 'image' | 'placeholder' | 'skeleton';
  bordered?: boolean;
  className?: string;
  iconSize?: 16 | 24;
};

export function Thumbnail({ src, alt = '', variant = 'image', bordered = false, className = '', iconSize = 24 }: ThumbnailProps) {
  const classes = ['ds-thumb', `ds-thumb--${variant}`, bordered ? 'ds-thumb--bordered' : '', className].filter(Boolean).join(' ');
  return (
    <div className={classes}>
      {variant === 'image' && src && <img src={src} alt={alt} loading="lazy" />}
      {variant === 'placeholder' && (
        <img
          className="ds-thumb__icon"
          src={iconSize === 16 ? 'assets/lnb/image.svg' : 'assets/icons/image-placeholder.svg'}
          alt=""
          width={iconSize}
          height={iconSize}
        />
      )}
      {variant === 'skeleton' && <span className="ds-thumb__skeleton" aria-hidden />}
    </div>
  );
}
