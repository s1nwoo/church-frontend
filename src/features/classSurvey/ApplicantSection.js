import React from 'react';
import FieldError from './FieldError';

// 기본 정보는 학생 이름과 회원가입 때 적은 휴대전화 번호 뒷자리 4자리뿐이다. 뒷자리는 같은 이름의 학생을 구분하는 데 쓴다.
export default function ApplicantSection({ form, onChange, errors }) {
  const invalid = name => (errors[name] ? 'true' : undefined);
  return (
    <section className="cs-card" aria-labelledby="cs-applicant-title">
      <h2 id="cs-applicant-title">기본 정보</h2>
      <p className="cs-help">
        토요일에 수강하는 자녀가 여러 명이면 수강생별로 따로 응답해 주세요.
        한 학생이 토요 강좌를 두 개 이상 듣는다면 강좌마다 따로 응답해 주세요. 같은 강좌는 한 번만 제출할 수 있습니다.
      </p>
      <div className="cs-field">
        <label htmlFor="cs-childName">학생 이름</label>
        <input id="cs-childName" name="childName" type="text" autoComplete="off" maxLength={50}
          value={form.childName} aria-invalid={invalid('childName')}
          onChange={e => onChange('childName', e.target.value)} />
        <FieldError messages={errors.childName} />
      </div>
      <div className="cs-field">
        <label htmlFor="cs-guardianPhoneLast4">휴대전화 번호 뒷자리</label>
        {/* 아이 번호로 가입한 보호자도 있어서 "보호자 번호"가 아니라 "회원가입 때 적은 번호"를 강조한다. */}
        <p className="cs-phone-note" id="cs-phone-note">
          <strong className="cs-emphasis">회원가입하실 때</strong> 적었던 휴대전화 번호 마지막 4자리를 적어주세요.
        </p>
        <input id="cs-guardianPhoneLast4" name="guardianPhoneLast4" type="text" inputMode="numeric"
          autoComplete="off" maxLength={4} placeholder="예: 5678" className="cs-input-short"
          aria-describedby="cs-phone-note" value={form.guardianPhoneLast4}
          aria-invalid={invalid('guardianPhoneLast4')}
          onChange={e => onChange('guardianPhoneLast4', e.target.value.replace(/\D/g, '').slice(0, 4))} />
        <FieldError messages={errors.guardianPhoneLast4} />
      </div>
    </section>
  );
}
