import React, { useEffect, useState } from 'react';
import { clearAdminToken, errorMessage, getAdminToken, loginSurveyAdmin } from './api';
import ClassSurveyResultsPage from './ClassSurveyResultsPage';
import './classSurvey.css';

// 설문 전용 관리자 화면. 교회 관리자 로그인과 상관없이 설문 비밀번호로 들어간다.
export default function ClassSurveyAdminPage() {
  const [loggedIn, setLoggedIn] = useState(() => !!getAdminToken());
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const previous = document.title;
    document.title = '수요조사 관리자';
    return () => { document.title = previous; };
  }, []);

  const logout = message => { clearAdminToken(); setNotice(message || ''); setLoggedIn(false); };

  if (!loggedIn) return <LoginForm notice={notice} onLoggedIn={() => { setNotice(''); setLoggedIn(true); }} />;
  return <ClassSurveyResultsPage onLogout={() => logout('로그아웃했습니다.')}
    onLoginExpired={() => logout('로그인 시간이 지났습니다. 다시 로그인해 주세요.')} />;
}

function LoginForm({ notice, onLoggedIn }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async e => {
    e.preventDefault();
    if (busy || !password) return;
    setBusy(true);
    setError('');
    try {
      await loginSurveyAdmin(password);
      onLoggedIn();
    } catch (err) {
      setError(errorMessage(err, '로그인하지 못했습니다. 잠시 후 다시 시도해 주세요.'));
      setBusy(false);
    }
  };

  return (
    <main className="cs-root">
      <div className="cs-page cs-login">
        <h1>수요조사 관리자</h1>
        {notice && <p className="cs-notice" role="status">{notice}</p>}
        <form className="cs-card" onSubmit={submit}>
          <div className="cs-field">
            <label htmlFor="cs-admin-password">관리자 비밀번호</label>
            <input id="cs-admin-password" type="password" autoComplete="current-password" value={password}
              onChange={e => setPassword(e.target.value)} />
          </div>
          {error && <p className="cs-field-error" role="alert">{error}</p>}
          <button type="submit" className="cs-button cs-submit" disabled={busy || !password}>
            {busy ? '확인하고 있습니다…' : '들어가기'}
          </button>
        </form>
      </div>
    </main>
  );
}
