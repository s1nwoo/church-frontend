import React from 'react';

// 반별 수강 희망 인원으로 개설 여부를 가늠한다. 색만으로 구분하지 않도록 글자로도 적는다.
function DemandBadge({ demand }) {
  if (demand.applicants === 0) return <span className="cs-badge cs-badge-empty">희망자 없음</span>;
  if (demand.capacity && demand.applicants > demand.capacity) {
    return <span className="cs-badge cs-badge-over">정원 초과</span>;
  }
  return <span className="cs-badge cs-badge-ok">희망자 있음</span>;
}

// 반 대상 나이: 설문 화면의 "/ 만 a~b세" 표기와 같은 기준.
const ageText = ({ minAge, maxAge }) => {
  if (minAge != null && maxAge != null) return `만 ${minAge}~${maxAge}세`;
  if (minAge != null) return `만 ${minAge}세 이상`;
  if (maxAge != null) return `만 ${maxAge}세 이하`;
  return '제한 없음';
};

// 희망 인원 막대: 정원이 있으면 정원 대비, 없으면 이 강좌에서 가장 많은 반 대비 길이. 숫자는 옆에 글자로 적는다.
function DemandMeter({ demand, scale }) {
  const base = demand.capacity || scale;
  const width = Math.min(100, Math.round((demand.applicants / base) * 100));
  const over = demand.capacity && demand.applicants > demand.capacity;
  return (
    <span className="cs-meter" aria-hidden="true">
      <span className={over ? 'cs-meter-over' : undefined} style={{ width: `${width}%` }} />
    </span>
  );
}

export default function CourseSummaryCard({ course, weekdayLabel }) {
  const titleId = `cs-summary-${course.courseId}`;
  const availability = course.availability.filter(day => day.count > 0);
  const scale = Math.max(1, ...course.classes.map(demand => demand.applicants));
  return (
    <section id={`cs-course-${course.courseId}`} tabIndex={-1} className="cs-card cs-summary" aria-labelledby={titleId}>
      <h2 id={titleId}>{course.name} <small>응답 {course.respondents}명</small></h2>
      <ul className="cs-intent-counts">
        <li>가배정 시간에 수강 <strong>{course.attend}</strong></li>
        <li>다른 요일/시간이면 가능 <strong>{course.conditional}</strong></li>
        <li>평일 수강 불가 <strong>{course.decline}</strong></li>
      </ul>
      <div className="cs-table-wrap">
        <table className="cs-table">
          <caption className="cs-sr-only">{course.name} 가배정 반별 수강 희망 인원</caption>
          <thead>
            <tr><th scope="col">가배정 반</th><th scope="col">요일·시간</th><th scope="col">대상 나이</th><th scope="col">장소</th>
              <th scope="col">희망 인원</th><th scope="col">판단</th></tr>
          </thead>
          <tbody>
            {course.classes.map(demand => (
              <tr key={demand.classId}>
                <td>{demand.name}</td>
                <td>({weekdayLabel(demand.weekday)}) {demand.startTime}~{demand.endTime}</td>
                <td>{ageText(demand)}</td>
                <td>{demand.room}</td>
                <td className="cs-demand-cell">
                  <span>{demand.applicants}{demand.capacity ? ` / 정원 ${demand.capacity}` : ''}</span>
                  <DemandMeter demand={demand} scale={scale} />
                </td>
                <td><DemandBadge demand={demand} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {availability.length > 0 && (
        <div>
          <p className="cs-schedule-title">"다른 요일/시간이면 가능"이라고 한 수강생들의 가능 요일</p>
          <ul className="cs-tally">
            {availability.map(day => <li key={day.code}>{day.label} <strong>{day.count}명</strong></li>)}
          </ul>
        </div>
      )}
    </section>
  );
}
