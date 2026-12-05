import React from 'react';
import FieldError from './FieldError';

// 교회 홈페이지에 개인정보처리방침이 아직 없어서, 수집 주체·항목·목적·보관 기간을 설문 안에서 직접 알린다.
// 동의하고 다음 단계로 넘어가면 내용은 접어 두고(collapsed) 다시 펼쳐 볼 수 있게 한다.
export default function ConsentSection({ config, checked, onChange, errors, collapsed }) {
  const details = (
    <>
      <dl className="cs-consent">
        <dt>수집하는 곳</dt><dd>{config.organizer}</dd>
        <dt>수집 항목</dt><dd>학생 이름, 회원가입 때 적은 휴대전화 번호 뒷자리 4자리, 수강 중인 강좌와 평일 수강 의향·가능 요일</dd>
        <dt>이용 목적</dt><dd>평일 강좌 반 배정</dd>
        <dt>보관 기간</dt><dd>{config.retentionNotice}</dd>
      </dl>
      <p className="cs-help">동의하지 않으실 수 있습니다. 다만 동의하지 않으시면 설문에 응답하실 수 없습니다.</p>
    </>
  );
  const checkbox = (
    <label className="cs-option cs-option-strong">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span>위 내용을 확인했으며 개인정보 수집·이용에 동의합니다. (필수)</span>
    </label>
  );
  return (
    <section className="cs-card" aria-labelledby="cs-consent-title">
      <h2 id="cs-consent-title">개인정보 수집·이용 동의</h2>
      {collapsed ? (
        <>
          {checkbox}
          <details className="cs-consent-more">
            <summary>동의 내용 다시 보기</summary>
            {details}
          </details>
        </>
      ) : (
        <>
          {details}
          {checkbox}
        </>
      )}
      <FieldError messages={errors} />
    </section>
  );
}
