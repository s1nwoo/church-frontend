import React from 'react';
import { birthText, classLabel } from './surveyForm';

const formatDate = value => (value ? value.slice(0, 16).replace('T', ' ') : '');

// 응답 한 건의 수강 의향을 한 줄로: 반 이름 / 가능 요일 / 수강 불가.
function answerText(config, item) {
  const course = config?.courses.find(c => c.id === item.courseId);
  if (item.intent === 'ATTEND') {
    const option = course?.classes.find(o => o.id === item.classId);
    return option ? classLabel(config, option) : `(없어진 반) ${item.classId}`;
  }
  const label = config?.intents.find(i => i.code === item.intent)?.label || item.intent;
  if (item.intent !== 'CONDITIONAL') return label;
  const days = item.availableWeekdays
    .map(code => config?.availableWeekdays.find(d => d.code === code)?.label || code).join(', ');
  return `${label}: ${days}`;
}

export default function ResponseTable({ data, config, onPage, onDelete, reviewOnly = false }) {
  if (!data) return null;
  const courseName = id => config?.courses.find(c => c.id === id)?.name || id;
  return (
    <section className="cs-card" aria-labelledby="cs-responses-title">
      <h2 id="cs-responses-title">
        {reviewOnly ? '확인이 필요한 응답' : '응답 목록'} <small>{data.totalElements}건</small>
      </h2>
      {data.content.length === 0 ? <p>{reviewOnly ? '확인이 필요한 응답이 없습니다.' : '응답이 없습니다.'}</p> : (
        <div className="cs-table-wrap">
          <table className="cs-table">
            <thead>
              <tr><th scope="col">수강생</th><th scope="col">생년월일</th><th scope="col">토요 강좌</th>
                <th scope="col">평일 수강 의향</th><th scope="col">제출 시각</th>
                <th scope="col"><span className="cs-sr-only">관리</span></th></tr>
            </thead>
            <tbody>
              {data.content.map(item => (
                <tr key={item.id}>
                  <td>
                    {item.childName}
                    {(item.issues || []).map(issue => (
                      <span key={issue} className="cs-badge cs-badge-over cs-issue">{issue}</span>
                    ))}
                  </td>
                  <td>{birthText(item.birthDate)}</td>
                  <td>{courseName(item.courseId)}</td>
                  <td>
                    {answerText(config, item)}
                    {item.comment && <p className="cs-help">의견: {item.comment}</p>}
                  </td>
                  <td>{formatDate(item.createdAt)}</td>
                  <td>
                    <button type="button" className="cs-button-small cs-danger" onClick={() => onDelete(item)}
                      aria-label={`${item.childName} 수강생 응답 삭제`}>삭제</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data.totalPages > 1 && (
        <nav className="cs-pager" aria-label="응답 목록 페이지">
          <button type="button" className="cs-button-small" disabled={data.page === 0}
            onClick={() => onPage(data.page - 1)}>이전</button>
          <span>{data.page + 1} / {data.totalPages}</span>
          <button type="button" className="cs-button-small" disabled={data.page + 1 >= data.totalPages}
            onClick={() => onPage(data.page + 1)}>다음</button>
        </nav>
      )}
    </section>
  );
}
