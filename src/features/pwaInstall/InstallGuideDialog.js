import React, { useEffect, useRef } from 'react';
import { MdIosShare } from 'react-icons/md';
import { kakaoOpenExternalUrl } from './installPrompt';

function IosSteps() {
  return (
    <ol className="pwa-guide-steps">
      <li>
        Safari 화면 아래(아이패드는 위)의 공유 버튼
        <MdIosShare className="pwa-guide-inline-icon" role="img" aria-label="공유" />을 누릅니다.
      </li>
      <li>목록을 올려 <strong>홈 화면에 추가</strong>를 누릅니다.</li>
      <li>오른쪽 위 <strong>추가</strong>를 누르면 끝입니다.</li>
    </ol>
  );
}

function AndroidSteps() {
  return (
    <ol className="pwa-guide-steps">
      <li>브라우저 메뉴(크롬은 오른쪽 위 <strong>⋮</strong>, 삼성 인터넷은 아래 <strong>≡</strong>)를 누릅니다.</li>
      <li><strong>홈 화면에 추가</strong> 또는 <strong>앱 설치</strong>를 누릅니다.</li>
    </ol>
  );
}

function KakaoSteps() {
  return (
    <>
      <p className="pwa-guide-text">카카오톡 안에서 연 화면은 홈 화면에 추가할 수 없습니다. 아래 버튼으로 다른 브라우저에서 연 뒤, 다시 상단의 <strong>홈 화면에 추가</strong>를 눌러 주세요.</p>
      <a className="pwa-guide-action" href={kakaoOpenExternalUrl(window.location.href)}>다른 브라우저로 열기</a>
    </>
  );
}

function InAppSteps() {
  return (
    <ol className="pwa-guide-steps">
      <li>이 앱 안의 브라우저에서는 홈 화면에 추가할 수 없습니다.</li>
      <li>화면 위나 아래의 메뉴(<strong>⋯</strong> 또는 <strong>⋮</strong>)에서 <strong>다른 브라우저로 열기</strong>(Safari·Chrome으로 열기)를 누릅니다.</li>
      <li>열린 브라우저에서 다시 상단의 <strong>홈 화면에 추가</strong>를 누릅니다.</li>
    </ol>
  );
}

const STEPS = { ios: IosSteps, android: AndroidSteps, 'in-app-kakao': KakaoSteps, 'in-app': InAppSteps };

export default function InstallGuideDialog({ environment, onClose }) {
  const closeButtonRef = useRef(null);
  const Steps = STEPS[environment] || AndroidSteps;

  useEffect(() => {
    closeButtonRef.current?.focus();
    function closeOnEscape(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return (
    <div className="pwa-guide-backdrop" onClick={onClose}>
      <div
        className="pwa-guide-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pwa-guide-title"
        onClick={(event) => event.stopPropagation()}
      >
        <img className="pwa-guide-logo" src={`${process.env.PUBLIC_URL}/logo192.png`} alt="" />
        <h2 id="pwa-guide-title" className="pwa-guide-title">홈 화면에 추가하기</h2>
        <p className="pwa-guide-lead">휴대폰 홈 화면에서 앱처럼 바로 방화침례교회를 열 수 있습니다.</p>
        <Steps />
        <button ref={closeButtonRef} type="button" className="pwa-guide-close" onClick={onClose}>
          닫기
        </button>
      </div>
    </div>
  );
}
