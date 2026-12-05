import React from 'react';
import FieldError from './FieldError';
import { CONDITIONAL, DECLINE, classLabel } from './surveyForm';

// 강좌별로 가배정 반 옆에 빨간 글씨로 덧붙이는 안내. 서버 설정에는 서식 없는 글자만 담기므로 화면에서 붙인다.
// 영어동요는 반마다 대상 연령이 나중에 바뀔 수 있어 시간만 보고 고르도록 알린다.
const CLASS_NOTES = {
  'english-nursery': '연령 : 추후 변동사항 있음, 시간만 보고 선택해 주세요',
};

// 고른 강좌의 가배정 반 중 하나 / 다른 요일이면 가능(+요일) / 평일 불가 중 하나를 고른다.
export default function CourseAnswerCard({ config, course, form, onChange, errors }) {
  const intentLabel = code => config.intents.find(i => i.code === code)?.label || code;
  const toggleWeekday = code => onChange('availableWeekdays', form.availableWeekdays.includes(code)
    ? form.availableWeekdays.filter(c => c !== code) : [...form.availableWeekdays, code]);
  const classNote = CLASS_NOTES[course.id];
  const option = (value, label, note) => (
    <label className="cs-option">
      <input type="radio" name="cs-choice" checked={form.choice === value} onChange={() => onChange('choice', value)} />
      <span>{label}{note && <> <span className="cs-class-note">{note}</span></>}</span>
    </label>
  );
  return (
    <section className="cs-card cs-course" aria-labelledby="cs-choice-title">
      <fieldset>
        <legend id="cs-choice-title" className="cs-legend-title">{course.name} 평일 수강 의향</legend>
        <p className="cs-help">아래 가배정 시간 중 수강 의향이 있는 강좌를 선택해 주세요.</p>
        {course.classes.map(o => <React.Fragment key={o.id}>{option(o.id, classLabel(config, o), classNote)}</React.Fragment>)}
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
