import React, { useEffect, useRef, useState } from 'react';
import FieldError from './FieldError';

// 기본 정보는 학생 이름과 회원가입 때 적은 휴대전화 번호 뒷자리 4자리뿐이다. 뒷자리는 같은 이름의 학생을 구분하는 데 쓴다.
// 이름을 다 적고 [다음] 버튼(또는 키보드의 "다음")을 누르거나 칸을 벗어나면, 번호 칸이 이름 칸 "위에" 나타나고
// 바로 입력할 수 있게 된다. 키보드의 "다음" 키를 찾기 어려운 분도 있어 이름 칸 옆에 [다음] 버튼을 둔다.
export default function ApplicantSection({ form, onChange, onNameDone, nameDone, showPhone, errors }) {
  const phoneRef = useRef(null);
  const [askName, setAskName] = useState(false);
  const phoneShown = useRef(showPhone);
  const invalid = name => (errors[name] ? 'true' : undefined);

  // 번호 칸이 처음 나타날 때만 그 칸으로 커서를 옮긴다(휴대폰에서는 숫자 키패드가 바로 열린다).
  useEffect(() => {
    if (showPhone && !phoneShown.current && !form.guardianPhoneLast4) phoneRef.current?.focus();
    phoneShown.current = showPhone;
  }, [showPhone, form.guardianPhoneLast4]);

  const confirmName = () => { if (form.childName.trim()) onNameDone(); };
  // 이름 없이 [다음]을 누르면 무엇을 해야 하는지 알려 준다.
  const pressNext = () => {
    if (form.childName.trim()) onNameDone();
    else setAskName(true);
  };
  // 이름 칸의 Enter는 설문 제출이 아니라 "다음 칸으로"다. 한글 입력 중(조합 중)에 누른 Enter도 같은 뜻으로 받되,
  // 조합 중에는 기본 동작을 막지 않아 마지막 글자가 사라지지 않게 한다.
  const onNameKeyDown = e => {
    if (e.key !== 'Enter') return;
    if (!e.nativeEvent.isComposing) e.preventDefault();
    confirmName();
  };
  const blockEnter = e => { if (e.key === 'Enter') e.preventDefault(); };

  return (
    <section className="cs-card" aria-labelledby="cs-applicant-title">
      <h2 id="cs-applicant-title">기본 정보</h2>
      <p className="cs-help">
        토요일에 수강하는 자녀가 여러 명이면 수강생별로 따로 응답해 주세요.
        한 학생이 토요 강좌를 두 개 이상 듣는다면 강좌마다 따로 응답해 주세요. 같은 강좌는 한 번만 제출할 수 있습니다.
      </p>
      {showPhone && (
        <div className="cs-field cs-field-enter">
          <label htmlFor="cs-guardianPhoneLast4">휴대전화 번호 뒷자리</label>
          {/* 아이 번호로 가입한 보호자도 있어서 "보호자 번호"가 아니라 "회원가입 때 적은 번호"를 강조한다. */}
          <p className="cs-phone-note" id="cs-phone-note">
            <strong className="cs-emphasis">회원가입하실 때</strong> 적었던 휴대전화 번호 마지막 4자리를 적어주세요.
          </p>
          <input id="cs-guardianPhoneLast4" name="guardianPhoneLast4" type="text" inputMode="numeric"
            enterKeyHint="done" autoComplete="off" maxLength={4} placeholder="예: 5678" className="cs-input-short"
            ref={phoneRef} aria-describedby="cs-phone-note" value={form.guardianPhoneLast4}
            aria-invalid={invalid('guardianPhoneLast4')} onKeyDown={blockEnter}
            onChange={e => onChange('guardianPhoneLast4', e.target.value.replace(/\D/g, '').slice(0, 4))} />
          <FieldError messages={errors.guardianPhoneLast4} />
        </div>
      )}
      <div className="cs-field">
        <label htmlFor="cs-childName">학생 이름</label>
        <div className="cs-name-row">
          <input id="cs-childName" name="childName" type="text" autoComplete="off" maxLength={50}
            enterKeyHint="next" data-autofocus value={form.childName} aria-invalid={invalid('childName')}
            aria-describedby={nameDone ? undefined : 'cs-name-help'}
            onChange={e => { setAskName(false); onChange('childName', e.target.value); }}
            onKeyDown={onNameKeyDown} onBlur={confirmName} />
          {!nameDone && <button type="button" className="cs-button cs-name-next" onClick={pressNext}>다음</button>}
        </div>
        {!nameDone && (
          <p className={askName ? 'cs-help cs-help-alert' : 'cs-help'} id="cs-name-help" role={askName ? 'alert' : undefined}>
            {askName ? '학생 이름을 먼저 적어 주세요.' : '이름을 적고 [다음] 버튼을 누르세요.'}
          </p>
        )}
        <FieldError messages={errors.childName} />
      </div>
    </section>
  );
}
