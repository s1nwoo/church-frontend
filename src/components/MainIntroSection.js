import React from 'react';
import './MainIntroSection.css';
import CardSlider from './CardSlider';
import { useIntroImages } from '../features/introImage/useIntroImages';

// 기본 hero 일러스트: 관리자가 인트로 사진을 올리기 전이나 서버에 연결하지 못할 때 쓴다.
import heroImage from './images/hero-illustration9.png';       // 데스크톱용 (가로형, 원본 7460px → 3730px)
import heroImageMobile from './images/hero-illustration9-mobile.png'; // 모바일용 (세로형)

function IntroHero() {
  const { desktopUrl, mobileUrl, ready } = useIntroImages();

  if (!ready) {
    return <div className="hero-placeholder" aria-hidden="true" />;
  }
  return <IntroPicture desktopUrl={desktopUrl} mobileUrl={mobileUrl} />;
}

function IntroPicture({ desktopUrl, mobileUrl }) {
  return (
    /* picture 태그: 768px 이하면 모바일용 세로 이미지, 그 외엔 데스크톱용 가로 이미지 */
    <picture>
      <source media="(max-width: 768px)" srcSet={mobileUrl || heroImageMobile} />
      <img src={desktopUrl || heroImage} alt="메인 인트로 사진" className="hero-full-image" />
    </picture>
  );
}

const MainIntroSection = ({ previewSrc }) => (
  <section className="intro-section">
    <div className="intro-inner">
      {/* 히어로(위 50%) */}
      <div className="hero">
        {previewSrc
          ? <IntroPicture desktopUrl={previewSrc} mobileUrl={previewSrc} />
          : <IntroHero />}
      </div>

      {/* 카드 슬라이더(아래 50%) */}
      <CardSlider />
    </div>
  </section>
);

export default MainIntroSection;
