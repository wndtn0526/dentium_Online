import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Button } from './Button';
import './Dialog.css';

/**
 * 확인 모달 — Figma "세미나 신청 모달" (Card · Padding spacious · Elevation/Medium)
 *  420 · 패딩 Spacing/5 · Radius/Container · Surface/Card · Border/Default 8% · 간격 Spacing/2
 *  제목 H3 · 설명 Body · Text/Secondary · 버튼 MD 오른쪽 정렬 간격 8 (취소 Secondary · 확인 Primary)
 *  뒤 배경은 다른 모달과 같은 딤 · 블러입니다. Esc · 딤 클릭은 onClose(취소와 같음).
 */
export type DialogAction = { label: string; variant: 'primary' | 'secondary'; onClick: () => void };

export function AlertDialog({ title, description, actions, onClose }: { title: string; description: string; actions: DialogAction[]; onClose: () => void }) {
  const id = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    // 주 버튼(마지막 · Primary)에 포커스
    dialogRef.current?.querySelector<HTMLButtonElement>('.alert-dialog__actions button:last-child')?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const items = dialogRef.current.querySelectorAll<HTMLElement>('button:not(:disabled)');
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      if (opener && document.contains(opener)) opener.focus();
    };
  }, [onClose]);

  return createPortal(
    <div className="alert-dialog">
      <button type="button" className="alert-dialog__dim" aria-label="닫기" tabIndex={-1} onClick={onClose} />
      <div ref={dialogRef} className="alert-dialog__card" role="alertdialog" aria-modal="true" aria-labelledby={`${id}-title`} aria-describedby={`${id}-desc`}>
        <h2 className="alert-dialog__title t-h3" id={`${id}-title`}>
          {title}
        </h2>
        <p className="alert-dialog__desc t-body" id={`${id}-desc`}>
          {description}
        </p>
        <div className="alert-dialog__actions">
          {actions.map((a) => (
            <Button key={a.label} variant={a.variant} size="md" onClick={a.onClick}>
              {a.label}
            </Button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
