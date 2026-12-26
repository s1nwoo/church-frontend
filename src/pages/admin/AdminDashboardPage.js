import React from 'react';
import { Link } from 'react-router-dom';
import { FiMonitor, FiBookOpen, FiVideo, FiFileText, FiLayers, FiImage,
  FiUsers, FiFlag, FiArrowRight, FiChevronRight } from 'react-icons/fi';
import { INTRO_IMAGE_ADMIN_PATH } from '../../features/introImage/api';
import '../../styles/tokens.css';
import './AdminDashboardPage.css';

const groups = [
  {
    id: 'worship', title: '예배 준비와 송출',
    tools: [
      { title: '성경 PPT 만들기', path: '/admin/bible-ppt', Icon: FiBookOpen,
        detail: '성경 구절을 골라 슬라이드를 편집하고 저장합니다.' },
      { title: '성경 송출', path: '/admin/bible-broadcast', Icon: FiMonitor,
        detail: '준비한 말씀을 빔 화면에 띄우고 넘깁니다.' },
    ],
  },
  {
    id: 'site', title: '홈페이지 관리',
    tools: [
      { title: '영상 관리', path: '/admin/sermons', Icon: FiVideo, detail: '예배 영상과 공동체 영상' },
      { title: '소식 관리', path: '/admin/posts', Icon: FiFileText, detail: '공지사항, 성도소식, 관리자 자료' },
      { title: '인트로 사진 관리', path: INTRO_IMAGE_ADMIN_PATH, Icon: FiImage, detail: '첫 화면 사진 변경과 복원' },
      { title: '카드 슬라이더 관리', path: '/admin/card-slider', Icon: FiLayers, detail: '홍보 카드 순서와 연결 주소' },
    ],
  },
  {
    id: 'people', title: '성도와 행사',
    tools: [
      { title: '성도 관리', path: '/admin/members', Icon: FiUsers, detail: '성도 정보와 계정 권한' },
      { title: '함께하는 윷놀이', path: '/admin/yut', Icon: FiFlag, detail: '팀 설정과 경기 진행' },
    ],
  },
];

export default function AdminDashboardPage() {
  return (
    <main className="adm-menu">
      <h1>관리자 메뉴</h1>
      {groups.map(({ id, title, tools }) => {
        const Arrow = id === 'worship' ? FiArrowRight : FiChevronRight;
        return (
          <section key={id} className={'adm-' + id} aria-labelledby={'adm-' + id}>
            <h2 id={'adm-' + id}>{title}</h2>
            <div className="adm-grid">
              {tools.map(({ title: name, path, Icon, detail }) => (
                <Link key={path} to={path} className="adm-tool" aria-label={name}>
                  <span className="adm-symbol"><Icon aria-hidden="true" /></span>
                  <span><strong>{name}</strong><span className="adm-detail">{detail}</span></span>
                  <Arrow aria-hidden="true" className="adm-arrow" />
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </main>
  );
}
