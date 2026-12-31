import type { ReactNode } from 'react';
import { Breadcrumbs, type Crumb } from '../../../src/components/ui/Breadcrumbs';
import { Divider } from '../../../src/components/ui/Divider';
import { href } from '../router';
import { BoIcon } from '../ui/BoIcon';

/** 문의 화면 머리 — 홈 / 문의 / … · [← 제목 · 배지 … 버튼] · 24 · Divider. back을 주면 제목 앞에 뒤로 가기(chevron 24) */
export function InquiryHead({ trail, title, back, badge, action }: { trail: Crumb[]; title: string; back?: { to: string; label: string }; badge?: ReactNode; action?: ReactNode }) {
  return (
    <div className="bo-top">
      <div className="bo-head">
        <Breadcrumbs quiet items={[{ label: '홈', href: href.home }, { label: '문의' }, ...trail]} />
        <div className="bo-head__row">
          <div className="bo-inq__title">
            <h1 className="bo-head__title t-h1">
              {back && (
                <a className="bo-site__back" href={back.to} aria-label={back.label}>
                  <BoIcon name="chevron-left" size={24} strokeWidth={2.33} />
                </a>
              )}
              {title}
            </h1>
            {badge}
          </div>
          {action && <div className="bo-head__actions">{action}</div>}
        </div>
      </div>
      <Divider />
    </div>
  );
}
