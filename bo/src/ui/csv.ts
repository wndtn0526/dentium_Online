import { today } from '../data';

/** 엑셀에서 바로 열리는 CSV(UTF-8 BOM)로 내려받기 — 파일 이름 뒤에 오늘 날짜가 붙습니다 */
export function downloadCsv(name: string, head: string[], rows: (string | number)[][]) {
  // =, +, -, @로 시작하는 글자는 엑셀이 수식으로 읽지 않게 앞에 '를 붙입니다('-' 한 글자는 그대로)
  const cell = (v: string | number) => {
    const s = String(v);
    return `"${(typeof v === 'string' && /^[=+\-@]./.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  };
  const csv = '\ufeff' + [head, ...rows].map((r) => r.map(cell).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = `${name}_${today()}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}
