import React, { useEffect, useState } from 'react';
import { birthText, classLabel } from './surveyForm';

const formatDate = value => (value ? value.slice(0, 16).replace('T', ' ') : '');
export const NO_FILTERS = { review: false, course: '', q: '' };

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

// 강좌·확인 필요는 고르는 즉시, 이름은 '찾기'(또는 Enter)를 눌러야 서버에 다시 묻는다.
function ResponseFilters({ courses, filters, onChange }) {
  const [name, setName] = useState(filters.q);
  useEffect(() => { setName(filters.q); }, [filters.q]);
  const active = filters.review || filters.course || filters.q;
  const submit = e => { e.preventDefault(); onChange({ q: name.trim() }); };
  return (
    <form className="cs-filters" role="search" aria-label="응답 찾기" onSubmit={submit}>
      <div className="cs-field">
        <label htmlFor="cs-filter-course">토요 강좌</label>
        <select id="cs-filter-course" value={filters.course} onChange={e => onChange({ course: e.target.value })}>
          <option value="">전체 강좌</option>
          {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div className="cs-field">
        <label htmlFor="cs-filter-name">수강생 이름</label>
        <div className="cs-search">
          <input id="cs-filter-name" type="search" value={name} placeholder="이름 일부"
            onChange={e => setName(e.target.value)} />
          <button type="submit" className="cs-button-small">찾기</button>
        </div>
      </div>
      <label className="cs-check">
        <input type="checkbox" checked={filters.review} onChange={e => onChange({ review: e.target.checked })} />
        확인이 필요한 응답만
      </label>
      {active && (
        <button type="button" className="cs-button-small" onClick={() => onChange(NO_FILTERS)}>조건 지우기</button>
      )}
    </form>
  );
}

function emptyText(filters) {
  if (filters.course || filters.q) return '조건에 맞는 응답이 없습니다.';
  return filters.review ? '확인이 필요한 응답이 없습니다.' : '응답이 없습니다.';
}

export default function ResponseTable({ data, config, filters = NO_FILTERS, onFilters, onPage, onDelete }) {
  if (!data) return null;
  const courseName = id => config?.courses.find(c => c.id === id)?.name || id;
  return (
    <section id="cs-sec-responses" tabIndex={-1} className="cs-card" aria-labelledby="cs-responses-title">
      <h2 id="cs-responses-title">
        {filters.review ? '확인이 필요한 응답' : '응답 목록'} <small>{data.totalElements}건</small>
      </h2>
      {onFilters && <ResponseFilters courses={config?.courses || []} filters={filters} onChange={onFilters} />}
      {data.content.length === 0 ? <p>{emptyText(filters)}</p> : (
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
