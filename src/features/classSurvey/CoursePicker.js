import React from 'react';
import FieldError from './FieldError';

// 토요일에 수강 중인 강좌 하나를 고른다(택 1). 이 수강생으로 이미 응답한 강좌와, (나이 제한이 켜져 있으면) 나이에 맞는 반이 없는 강좌는
// 회색으로 보여 주되 고를 수 없게 막는다(숨기면 "우리 아이 강좌가 왜 없지?" 하고 헷갈리기 쉽다).
export default function CoursePicker({ config, value, onChange, errors, answered = [], isEligible = () => true }) {
  const noneEligible = !config.courses.some(isEligible);
  return (
    <section className="cs-card" aria-labelledby="cs-courses-title">
      <fieldset>
        <legend id="cs-courses-title" className="cs-legend-title">토요일에 수강 중인 강좌 (택 1)</legend>
        <p className="cs-help">
          현재 수강 중인 토요일 강좌를 선택해 주세요. 두 강좌를 듣고 있다면 강좌마다 따로 응답해 주세요.
          {config.ageLimits && ' 수강생 나이에 맞지 않는 강좌는 고를 수 없습니다.'}
        </p>
        {noneEligible && (
          <p className="cs-help cs-help-alert" role="alert">
            수강생 나이에 맞는 강좌가 없습니다. 생년월일을 다시 확인하시거나 {config.organizer}
            {config.contact && `(${config.contact})`}로 문의해 주세요.
          </p>
        )}
        <div className="cs-options">
          {config.courses.map(course => {
            const done = answered.includes(course.id);
            const ageMismatch = !done && !isEligible(course);
            return (
              <label key={course.id} className={`cs-option${done || ageMismatch ? ' cs-option-done' : ''}`}>
                <input type="radio" name="cs-course" checked={value === course.id} disabled={done || ageMismatch}
                  onChange={() => onChange(course.id)} />
                <span>
                  <strong>{course.name}</strong>
                  {done && <small> (응답 완료)</small>}
                  {ageMismatch && <small> (나이 대상 아님)</small>}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <FieldError messages={errors} />
    </section>
  );
}
