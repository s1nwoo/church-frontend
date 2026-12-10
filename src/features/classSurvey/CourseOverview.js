import React from 'react';
import { SectionLink } from './SectionNav';

// 막대 조각 순서와 색. 색만으로 구분하지 않도록 막대 아래에 숫자를 글자로 함께 적는다.
const SEGMENTS = [
  { key: 'attend', label: '가배정 시간에 수강', className: 'cs-seg-attend' },
  { key: 'conditional', label: '다른 요일/시간이면 가능', className: 'cs-seg-conditional' },
  { key: 'decline', label: '평일 수강 불가', className: 'cs-seg-decline' },
];

const topClass = course => course.classes.reduce(
  (best, demand) => (demand.applicants > (best?.applicants ?? 0) ? demand : best), null);

// 강좌마다 응답 수와 평일 수강 의향 비율을 한 표로 견준다. 자세한 반별 숫자는 아래 강좌 카드에 있다.
export default function CourseOverview({ courses, onShowResponses }) {
  return (
    <section id="cs-sec-courses" tabIndex={-1} className="cs-card" aria-labelledby="cs-overview-title">
      <h2 id="cs-overview-title">강좌별 한눈 비교</h2>
      <p className="cs-help">막대 길이는 강좌마다 응답한 수강생 전체를 100으로 본 비율입니다.</p>
      <ul className="cs-legend" aria-hidden="true">
        {SEGMENTS.map(s => <li key={s.key}><span className={`cs-swatch ${s.className}`} />{s.label}</li>)}
      </ul>
      <div className="cs-table-wrap">
        <table className="cs-table cs-overview">
          <caption className="cs-sr-only">강좌별 응답 수와 평일 수강 의향</caption>
          <thead>
            <tr><th scope="col">강좌</th><th scope="col">응답</th><th scope="col">평일 수강 의향</th>
              <th scope="col">희망이 가장 많은 반</th><th scope="col"><span className="cs-sr-only">응답 목록</span></th></tr>
          </thead>
          <tbody>
            {courses.map(course => {
              const top = topClass(course);
              return (
                <tr key={course.courseId}>
                  <th scope="row"><SectionLink id={`cs-course-${course.courseId}`}>{course.name}</SectionLink></th>
                  <td className="cs-num">{course.respondents}명</td>
                  <td className="cs-stack-cell">
                    <div className="cs-stack" aria-hidden="true">
                      {SEGMENTS.filter(s => course[s.key] > 0).map(s => (
                        <span key={s.key} className={s.className} style={{ flexGrow: course[s.key] }} />
                      ))}
                    </div>
                    <p className="cs-stack-text">
                      가배정 수강 <strong>{course.attend}</strong> · 다른 요일 가능 <strong>{course.conditional}</strong>
                      {' · '}수강 불가 <strong>{course.decline}</strong>
                    </p>
                  </td>
                  <td>{top ? <>{top.name} <strong>{top.applicants}명</strong></> : <span className="cs-muted">아직 없음</span>}</td>
                  <td>
                    <button type="button" className="cs-button-small" disabled={course.respondents === 0}
                      onClick={() => onShowResponses(course.courseId)} aria-label={`${course.name} 응답만 보기`}>응답 보기</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
