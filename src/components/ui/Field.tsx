import { useId, type ChangeEvent, type InputHTMLAttributes, type ReactNode, type Ref, type TextareaHTMLAttributes } from 'react';
import { Icon } from './Icon';
import './Field.css';

/**
 * 브라이트몰 Library — 입력 필드 (세미나 신청서 3255:14558)
 *  - Field / .FieldLabel : 라벨 Label · Text/Secondary + "∙ 필수"(Supporting · Text/Secondary) · 간격 Spacing/1
 *  - Field(status none · error) : 칸 Element/Medium(38) · 패딩 Spacing/1 / Spacing/2 · Border/Emphasized · Radius/Element · Body
 *      error → 칸 테두리 Status/Error, 칸 + 메시지를 Status/Error Muted 배경으로 감싸고 메시지(Supporting · Red/Text, 패딩 Spacing/2)
 *  - Selector · TextArea md : 같은 칸 + State hover(Input Ring/Hover) · focused(Core/Accent + Input Ring/Focus) · error(+ Input Ring/Error, 상태 아이콘)
 *  - Field에는 hover · focused 베리언트가 없어, 키보드 위치가 보이도록 포커스만 Selector focused와 같게 표시합니다.
 */
export function FieldLabel({ children, required, htmlFor, id }: { children: ReactNode; required?: boolean; htmlFor?: string; id?: string }) {
  const Tag = htmlFor ? 'label' : 'p';
  return (
    <Tag className="ds-field-label" htmlFor={htmlFor} id={id}>
      <span className="t-label">{children}</span>
      {required && <span className="ds-field-label__status t-supporting">∙ 필수</span>}
    </Tag>
  );
}

type Base = { label?: string; required?: boolean; error?: string | null; className?: string };

function Status({ error, id, children }: { error?: string | null; id: string; children: ReactNode }) {
  return (
    <div className={`ds-field__status ${error ? 'is-error' : ''}`}>
      {children}
      {error && (
        <p className="ds-field__message t-supporting" id={id}>
          {error}
        </p>
      )}
    </div>
  );
}

/** Field — 한 줄 입력. label을 빼면(주소 둘째 · 셋째 줄) aria-label로 이름을 붙입니다. */
export function TextField({
  label,
  required,
  error,
  className = '',
  value,
  onValueChange,
  ref,
  ...input
}: Base &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'className'> & { value: string; onValueChange: (v: string) => void; ref?: Ref<HTMLInputElement> }) {
  const id = useId();
  const msgId = `${id}-msg`;
  return (
    <div className={`ds-field ${className}`.trim()}>
      {label && (
        <FieldLabel htmlFor={id} required={required}>
          {label}
        </FieldLabel>
      )}
      <Status error={error} id={msgId}>
        <input
          ref={ref}
          id={id}
          className="ds-field__control t-body"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? msgId : undefined}
          aria-required={required || undefined}
          {...input}
        />
      </Status>
    </div>
  );
}

/** Selector · md — 네이티브 select에 Figma 모양(chevron 20 · Icon/Secondary)을 입힙니다. */
export function SelectField({
  label,
  required,
  error,
  className = '',
  value,
  onValueChange,
  options,
  placeholder = '옵션을 선택하세요',
  name,
}: Base & { value: string; onValueChange: (v: string) => void; options: readonly string[]; placeholder?: string; name?: string }) {
  const id = useId();
  const msgId = `${id}-msg`;
  return (
    <div className={`ds-field ${className}`.trim()}>
      {label && (
        <FieldLabel htmlFor={id} required={required}>
          {label}
        </FieldLabel>
      )}
      <Status error={error} id={msgId}>
        <span className="ds-select">
          <select
            id={id}
            name={name}
            className={`ds-field__control ds-select__control t-body ${value ? '' : 'is-placeholder'}`}
            value={value}
            onChange={(e: ChangeEvent<HTMLSelectElement>) => onValueChange(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? msgId : undefined}
            aria-required={required || undefined}
          >
            <option value="" disabled>
              {placeholder}
            </option>
            {options.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          <Icon name={error ? 'circle-alert' : 'chevron-down'} className={`ds-select__icon ${error ? 'is-error' : ''}`} />
        </span>
      </Status>
    </div>
  );
}

/** TextArea · md — 높이 96 */
export function TextAreaField({
  label,
  required,
  error,
  className = '',
  value,
  onValueChange,
  ...input
}: Base & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange' | 'className'> & { value: string; onValueChange: (v: string) => void }) {
  const id = useId();
  const msgId = `${id}-msg`;
  return (
    <div className={`ds-field ${className}`.trim()}>
      {label && (
        <FieldLabel htmlFor={id} required={required}>
          {label}
        </FieldLabel>
      )}
      <Status error={error} id={msgId}>
        <textarea
          id={id}
          className="ds-field__control ds-textarea t-body"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? msgId : undefined}
          {...input}
        />
      </Status>
    </div>
  );
}

/**
 * Radio / RadioListItem · md — 원 26(28 칸 안) · 테두리 1.5 Border/Emphasized → 선택 시 Core/Accent 채우기 + 점 12(Core/On Accent)
 * 라벨 Label · Text/Primary · 간격 Spacing/2 · 위아래 Spacing/1 (Hovered 베리언트는 Default와 같아 스타일 없음)
 */
export function RadioGroup<T extends string>({
  label,
  required,
  error,
  name,
  value,
  onValueChange,
  options,
}: Base & { name: string; value: T | ''; onValueChange: (v: T) => void; options: readonly { id: T; label: string }[] }) {
  const id = useId();
  const msgId = `${id}-msg`;
  return (
    <div className="ds-field" role="radiogroup" aria-labelledby={`${id}-label`} aria-describedby={error ? msgId : undefined} aria-required={required || undefined}>
      {label && (
        <FieldLabel id={`${id}-label`} required={required}>
          {label}
        </FieldLabel>
      )}
      <div className="ds-choice-row">
        {options.map((o) => (
          <label key={o.id} className="ds-radio">
            <input type="radio" className="ds-radio__input" name={name} value={o.id} checked={value === o.id} onChange={() => onValueChange(o.id)} />
            <span className="ds-radio__circle" aria-hidden />
            <span className="ds-radio__label t-label">{o.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p className="ds-field__message ds-field__message--plain t-supporting" id={msgId}>
          {error}
        </p>
      )}
    </div>
  );
}
