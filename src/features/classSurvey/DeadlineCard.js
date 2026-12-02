import React, { useEffect, useState } from 'react';
import { updateSurveyClosesAt } from './api';

const toInputValue = value => (value ? value.slice(0, 16) : '');
const formatDateTime = value => value.slice(0, 16).replace('T', ' ');

// 응답 마감 시각을 관리자가 직접 정한다. 지난 시각을 고르면 바로 마감되므로 한 번 더 묻는다.
export default function DeadlineCard({ closesAt, open, onChanged, onFail }) {
  const [value, setValue] = useState(toInputValue(closesAt));
  const [busy, setBusy] = useState(false);
  useEffect(() => { setValue(toInputValue(closesAt)); }, [closesAt]);

  const save = async (next, message) => {
    setBusy(true);
    try {
      await updateSurveyClosesAt(next);
      onChanged(message);
    } catch (err) {
      onFail(err, '마감 시각을 바꾸지 못했습니다. 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  };
  const submit = e => {
    e.preventDefault();
    if (!value) return;
    const past = new Date(value) <= new Date();
    if (past && !window.confirm('지금보다 이른 시각이라 설정하는 즉시 설문이 마감됩니다. 설정할까요?')) return;
    save(value, `마감 시각을 ${formatDateTime(value)}(으)로 설정했습니다.`);
  };
  const clear = () => {
    if (!window.confirm('마감 시각을 지우면 기한 없이 다시 응답을 받습니다. 지울까요?')) return;
    save(null, '마감 시각을 지웠습니다. 기한 없이 응답을 받습니다.');
  };

  return (
    <section className="cs-card" aria-labelledby="cs-deadline-title">
      <h2 id="cs-deadline-title">응답 마감</h2>
      <p className="cs-help" role="status">
        {closesAt ? `마감 시각: ${formatDateTime(closesAt)} · ` : '마감 시각이 정해지지 않았습니다 · '}
        <strong>{open ? '응답 받는 중' : '마감됨'}</strong>
      </p>
      <form className="cs-deadline-form" onSubmit={submit}>
        <div className="cs-field">
          <label htmlFor="cs-closes-at">마감 날짜·시간</label>
          <input id="cs-closes-at" type="datetime-local" value={value} onChange={e => setValue(e.target.value)} />
        </div>
        <button type="submit" className="cs-button" disabled={busy || !value}>마감 시각 설정</button>
        {closesAt && (
          <button type="button" className="cs-button-small" disabled={busy} onClick={clear}>마감 해제</button>
        )}
      </form>
    </section>
  );
}
