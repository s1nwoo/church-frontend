import React from 'react';

// 메인 인트로 높이 = (화면 높이 - 머리말 120px) × 0.97 ÷ 2 (MainIntroSection.css). 사진은 이 틀을 꽉 채우고 넘치는 부분은 잘린다.
const DESKTOP_FRAMES = [
  { label: '노트북 (1366×768)', width: 1366, height: 314 },
  { label: '큰 모니터 (1920×1080)', width: 1920, height: 466 },
];

function DesktopPreview({ src }) {
  return (
    <div className="iim-preview-desktop">
      {DESKTOP_FRAMES.map(frame => (
        <figure key={frame.label} className="iim-frame">
          <div className="iim-desktop-screen" style={{ aspectRatio: `${frame.width} / ${frame.height}` }}>
            <img src={src} alt="" />
          </div>
          <figcaption>{frame.label}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function MobilePreview({ src }) {
  return (
    <figure className="iim-frame">
      <div className="iim-phone">
        <img src={src} alt="" />
        <div className="iim-phone-cards" aria-hidden="true">카드 메뉴</div>
      </div>
      <figcaption>휴대폰 (사진 전체가 보입니다)</figcaption>
    </figure>
  );
}

/** 메인 화면에서 실제로 보일 모습. 넓은 화면은 화면 크기에 따라 위아래가 잘리는 정도가 다르다. */
export default function IntroImagePreview({ slot, src, label }) {
  return (
    <section className="iim-preview" aria-label={label}>
      {slot === 'desktop' ? <DesktopPreview src={src} /> : <MobilePreview src={src} />}
    </section>
  );
}
