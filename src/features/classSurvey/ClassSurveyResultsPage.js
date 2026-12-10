import React, { useCallback, useEffect, useState } from 'react';
import {
  SURVEY_PATH, deleteSurveyResponse, downloadSurveyExcel, errorMessage, fetchSurveyConfig, fetchSurveyResponses,
  fetchSurveySummary, isLoginExpired,
} from './api';
import { birthText, weekdayLabel } from './surveyForm';
import CourseOverview from './CourseOverview';
import CourseSummaryCard from './CourseSummaryCard';
import DashboardKpis from './DashboardKpis';
import ReviewCard from './ReviewCard';
import ResponseTable, { NO_FILTERS } from './ResponseTable';
import SectionNav, { scrollToSection } from './SectionNav';
import SurveySettings from './SurveySettings';
import './classSurvey.css';

const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const clock = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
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

// 정리할 응답·시간 겹침을 나란히 둔다. 둘 다 없으면 없다는 사실을 한 줄로 알려 준다.
function TodoArea({ summary, reviewOnly, onToggleReview }) {
  const reviews = summary.reviews || [];
  const conflicts = summary.conflicts || [];
  const nothing = reviews.length === 0 && conflicts.length === 0 && !reviewOnly;
  return (
    <div id="cs-sec-review" tabIndex={-1} className="cs-todo">
      {nothing ? (
        <p className="cs-card cs-all-clear">확인이 필요한 응답과 시간이 겹치는 수강생이 없습니다.</p>
      ) : (
        <>
          <ReviewCard reviews={reviews} reviewOnly={reviewOnly} onToggle={onToggleReview} />
          <ConflictList conflicts={conflicts} />
        </>
      )}
    </div>
  );
}

// 설문 전용 관리자 대시보드: 숫자 요약 → 강좌 비교 → 할 일 → 강좌별 자세히 → 응답 목록. 로그인은 ClassSurveyAdminPage가 맡는다.
export default function ClassSurveyResultsPage({ onLogout, onLoginExpired }) {
  const [summary, setSummary] = useState(null);
  const [config, setConfig] = useState(null);
  const [responses, setResponses] = useState(null);
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [loadedAt, setLoadedAt] = useState('');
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
    return Promise.all([fetchSurveySummary(), fetchSurveyConfig(), fetchSurveyResponses(page, filters)])
      .then(([s, c, r]) => { setSummary(s); setConfig(c); setResponses(r); setLoadedAt(clock()); })
      .catch(err => fail(err, '결과를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'));
  }, [page, filters, fail]);
  useEffect(() => { reload(); }, [reload]);

  const changeFilters = next => { setFilters(current => ({ ...current, ...next })); setPage(0); };
  const toggleReview = () => {
    const turningOn = !filters.review;
    changeFilters({ review: turningOn });
    if (turningOn) scrollToSection('cs-sec-responses');
  };
  const showCourse = courseId => { changeFilters({ course: courseId }); scrollToSection('cs-sec-responses'); };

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
      saveFile(await downloadSurveyExcel(), `평일강좌_수요조사_${today()}.xlsx`);
    } catch (err) {
      fail(err, '엑셀 파일을 내려받지 못했습니다. 다시 시도해 주세요.');
    }
  };
  const remove = async item => {
    const courseName = config?.courses.find(c => c.id === item.courseId)?.name || item.courseId;
    const ok = window.confirm(`${item.childName} 수강생(${birthText(item.birthDate)})의 ${courseName} 응답을 삭제할까요?\n삭제하면 집계와 엑셀 파일에서 빠지고, 이 수강생이 ${courseName}에 다시 제출할 수 있게 됩니다.`);
    if (!ok) return;
    try {
      await deleteSurveyResponse(item.id);
      setNotice('응답을 삭제했습니다.');
      reload();
    } catch (err) {
      fail(err, '삭제하지 못했습니다. 다시 시도해 주세요.');
    }
  };

  const reviewCount = (summary?.reviews || []).reduce((sum, r) => sum + r.count, 0);
  return (
    <main className="cs-root cs-admin">
      <div className="cs-admin-page">
        <header className="cs-admin-head">
          <div>
            <h1>평일 강좌 수요조사 결과</h1>
            {summary && (
              <p className="cs-admin-meta">
                마지막 응답 {formatDateTime(summary.lastSubmittedAt)}{loadedAt && ` · ${loadedAt}에 불러옴`}
              </p>
            )}
          </div>
          <div className="cs-actions cs-head-actions">
            <button type="button" className="cs-button-small" onClick={download}>엑셀 다운로드</button>
            <button type="button" className="cs-button-small" onClick={reload}>새로 고침</button>
            <button type="button" className="cs-button-small" onClick={onLogout}>로그아웃</button>
          </div>
        </header>
        {error && <p className="cs-error-summary" role="alert">{error}</p>}
        {notice && <p className="cs-notice" role="status">{notice}</p>}
        {summary && <SectionNav reviewCount={reviewCount} />}
        <SurveySettings summary={summary} link={link} onCopy={copyLink} onFail={fail}
          onChanged={message => { setNotice(message); reload(); }} />
        {!summary && !error && <p role="status">결과를 불러오고 있습니다.</p>}
        {summary && (
          <>
            <DashboardKpis summary={summary} />
            {summary.totalResponses === 0 && (
              <p className="cs-card">아직 응답이 없습니다. 위 설문 주소를 보호자께 보내 주세요.</p>
            )}
            <CourseOverview courses={summary.courses} onShowResponses={showCourse} />
            <TodoArea summary={summary} reviewOnly={filters.review} onToggleReview={toggleReview} />
            {/* 반별 표는 열이 많아 2열로 놓으면 글자가 줄바꿈되므로 강좌 카드는 한 줄에 하나씩 둔다. */}
            {summary.courses.map(course => (
              <CourseSummaryCard key={course.courseId} course={course}
                weekdayLabel={code => (config ? weekdayLabel(config, code) : code)} />
            ))}
            <ResponseTable data={responses} config={config} filters={filters} onFilters={changeFilters}
              onPage={setPage} onDelete={remove} />
          </>
        )}
      </div>
    </main>
  );
}
