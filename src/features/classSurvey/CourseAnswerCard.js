import React from 'react';
import FieldError from './FieldError';
import { CONDITIONAL, DECLINE, classLabel } from './surveyForm';

// 고른 강좌의 가배정 반 중 하나 / 다른 요일이면 가능(+요일) / 평일 불가 중 하나를 고른다.
// 학생 나이에 맞지 않는 반은 회색으로 보여 주되 고를 수 없게 막는다. "다른 요일"·"평일 불가"는 나이와 관계없다.
export default function CourseAnswerCard({ config, course, form, onChange, errors, isEligible = () => true }) {
  const intentLabel = code => config.intents.find(i => i.code === code)?.label || code;
  const toggleWeekday = code => onChange('availableWeekdays', form.availableWeekdays.includes(code)
    ? form.availableWeekdays.filter(c => c !== code) : [...form.availableWeekdays, code]);
  const option = (value, label, disabled = false) => (
    <label className={`cs-option${disabled ? ' cs-option-done' : ''}`}>
      <input type="radio" name="cs-choice" checked={form.choice === value} disabled={disabled}
        onChange={() => onChange('choice', value)} />
      <span>{label}{disabled && <small> (나이 대상 아님)</small>}</span>
    </label>
  );
  return (
    <section className="cs-card cs-course" aria-labelledby="cs-choice-title">
      <fieldset>
        <legend id="cs-choice-title" className="cs-legend-title">{course.name} 평일 수강 의향</legend>
        <p className="cs-help">
          아래 가배정 시간 중 수강 의향이 있는 강좌를 선택해 주세요. 학생 나이에 맞지 않는 반은 고를 수 없습니다.
        </p>
        {course.classes.map(o => (
          <React.Fragment key={o.id}>{option(o.id, classLabel(config, o), !isEligible(o))}</React.Fragment>
        ))}
        {option(CONDITIONAL, intentLabel(CONDITIONAL))}
        {form.choice === CONDITIONAL && (
          <fieldset className="cs-weekdays">
            <legend>수강할 수 있는 요일 (하나 이상)</legend>
            <div className="cs-chips">
              {config.availableWeekdays.map(day => (
                <label key={day.code} className="cs-chip">
                  <input type="checkbox" checked={form.availableWeekdays.includes(day.code)}
                    onChange={() => toggleWeekday(day.code)} />
                  <span>{day.label}</span>
                </label>
              ))}
            </div>
            <FieldError messages={errors.availableWeekdays} />
          </fieldset>
        )}
        {option(DECLINE, intentLabel(DECLINE))}
      </fieldset>
      <FieldError messages={errors.intent} />
    </section>
  );
}
