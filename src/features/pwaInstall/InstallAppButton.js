import React, { useCallback, useRef, useState } from 'react';
import { MdAddToHomeScreen } from 'react-icons/md';
import { usePwaInstall } from './usePwaInstall';
import InstallGuideDialog from './InstallGuideDialog';
import './InstallAppButton.css';

/** 상단 바 오른쪽의 [홈 화면에 추가] 버튼. 이미 설치했거나 설치할 수 없는 환경에서는 보이지 않는다. */
export default function InstallAppButton({ store }) {
  const { mode, environment, promptInstall } = usePwaInstall(store);
  const [guideOpen, setGuideOpen] = useState(false);
  const buttonRef = useRef(null);

  const closeGuide = useCallback(() => {
    setGuideOpen(false);
    buttonRef.current?.focus();
  }, []);

  if (mode === 'hidden') return null;

  function handleClick() {
    if (mode === 'prompt') promptInstall();
    else setGuideOpen(true);
  }

  return (
    <>
      <button ref={buttonRef} type="button" className="pwa-install-btn" onClick={handleClick}>
        <MdAddToHomeScreen className="pwa-install-icon" aria-hidden="true" />
        홈 화면에 추가
      </button>
      {guideOpen && <InstallGuideDialog environment={environment} onClose={closeGuide} />}
    </>
  );
}
