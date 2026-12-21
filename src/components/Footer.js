// src/components/Footer.js
import React from 'react';
import { Link } from 'react-router-dom';
import { FaYoutube } from 'react-icons/fa';
import { MdArrowForward, MdOutlinePlace } from 'react-icons/md';
import './Footer.css';
import footerLogo from './images/footer-logo.png';
import { useVisitorCount } from './useVisitorCount';
import {
  CHURCH_ADDRESS,
  CHURCH_ADDRESS_DETAIL,
  CHURCH_MAP_URL,
  CHURCH_NAME,
  CHURCH_YOUTUBE_URL,
} from '../utils/churchInfo';

const formatCount = (count) => (typeof count === 'number' ? count.toLocaleString() : '-');

// 로고 이미지에 글자가 들어 있으므로 alt에 같은 내용을 적어 화면 낭독기에도 전한다.
const FOOTER_LOGO_ALT = `하나님이 찾으시는 교회, ${CHURCH_NAME}, 기독교한국침례회 Banghwa Baptist Church`;

function FooterBrand() {
  return (
    <Link to="/" className="footer-brand" title={`${CHURCH_NAME} 홈으로`}>
      <img src={footerLogo} alt={FOOTER_LOGO_ALT} className="footer-logo" width="810" height="240" />
    </Link>
  );
}

function FooterAddress() {
  return (
    <address className="footer-address">
      <span className="footer-label">주소</span>
      <a
        className="footer-address-line"
        href={CHURCH_MAP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${CHURCH_ADDRESS}, 카카오맵에서 보기 (새 창)`}
      >
        <MdOutlinePlace className="footer-address-icon" aria-hidden="true" />
        {CHURCH_ADDRESS}
      </a>
      <span className="footer-address-detail">{CHURCH_ADDRESS_DETAIL}</span>
      <Link to="/location" className="footer-more">
        오시는 길 <MdArrowForward aria-hidden="true" />
      </Link>
    </address>
  );
}

function FooterSide() {
  return (
    <div className="footer-side">
      <nav className="footer-policy" aria-label="운영 정책">
        <Link to="/privacy">개인정보처리방침</Link>
      </nav>
      <a
        className="footer-youtube"
        href={CHURCH_YOUTUBE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${CHURCH_NAME} 유튜브 채널 (새 창)`}
      >
        <FaYoutube aria-hidden="true" />
      </a>
    </div>
  );
}

const Footer = () => {
  const { today, total } = useVisitorCount();

  return (
    <footer className="footer">
      <div className="page-container">
        <div className="footer-main">
          <FooterBrand />
          <FooterAddress />
          <FooterSide />
        </div>

        <div className="footer-bottom">
          <small className="footer-copyright">© Banghwa Baptist Church. All Rights Reserved.</small>
          <p className="footer-visitor">
            오늘 <strong>{formatCount(today)}</strong>
            <span className="visitor-divider" aria-hidden="true">·</span>
            전체 <strong>{formatCount(total)}</strong>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
