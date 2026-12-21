// src/pages/admin/AdminDashboardPage.js
import React from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminDashboardPage.css';
import { FaUsers, FaChalkboardTeacher, FaNewspaper, FaImages, FaBible, FaTv, FaRegImage } from 'react-icons/fa';
import { INTRO_IMAGE_ADMIN_PATH } from '../../features/introImage/api';

const AdminDashboardPage = () => {
  const navigate = useNavigate();

  const cards = [
    {
      title: '함께하는 윷놀이',
      description: '큰 윷판으로 함께 보고, 팀별 말을 옮기며 경기를 진행합니다.',
      icon: <span style={{ fontSize: 32 }} aria-hidden="true">윷</span>,
      path: '/admin/yut',
    },
    {
      title: '성경 송출',
      description: '예배 중 노트북에서 빔 프로젝터로 성경 구절을 띄우고 넘깁니다.',
      icon: <FaTv size={32} />,
      path: '/admin/bible-broadcast',
    },
    {
      title: '성경 PPT 만들기',
      description: '성경 구절을 입력하고 미리보기와 편집 후 PPT를 다운로드합니다. 송출과 같은 슬라이드 목록을 씁니다.',
      icon: <FaBible size={32} />,
      path: '/admin/bible-ppt',
    },
    {
      title: '성도 관리',
      description: '교인 정보 등록/수정/삭제 기능을 제공합니다.',
      icon: <FaUsers size={32} />,
      path: '/admin/members',
    },
    {
      title: '영상 관리',
      description: '주일예배, 오후예배, 공동체영상을 등록하고 관리합니다.',
      icon: <FaChalkboardTeacher size={32} />,
      path: '/admin/sermons',
    },
    {
      title: '소식 관리',
      description: '공지사항과 성도소식을 등록하고 관리할 수 있습니다.',
      icon: <FaNewspaper size={32} />,
      path: '/admin/posts',
    },
    {
      title: '카드 슬라이더 관리',
      description: '메인 페이지 카드 슬라이더 이미지와 링크를 관리합니다.',
      icon: <FaImages size={32} />,
      path: '/admin/card-slider',
    },
    {
      title: '인트로 사진 관리',
      description: '메인 화면 맨 위 사진을 바꿉니다. 저장 전에 미리보기로 확인하고, 예전 사진으로 되돌릴 수 있습니다.',
      icon: <FaRegImage size={32} />,
      path: INTRO_IMAGE_ADMIN_PATH,
    },
  ];

  return (
    <div className="admin-dashboard-container page-container">
      <h2 className="admin-title">관리자 메뉴</h2>
      <div className="admin-card-grid">
        {cards.map((card, idx) => (
          <div
            key={idx}
            className="admin-card"
            onClick={() => navigate(card.path)}
          >
            <div className="card-title">{card.title}</div>
            <div className="card-icon">{card.icon}</div>
            <div className="card-description">{card.description}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
