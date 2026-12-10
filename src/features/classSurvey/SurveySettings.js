import React from 'react';
import { SURVEY_PATH } from './api';
import DeadlineCard from './DeadlineCard';

const formatDateTime = value => value.slice(0, 16).replace('T', ' ');

// 설문 주소와 마감 시각은 처음과 마감 때만 만지므로 접어 둔다. 응답이 하나도 없을 때는 주소를 보내야 하니 펼쳐 둔다.
export default function SurveySettings({ summary, link, onCopy, onChanged, onFail }) {
  const state = summary
    ? `${summary.open ? '응답 받는 중' : '마감됨'} · ${summary.closesAt ? `마감 ${formatDateTime(summary.closesAt)}` : '마감 시각 없음'}`
    : '';
  return (
    <details className="cs-card cs-settings" open={summary?.totalResponses === 0}>
      <summary>설문 주소·마감 설정 {state && <small>{state}</small>}</summary>
      <div className="cs-field">
        <label htmlFor="cs-link">설문 주소 (보호자께 보낼 링크)</label>
        <input id="cs-link" readOnly value={link} onFocus={e => e.target.select()} />
      </div>
      <div className="cs-actions">
        <button type="button" className="cs-button-small" onClick={onCopy}>주소 복사</button>
        <a className="cs-button-small" href={SURVEY_PATH} target="_blank" rel="noreferrer">설문 열기</a>
      </div>
      {summary && <DeadlineCard closesAt={summary.closesAt} open={summary.open} onFail={onFail} onChanged={onChanged} />}
    </details>
  );
}
