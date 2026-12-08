import React, { useEffect, useRef, useState } from 'react';
import FieldError from './FieldError';
import { ageOn, parseBirthDate } from './surveyForm';

// 기본 정보는 수강생 이름과 생년월일 6자리뿐이다. 생년월일은 같은 이름의 학생을 구분하고, 나이에 맞는 반만 고르게 하는 데 쓴다.
// 이름을 다 적고 [다음] 버튼(또는 키보드의 "다음")을 누르거나 칸을 벗어나면, 생년월일 칸이 이름 칸 "위에" 나타나고
// 바로 입력할 수 있게 된다. 키보드의 "다음" 키를 찾기 어려운 분도 있어 이름 칸 옆에 [다음] 버튼을 둔다.
export default function ApplicantSection({ form, onChange, onNameDone, nameDone, showBirth, maxCourses, errors }) {
  const birthRef = useRef(null);
  const [askName, setAskName] = useState(false);
  const birthShown = useRef(showBirth);
  const invalid = name => (errors[name] ? 'true' : undefined);

  // 생년월일 칸이 처음 나타날 때만 그 칸으로 커서를 옮긴다(휴대폰에서는 숫자 키패드가 바로 열린다).
  useEffect(() => {
    if (showBirth && !birthShown.current && !form.birthDate) birthRef.current?.focus();
    birthShown.current = showBirth;
  }, [showBirth, form.birthDate]);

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
      <ol className="cs-help cs-help-list">
        <li>토요일에 수강하는 자녀가 여러 명이면 수강생별로 따로 응답해 주세요.</li>
        <li>한 수강생이 토요 강좌를 두 개 듣는다면 강좌마다 따로 응답해 주세요.</li>
        <li>한 수강생은 강좌 {maxCourses}개까지, 같은 강좌는 한 번만 응답할 수 있습니다.</li>
      </ol>
      {showBirth && <BirthDateField form={form} onChange={onChange} inputRef={birthRef} onKeyDown={blockEnter}
        invalid={invalid('birthDate')} errors={errors.birthDate} />}
      <div className="cs-field">
        <label htmlFor="cs-childName">수강생 이름</label>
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
            {askName ? '수강생 이름을 먼저 적어 주세요.' : '이름을 적고 [다음] 버튼을 누르세요.'}
          </p>
        )}
        <FieldError messages={errors.childName} />
      </div>
    </section>
  );
}

// 생년월일 6자리. 다 적으면 "2020년 3월 15일생 · 만 6세"로 읽은 결과를 보여 줘 보호자가 바로 확인할 수 있게 한다.
function BirthDateField({ form, onChange, inputRef, onKeyDown, invalid, errors }) {
  const birth = parseBirthDate(form.birthDate);
  const complete = form.birthDate.length === 6;
  return (
    <div className="cs-field cs-field-enter">
      <label htmlFor="cs-birthDate">생년월일 6자리</label>
      <p className="cs-help" id="cs-birth-help">예: 2020년 3월 15일생 → 200315</p>
      <input id="cs-birthDate" name="birthDate" type="text" inputMode="numeric" enterKeyHint="done"
        autoComplete="off" maxLength={6} placeholder="예: 200315" className="cs-input-short cs-input-birth"
        ref={inputRef} aria-describedby="cs-birth-help cs-birth-result" value={form.birthDate}
        aria-invalid={invalid || (complete && !birth ? 'true' : undefined)} onKeyDown={onKeyDown}
        onChange={e => onChange('birthDate', e.target.value.replace(/\D/g, '').slice(0, 6))} />
      <p id="cs-birth-result" className={birth ? 'cs-birth-ok' : 'cs-help-alert'} aria-live="polite">
        {birth && `${birth.year}년 ${birth.month}월 ${birth.day}일생 · 만 ${ageOn(birth)}세`}
        {complete && !birth && '없는 날짜입니다. 생년월일을 다시 확인해 주세요.'}
      </p>
      <FieldError messages={errors} />
    </div>
  );
}
