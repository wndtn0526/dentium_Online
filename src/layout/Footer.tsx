import './Footer.css';

const companyRows: { label: string; value: string }[][] = [
  [
    { label: '상호 :', value: '(주) 덴티움' },
    { label: '대표이사 :', value: '서승우, 윤병호' },
    { label: '사업자등록번호 :', value: '123-81-57732' },
    { label: '개인정보 책임 관리자 :', value: '배재환' },
  ],
  [
    { label: '통신판매업신고 :', value: '2020-수원영통-1868' },
    { label: '의료기기판매업신고번호 :', value: '2020-3220033-00253' },
  ],
  [{ label: '의약품도매상 허가번호 :', value: '수원 제2020-3740106-00010호' }],
];

const csRows: { label: string; value: string }[][] = [
  [
    { label: '평일 :', value: '오전 09:00 ~ 오후 05:00' },
    { label: '점심 :', value: '오전 11:30 ~ 오후 12:30' },
    { label: '휴무일 :', value: '토, 일, 공휴일' },
  ],
  [
    { label: '팩스 :', value: '02-6211-4681' },
    { label: '대표 이메일 :', value: 'brightmall@dentium.com' },
  ],
];

function InfoRows({ rows }: { rows: { label: string; value: string }[][] }) {
  return (
    <div className="footer__rows t-body">
      {rows.map((row, i) => (
        <p key={i} className="footer__row">
          {row.map((c) => (
            <span key={c.label} className="footer__pair">
              <span>{c.label}</span>
              <span>{c.value}</span>
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}

/** 푸터 — Core/Accent 배경 · pt 24 · pb 80 */
export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__top">
          <ul className="footer__links t-label">
            <li><a href="#">이용약관</a></li>
            <li><a href="#">개인정보처리방침</a></li>
            <li><a href="#">이메일무단수집거부</a></li>
          </ul>
          <div className="footer__social">
            <a className="footer__sns" href="#" aria-label="덴티움 유튜브">
              <img src="assets/footer/youtube.svg" alt="" width={20} height={20} />
            </a>
            <a className="footer__sns" href="#" aria-label="덴티움 인스타그램">
              <img src="assets/footer/instagram.svg" alt="" width={20} height={20} />
            </a>
            <a className="footer__family t-label" href="#">
              Family Site
              <img src="assets/footer/chevron-down-white.svg" alt="" width={16} height={16} />
            </a>
          </div>
        </div>

        <div className="footer__main">
          <div className="footer__company">
            <div className="footer__company-info">
              <div className="footer__brand">
                <p className="t-display3 footer__name">덴티움</p>
                <address className="t-body">경기도 수원시 영통구 창룡대로256번길 76, 1층 B102호(이의동, 덴티움 지식산업센터)</address>
              </div>
              <InfoRows rows={companyRows} />
            </div>
            <p className="t-body footer__copy">Copyright 2023. The Bright CO.,Ltd. All Rights Reserved.</p>
          </div>

          <div className="footer__cs">
            <div className="footer__pay">
              <span className="footer__toss" role="img" aria-label="토스페이먼츠">
                <img src="assets/footer/tosspayments.png" alt="" loading="lazy" />
              </span>
              <img src="assets/footer/smartbill.svg" alt="SmartBill" width={100.3} height={20} />
            </div>
            <div className="footer__tel">
              <p className="t-label">고객센터</p>
              <a className="t-h1" href="tel:070-7098-6383">070-7098-6383</a>
            </div>
            <InfoRows rows={csRows} />
          </div>
        </div>
      </div>
    </footer>
  );
}
