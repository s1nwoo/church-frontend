import React, { useCallback, useEffect, useRef, useState } from 'react';
import { errorMessage, fetchSurveyConfig, submitSurvey } from './api';
import {
  STEPS, answeredCourseIds, buildPayload, groupFieldErrors, initialForm, nextChildForm, openStepCount, sameChildForm,
  selectedCourse, studentKey, parseBirthDate, courseEligible, classEligible,
} from './surveyForm';
import ApplicantSection from './ApplicantSection';
import ConsentSection from './ConsentSection';
import CourseAnswerCard from './CourseAnswerCard';
import CoursePicker from './CoursePicker';
import FieldError from './FieldError';
import './classSurvey.css';

const NO_ERROR = { message: '', fields: {}, list: [] };

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const formatDateTime = value => {
  const d = new Date(value);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

// 토요 강좌 평일 전환 수요조사. 교회 머리말·꼬리말 없이 링크로만 연다. → church/docs/class-survey.md
export default function ClassSurveyPage() {
  const [config, setConfig] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  // 이 화면에서 응답했거나 서버가 이미 있다고 알려 준 학생·강좌. 다른 강좌를 이어서 응답할 때 다시 고르지 않게 한다.
  const [answered, setAnswered] = useState([]);
  const [error, setError] = useState(NO_ERROR);
  const errorRef = useRef(null);
  const topRef = useRef(null);
  // 이름 칸에서 "다음"을 눌렀거나 칸을 벗어났는지. 이름은 한 글자만 쳐도 비어 있지 않으므로 이 신호로 입력이 끝났음을 안다.
  const [nameConfirmed, setNameConfirmed] = useState(false);
  // 한 번 열린 단계는 앞 답을 고쳐도 닫지 않는다(가장 멀리 간 단계 수).
  const [reached, setReached] = useState(1);
  const stepRefs = useRef({});
  const prevShown = useRef(null);
  const progressRef = useRef(null);
  const shown = Math.max(reached, openStepCount(form, nameConfirmed));
  useEffect(() => { setReached(r => Math.max(r, shown)); }, [shown]);

  // 새 단계가 열리면 진행 막대가 화면 맨 위에 오도록 옮긴다. 새 단계는 늘 진행 막대 바로 아래에 있다.
  // 커서도 새 단계로 옮긴다. 처음 화면을 열 때는 움직이지 않는다.
  useEffect(() => {
    if (!config || result) return;
    if (prevShown.current === null) { prevShown.current = shown; return; }
    if (shown <= prevShown.current) { prevShown.current = shown; return; }
    prevShown.current = shown;
    const step = stepRefs.current[STEPS[shown - 1]];
    if (!step) return;
    progressRef.current?.scrollIntoView?.({ block: 'start', behavior: reducedMotion() ? 'auto' : 'smooth' });
    // 이름처럼 바로 적을 칸이 있으면 그 칸으로, 고르는 단계면 단계 자체로 옮겨 휴대폰 키보드를 닫는다.
    const target = step.querySelector('[data-autofocus]') || step;
    target.focus({ preventScroll: true });
  }, [shown, config, result]);

  const load = useCallback(() => {
    setLoadError('');
    fetchSurveyConfig().then(setConfig)
      .catch(err => setLoadError(errorMessage(err, '설문을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.')));
  }, []);
  useEffect(() => { load(); }, [load]);
  // 교회 기능이 아니므로 브라우저 탭에도 교회 이름 대신 설문 제목을 보여 준다.
  useEffect(() => {
    if (!config) return undefined;
    const previous = document.title;
    document.title = config.title;
    return () => { document.title = previous; };
  }, [config]);

  const update = (field, value) => setForm(f => ({ ...f, [field]: value }));
  // 강좌를 바꾸면 앞 강좌의 반 선택은 맞지 않으므로 지운다.
  const chooseCourse = courseId => setForm(f => ({ ...f, courseId, choice: '', availableWeekdays: [] }));

  const submit = async e => {
    e.preventDefault();
    if (submitting || shown < STEPS.length) return;
    const payload = buildPayload(form);
    const answeredKey = `${studentKey(form)}|${form.courseId}`;
    const markAnswered = () => setAnswered(list => (list.includes(answeredKey) ? list : [...list, answeredKey]));
    setSubmitting(true);
    setError(NO_ERROR);
    try {
      await submitSurvey(payload);
      markAnswered();
      setResult(true);
      topRef.current?.scrollIntoView?.();
    } catch (err) {
      const data = err.response?.data;
      if (data?.code === 'SURVEY_CLOSED') setConfig(c => ({ ...c, open: false }));
      // 같은 학생이 이 강좌로 이미 냈으면 서버 안내(기관 문의처 포함)를 위에 보여 주고 강좌 칸을 표시한다.
      const isDuplicate = data?.code === 'ALREADY_SUBMITTED';
      if (isDuplicate) markAnswered();
      // 한 학생이 강좌 2개를 이미 냈으면(TOO_MANY_COURSES) 서버 안내를 위에 보여 주고 강좌 칸에도 짧게 알린다.
      const tooMany = data?.code === 'TOO_MANY_COURSES';
      const duplicate = isDuplicate ? { courseId: ['이 수강생은 이 강좌에 이미 응답했습니다.'] }
        : tooMany ? { courseId: [`한 수강생은 강좌 ${config.maxCoursesPerChild ?? 2}개까지 응답할 수 있습니다.`] } : {};
      setError({
        message: errorMessage(err, '제출하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.'),
        fields: { ...groupFieldErrors(data?.errors), ...duplicate },
        list: (data?.errors || []).map(fieldError => fieldError.message),
      });
      setTimeout(() => errorRef.current?.focus(), 0);
    } finally {
      setSubmitting(false);
    }
  };

  // 같은 학생으로 이어 가면 이름을 이미 확정한 것으로 보고 강좌 단계부터 연다.
  const restart = (makeForm, keepName) => {
    const next = makeForm(form);
    setForm(next);
    setNameConfirmed(keepName);
    setReached(openStepCount(next, keepName));
    prevShown.current = 0;
    setResult(null);
    setError(NO_ERROR);
  };

  if (loadError) {
    return <Shell><section className="cs-card" role="alert"><p>{loadError}</p>
      <button type="button" className="cs-button" onClick={load}>다시 불러오기</button></section></Shell>;
  }
  if (!config) return <Shell><p className="cs-card" role="status">설문을 불러오고 있습니다.</p></Shell>;

  // 동의에 체크하면 안내(제목·소개·문의처)를 모두 접어 진행 막대와 지금 답할 단계가 화면 맨 위에 오게 한다.
  // 제목은 화면 읽기 프로그램용으로만 남긴다.
  const header = config.open && form.consent ? (
    <header ref={topRef}><h1 className="cs-sr-only">{config.title}</h1></header>
  ) : (
    <header className="cs-header" ref={topRef}>
      <p className="cs-eyebrow">{config.organizer}</p>
      <h1>{config.title}</h1>
      <SurveyIntro />
      {config.closesAt && <p className="cs-deadline">응답 마감: {formatDateTime(config.closesAt)}</p>}
      {config.contact && (
        <p className="cs-contact">문의: {config.organizer} <a href={`tel:${config.contact.replace(/\D/g, '')}`}>{config.contact}</a></p>
      )}
    </header>
  );
  if (!config.open) {
    return <Shell>{header}<section className="cs-card" role="status"><h2>설문이 마감되었습니다</h2>
      <p>응답해 주신 모든 분께 감사드립니다.</p></section></Shell>;
  }
  const answeredIds = answeredCourseIds(answered, form);
  // 나이 제한(config.ageLimits)이 꺼져 있으면 생년월일은 받기만 하고 강좌·반을 나이로 막지 않는다.
  const birth = config.ageLimits ? parseBirthDate(form.birthDate) : null;
  const eligibleCourse = c => !birth || courseEligible(config, c, birth);
  if (result) {
    // 한 학생은 강좌 maxCoursesPerChild개까지 응답한다. 다 채웠거나 나이에 맞는 강좌가 더 없으면 이어 갈 버튼을 숨긴다.
    const hasMoreCourses = answeredIds.length < (config.maxCoursesPerChild ?? Infinity)
      && config.courses.some(c => !answeredIds.includes(c.id) && eligibleCourse(c));
    const justAnswered = selectedCourse(config, form)?.name;
    return (
      <Shell>{header}
        <section className="cs-card cs-done" role="status">
          <h2>응답이 접수되었습니다. ({form.childName.trim()} | {justAnswered})</h2>
          {/* 강좌를 여러 개 듣는 학생이 나머지 강좌를 빠뜨리지 않도록 제목과 같은 크기의 빨간 글씨로 알린다. */}
          {hasMoreCourses && (
            <p className="cs-done-alert">
              강좌를 2개 이상 듣는다면 [이 수강생의 다른 토요 강좌도 응답하기] 버튼을 클릭해 주세요!
            </p>
          )}
          <div className="cs-done-actions">
            {hasMoreCourses && (
              <button type="button" className="cs-button" onClick={() => restart(sameChildForm, true)}>
                이 수강생의 다른 토요 강좌도 응답하기
              </button>
            )}
            <button type="button" className={hasMoreCourses ? 'cs-button cs-button-secondary' : 'cs-button'}
              onClick={() => restart(nextChildForm, false)}>다른 자녀도 응답하기</button>
          </div>
        </section>
      </Shell>
    );
  }

  const course = selectedCourse(config, form);
  const sections = {
    consent: (
      <ConsentSection config={config} checked={form.consent} onChange={v => update('consent', v)}
        errors={error.fields.consent} collapsed={shown > 1} />
    ),
    applicant: (
      <ApplicantSection form={form} onChange={update} onNameDone={() => setNameConfirmed(true)} nameDone={nameConfirmed}
        showBirth={nameConfirmed || form.birthDate !== ''} maxCourses={config.maxCoursesPerChild ?? 2}
        errors={error.fields} />
    ),
    course: (
      <CoursePicker config={config} value={form.courseId} onChange={chooseCourse} errors={error.fields.courseId}
        answered={answeredIds.filter(id => id !== form.courseId)} isEligible={eligibleCourse} />
    ),
    intent: course && (
      <CourseAnswerCard config={config} course={course} form={form} onChange={update} errors={error.fields}
        isEligible={option => !birth || classEligible(config, course, option, birth)} />
    ),
    finish: (
      <section className="cs-card" aria-labelledby="cs-finish-title">
        <h2 id="cs-finish-title">마지막으로 확인해 주세요</h2>
        <div className="cs-field">
          <label htmlFor="cs-comment">기타 의견 (선택)</label>
          <textarea id="cs-comment" rows={3} maxLength={1000} value={form.comment}
            onChange={e => update('comment', e.target.value)} />
        </div>
        {error.message && (
          <div className="cs-error-summary" role="alert" tabIndex={-1} ref={errorRef}>
            <p>{error.message}</p>
            <FieldError messages={error.list} />
          </div>
        )}
        <button type="submit" className="cs-button cs-submit" disabled={submitting}>
          {submitting ? '제출하고 있습니다…' : '응답 제출하기'}
        </button>
      </section>
    ),
  };
  // 열린 단계를 거꾸로 그려 지금 답할 단계가 늘 맨 위(머리말 바로 아래)에 오고, 이미 답한 단계는 아래로 쌓이게 한다.
  const openSteps = STEPS.slice(0, shown).filter(step => sections[step]).reverse();
  return (
    <Shell>
      {header}
      <form onSubmit={submit} noValidate>
        <p className="cs-progress" aria-live="polite" ref={progressRef}>
          <span>{STEPS.length}단계 중 {shown}단계</span>
          <span className="cs-progress-bar" aria-hidden="true"><span style={{ width: `${(shown / STEPS.length) * 100}%` }} /></span>
        </p>
        {openSteps.map(step => (
          <div key={step} className="cs-step" tabIndex={-1} ref={el => { stepRefs.current[step] = el; }}>
            {sections[step]}
          </div>
        ))}
        {/* 사람에게는 보이지 않는 칸. 자동 제출 프로그램만 채운다. */}
        <div className="cs-hp" aria-hidden="true">
          <label>홈페이지<input tabIndex={-1} autoComplete="off" value={form.website}
            onChange={e => update('website', e.target.value)} /></label>
        </div>
      </form>
    </Shell>
  );
}

// 설문 안내. 굵게·빨간색 강조가 필요해서 서버 설정의 intro(글자만 담김) 대신 화면에서 직접 그린다.
function SurveyIntro() {
  return (
    <div className="cs-intro">
      <p>2027년부터 토요일 강좌가 평일로 변경됩니다.</p>
      <p className="cs-intro-alert">
        기존 토요일 수강생에게 평일 강좌 수강 기회를 먼저 제공하기 위해 수강 의향을 조사하고자 합니다!
      </p>
      <p className="cs-intro-ask">변경된 수업 요일과 시간에도 계속 수강하실지 알려주세요.</p>
      <p className="cs-intro-note">
        ※ 토요일 강좌를 2개 이상 듣는다면 강좌별로 참여해 주세요!
      </p>
    </div>
  );
}

function Shell({ children }) {
  return <main className="cs-root"><div className="cs-page">{children}</div></main>;
}
