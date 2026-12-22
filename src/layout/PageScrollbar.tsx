import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import './PageScrollbar.css';

/** 썸 최소 높이 — 페이지가 길어도 잡을 수 있는 크기 */
const MIN_THUMB = 40;

/**
 * 페이지 오버레이 스크롤바.
 * 네이티브 스크롤바는 레이아웃 폭을 차지해서, LNB가 스크롤을 잠그면 사라지면서 콘텐츠가 밀립니다.
 * 네이티브 스크롤바를 숨기고(base.css) 화면 위에 떠 있는 스크롤바를 그려서 폭이 바뀌지 않게 합니다.
 * 키보드·휠 스크롤은 그대로 브라우저가 처리하므로 보조기기에는 숨깁니다.
 */
export function PageScrollbar() {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (!track || !thumb) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const viewport = root.clientHeight;
      const scrollable = root.scrollHeight - viewport;
      track.hidden = scrollable <= 0;
      if (scrollable <= 0) return;
      const height = Math.max(MIN_THUMB, (viewport * viewport) / root.scrollHeight);
      const y = (window.scrollY / scrollable) * (viewport - height);
      thumb.style.height = `${height}px`;
      thumb.style.transform = `translateY(${y}px)`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const observer = new ResizeObserver(schedule); // 이미지 로드·탭 전환으로 페이지 높이가 바뀔 때
    observer.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer.disconnect();
    };
  }, []);

  /** 썸을 끌면 따라 스크롤, 트랙을 누르면 그 위치로 이동한 뒤 이어서 끌 수 있음 */
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    const thumb = thumbRef.current;
    if (e.button !== 0 || !track || !thumb) return;
    e.preventDefault();

    const root = document.documentElement;
    const thumbHeight = thumb.offsetHeight;
    const ratio = (root.scrollHeight - root.clientHeight) / (root.clientHeight - thumbHeight);
    if (e.target !== thumb) {
      const y = e.clientY - track.getBoundingClientRect().top - thumbHeight / 2;
      window.scrollTo({ top: y * ratio, behavior: 'instant' });
    }

    const startY = e.clientY;
    const startScroll = window.scrollY;
    const onMove = (ev: PointerEvent) =>
      window.scrollTo({ top: startScroll + (ev.clientY - startY) * ratio, behavior: 'instant' });
    const onUp = () => {
      track.classList.remove('page-scrollbar--dragging');
      track.removeEventListener('pointermove', onMove);
      track.removeEventListener('pointerup', onUp);
      track.removeEventListener('pointercancel', onUp);
    };
    track.setPointerCapture(e.pointerId);
    track.classList.add('page-scrollbar--dragging');
    track.addEventListener('pointermove', onMove);
    track.addEventListener('pointerup', onUp);
    track.addEventListener('pointercancel', onUp);
  };

  return (
    <div ref={trackRef} className="page-scrollbar" aria-hidden="true" onPointerDown={onPointerDown}>
      <div ref={thumbRef} className="page-scrollbar__thumb" />
    </div>
  );
}
