import React, { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AuthContext } from '../../context/AuthContext';
import Header from '../../components/Header';
import MainIntroSection from '../../components/MainIntroSection';
import './IntroScreenDialog.css';

const sizes = {
  desktop: [['노트북', 1366, 768], ['큰 모니터', 1920, 1080]],
  mobile: [['휴대폰', 390, 844], ['작은 휴대폰', 360, 740]],
};

// 실제 화면과 같은 CSS와 미디어 쿼리를 사용하되 방문자 집계나 사진 저장은 실행하지 않는다.
function Screen({ src, width, height, zoom }) {
  const host = useRef(null);
  const frame = useRef(null);
  const [target, setTarget] = useState(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const doc = frame.current.contentDocument;
    const sheets = document.querySelectorAll('style, link[rel="stylesheet"]');
    const copies = Array.from(sheets, sheet => sheet.cloneNode(true));
    doc.head.append(...copies);
    doc.documentElement.lang = 'ko';
    setTarget(doc.body);
    const el = host.current;
    const fit = () => setScale(Math.min(1, el.clientWidth / width, el.clientHeight / height));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => {
      observer.disconnect();
      copies.forEach(copy => copy.remove());
    };
  }, [width, height]);

  const ratio = zoom ? 1 : scale;
  return (
    <div className="iim-viewport" ref={host}>
      <div className="iim-sheet" style={{ width: width * ratio, height: height * ratio }}>
        <iframe ref={frame} title="홈페이지 인트로 화면" width={width} height={height}
          tabIndex={-1} style={{ transform: 'scale(' + ratio + ')' }} />
      </div>
      {target && createPortal(
        <AuthContext.Provider value={{ user: null }}>
          <div className="app-wrapper" inert={true}>
            <Header />
            <MainIntroSection previewSrc={src} />
          </div>
        </AuthContext.Provider>, target)}
    </div>
  );
}

export default function IntroScreenDialog({ slot, src, pending, onDismiss }) {
  const dialog = useRef(null);
  const [choice, setChoice] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [, width, height] = sizes[slot][choice];
  useLayoutEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);

  return (
    <dialog className="iim-dialog" ref={dialog} aria-label="인트로 미리보기" onCancel={onDismiss}>
      <div className="iim-toolbar">
        <strong>인트로 미리보기</strong>
        <span>{pending ? '새 사진 · 저장 전' : '현재 사진'}</span>
        <button type="button" className="iim-close" onClick={onDismiss}>닫기 ✕</button>
      </div>
      <div className="iim-toolbar">
        <select aria-label="화면 크기" value={choice} onChange={e => setChoice(Number(e.target.value))}>
          {sizes[slot].map(([name, w, h], i) =>
            <option key={name} value={i}>{name} ({w}×{h})</option>)}
        </select>
        <button type="button" aria-pressed={zoom} onClick={() => setZoom(!zoom)}>
          {zoom ? '화면 맞춤' : '원본 크기'}
        </button>
      </div>
      <Screen key={width} src={src} width={width} height={height} zoom={zoom} />
    </dialog>
  );
}
