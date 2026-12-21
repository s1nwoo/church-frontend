// src/pages/PrivacyPolicyPage.js
import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './PrivacyPolicyPage.css';

// TODO: 교회에서 개인정보처리방침 본문을 정하면 아래 안내 문구를 본문으로 바꾼다.
// 회원가입·수요조사에서 개인정보를 받으므로 이 페이지는 비워 두지 않고 링크를 유지한다.
function PrivacyPolicyPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = '개인정보처리방침 | 방화침례교회';
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <section className="ppp-page">
      <h1 className="ppp-title">개인정보처리방침</h1>
      <p className="ppp-notice">
        개인정보처리방침을 준비하고 있습니다. 준비되는 대로 이 페이지에 안내하겠습니다.
      </p>
      <Link to="/" className="ppp-home-link">홈으로 돌아가기</Link>
    </section>
  );
}

export default PrivacyPolicyPage;
