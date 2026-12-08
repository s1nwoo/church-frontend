import React, { useCallback, useEffect, useState } from 'react';
import {
  SURVEY_PATH, deleteSurveyResponse, downloadSurveyCsv, errorMessage, fetchSurveyConfig, fetchSurveyResponses,
  fetchSurveySummary, isLoginExpired,
} from './api';
import { birthText, weekdayLabel } from './surveyForm';
import CourseSummaryCard from './CourseSummaryCard';
import DeadlineCard from './DeadlineCard';
import ReviewCard from './ReviewCard';
import ResponseTable from './ResponseTable';
import './classSurvey.css';

const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const formatDateTime = value => (value ? value.slice(0, 16).replace('T', ' ') : '없음');

function saveFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// 두 강좌에서 모두 "가배정 시간에 수강"을 골랐는데 시간이 겹치는 수강생. 반 배정 때 먼저 조정할 대상이다.
function ConflictList({ conflicts }) {
  if (conflicts.length === 0) return null;
  return (
    <section className="cs-card cs-conflicts" aria-labelledby="cs-conflicts-title">
      <h2 id="cs-conflicts-title">시간이 겹치는 수강생 {conflicts.length}명</h2>
      <p className="cs-help">두 강좌 모두 가배정 시간에 수강하겠다고 했지만 반 시간이 겹칩니다.</p>
      <ul>
        {conflicts.map(c => (
          <li key={`${c.childName}|${c.birthDate}`}>
            <strong>{c.childName}</strong> ({birthText(c.birthDate)}): {c.classes.join(' / ')}
          </li>
        ))}
      </ul>
    </section>
  );
}

// 설문 전용 관리자: 집계·응답 목록·CSV. 로그인은 ClassSurveyAdminPage가 맡는다.
export default function ClassSurveyResultsPage({ onLogout, onLoginExpired }) {
  const [summary, setSummary] = useState(null);
  const [config, setConfig] = useState(null);
  const [responses, setResponses] = useState(null);
  const [page, setPage] = useState(0);
  const [reviewOnly, setReviewOnly] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const link = `${window.location.origin}${SURVEY_PATH}`;

  // 토큰이 만료되면(서버 재시작 포함) 로그인 화면으로 돌려보낸다.
  const fail = useCallback((err, fallback) => {
    if (isLoginExpired(err)) onLoginExpired();
    else setError(errorMessage(err, fallback));
  }, [onLoginExpired]);

  const reload = useCallback(() => {
    setError('');
    return Promise.all([fetchSurveySummary(), fetchSurveyConfig(), fetchSurveyResponses(page, reviewOnly)])
      .then(([s, c, r]) => { setSummary(s); setConfig(c); setResponses(r); })
      .catch(err => fail(err, '결과를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'));
  }, [page, reviewOnly, fail]);
  const toggleReview = () => { setReviewOnly(v => !v); setPage(0); };
  useEffect(() => { reload(); }, [reload]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setNotice('설문 주소를 복사했습니다.');
    } catch {
      setNotice('복사하지 못했습니다. 주소 칸을 눌러 직접 복사해 주세요.');
    }
  };
  const download = async () => {
    try {
      saveFile(await downloadSurveyCsv(), `평일강좌_수요조사_${today()}.csv`);
    } catch (err) {
      fail(err, 'CSV를 내려받지 못했습니다. 다시 시도해 주세요.');
    }
  };
  const remove = async item => {
    const courseName = config?.courses.find(c => c.id === item.courseId)?.name || item.courseId;
    const ok = window.confirm(`${item.childName} 수강생(${birthText(item.birthDate)})의 ${courseName} 응답을 삭제할까요?\n삭제하면 집계와 CSV에서 빠지고, 이 수강생이 ${courseName}에 다시 제출할 수 있게 됩니다.`);
    if (!ok) return;
    try {
      await deleteSurveyResponse(item.id);
      setNotice('응답을 삭제했습니다.');
      reload();
    } catch (err) {
      fail(err, '삭제하지 못했습니다. 다시 시도해 주세요.');
    }
  };

  return (
    <main className="cs-root cs-admin">
      <div className="cs-admin-page">
        <div className="cs-admin-head">
          <h1>평일 강좌 수요조사 결과</h1>
          <button type="button" className="cs-button-small" onClick={onLogout}>로그아웃</button>
        </div>
        {error && <p className="cs-error-summary" role="alert">{error}</p>}
        {notice && <p className="cs-notice" role="status">{notice}</p>}
        <section className="cs-card cs-toolbar">
          <div className="cs-field">
            <label htmlFor="cs-link">설문 주소 (보호자께 보낼 링크)</label>
            <input id="cs-link" readOnly value={link} onFocus={e => e.target.select()} />
          </div>
          <div className="cs-actions">
            <button type="button" className="cs-button-small" onClick={copyLink}>주소 복사</button>
            <a className="cs-button-small" href={SURVEY_PATH} target="_blank" rel="noreferrer">설문 열기</a>
            <button type="button" className="cs-button-small" onClick={download}>CSV 내려받기</button>
            <button type="button" className="cs-button-small" onClick={reload}>새로 고침</button>
          </div>
        </section>
        {!summary && !error && <p role="status">결과를 불러오고 있습니다.</p>}
        {summary && (
          <>
            <p className="cs-stats">
              총 응답 <strong>{summary.totalResponses}건</strong>
              {summary.totalStudents != null && <> · 수강생 <strong>{summary.totalStudents}명</strong></>}
              {' · '}마지막 응답 {formatDateTime(summary.lastSubmittedAt)}
              {' · '}{summary.open ? '응답 받는 중' : '마감됨'}
            </p>
            <DeadlineCard closesAt={summary.closesAt} open={summary.open} onFail={fail}
              onChanged={message => { setNotice(message); reload(); }} />
            {summary.totalResponses === 0 && (
              <p className="cs-card">아직 응답이 없습니다. 위 설문 주소를 보호자께 보내 주세요.</p>
            )}
            <ReviewCard reviews={summary.reviews || []} reviewOnly={reviewOnly} onToggle={toggleReview} />
            <ConflictList conflicts={summary.conflicts || []} />
            {summary.courses.map(course => (
              <CourseSummaryCard key={course.courseId} course={course}
                weekdayLabel={code => (config ? weekdayLabel(config, code) : code)} />
            ))}
            <ResponseTable data={responses} config={config} onPage={setPage} onDelete={remove} reviewOnly={reviewOnly} />
          </>
        )}
      </div>
    </main>
  );
}
