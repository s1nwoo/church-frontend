import React from 'react';
import FieldError from './FieldError';

// 토요일에 수강 중인 강좌 하나를 고른다(택 1). 이 학생으로 이미 응답한 강좌는 다시 고를 수 없게 막는다.
export default function CoursePicker({ config, value, onChange, errors, answered = [] }) {
  return (
    <section className="cs-card" aria-labelledby="cs-courses-title">
      <fieldset>
        <legend id="cs-courses-title" className="cs-legend-title">토요일에 수강 중인 강좌 (택 1)</legend>
        <p className="cs-help">
          현재 수강 중인 토요일 강좌를 선택해 주세요. 두 강좌 이상 듣고 있다면 강좌마다 따로 응답해 주세요.
        </p>
        <div className="cs-options">
          {config.courses.map(course => {
            const done = answered.includes(course.id);
            return (
              <label key={course.id} className={`cs-option${done ? ' cs-option-done' : ''}`}>
                <input type="radio" name="cs-course" checked={value === course.id} disabled={done}
                  onChange={() => onChange(course.id)} />
                <span><strong>{course.name}</strong>{done && <small> (응답 완료)</small>}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <FieldError messages={errors} />
    </section>
  );
}
