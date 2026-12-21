// src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import './App.css';
import ScrollToTop from './components/ScrollToTop';
import AdminRoute from './components/AdminRoute';

import Header from './components/Header';
import MainIntroSection from './components/MainIntroSection';
import SermonSection from './components/SermonSection';
import Footer from './components/Footer';

import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import SignupRealNamePage from './pages/SignupRealNamePage';
import SignupExtraInfoPage from './pages/SignupExtraInfoPage';
import BibleTypingPage from './pages/BibleTypingPage';
import LocationPage from './pages/LocationPage';
import LogoGalleryPage from './pages/LogoGalleryPage';
import SermonDetailPage from './pages/SermonDetailPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import SermonManagePage from './pages/admin/SermonManagePage';
import PostManagePage from './pages/admin/PostManagePage';
import WorshipInfoPage from './pages/WorshipInfoPage';
import ChurchIntroPage from './pages/ChurchIntroPage';
import ChurchHistoryPage from './pages/ChurchHistoryPage';
import PostsPage from './pages/PostsPage';
import PostDetailPage from './pages/PostDetailPage'
import MemberManagePage from './pages/admin/MemberManagePage'
import ProfilePage from './pages/ProfilePage'; // ✅ 내 정보 페이지
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import CardSliderManagePage from './pages/admin/CardSliderManagePage';
import IntroImageManagePage from './features/introImage/IntroImageManagePage';
import BiblePptPage from './pages/admin/BiblePptPage';
import YutPage from './pages/admin/YutPage';
import YutDisplayPage from './pages/admin/YutDisplayPage';
import BibleBroadcastPage from './pages/admin/BibleBroadcastPage';
import BibleProjectorPage from './pages/BibleProjectorPage';
import { PROJECTOR_PATH } from './pages/admin/bibleProjector';
import ClassSurveyPage from './features/classSurvey/ClassSurveyPage';
import ClassSurveyAdminPage from './features/classSurvey/ClassSurveyAdminPage';
import { SURVEY_ADMIN_PATH, SURVEY_PATH } from './features/classSurvey/api';

// 전체목록 페이지 컴포넌트
import AllSermonsPage from './pages/AllSermonsPage';
// 상세페이지 컴포넌트 (파라미터 기반)
import WorshipMediaPage from './pages/WorshipMediaPage';

function SiteChrome({ children }) {
  const { pathname } = useLocation();
  return /^\/admin\/yut(?:\/|$)/.test(pathname) ? null : children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* 빔 프로젝터 창: 머리말·꼬리말 없이 슬라이드만 표시 */}
          <Route path={PROJECTOR_PATH} element={<BibleProjectorPage />} />
          {/* 평일 강좌 수요조사(임시): 교회와 상관없는 기관 설문이라 머리말·꼬리말 없이 링크로만 연다. 관리자도 교회 관리자와 별개다. */}
          <Route path={SURVEY_PATH} element={<ClassSurveyPage />} />
          <Route path={SURVEY_ADMIN_PATH} element={<ClassSurveyAdminPage />} />
          <Route path="*" element={<SiteLayout />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

function SiteLayout() {
  return (
        <div className="app-wrapper">
          <SiteChrome><Header /></SiteChrome>

          <Routes>
            <Route
              path="/"
              element={
                <>
                  <MainIntroSection />
                  <div className="page-container"></div>
                  <SermonSection />
                </>
              }
            />

            <Route path="/login" element={<div className="page-container"><LoginPage /></div>} />
            <Route path="/signup" element={<div className="page-container"><SignupPage /></div>} />
            <Route path="/signup/realname" element={<div className="page-container"><SignupRealNamePage /></div>} />
            <Route path="/signup/extra" element={<div className="page-container"><SignupExtraInfoPage /></div>} />
            <Route path="/profile" element={<div className="page-container"><ProfilePage /></div>} /> {/* ✅ 내 정보 */}
            <Route path="/location" element={<div className="page-container"><LocationPage /></div>} />
            <Route path="/privacy" element={<div className="page-container"><PrivacyPolicyPage /></div>} />
            <Route path="/bible-practice" element={<div className="page-container"><BibleTypingPage /></div>} />
            <Route path="/logo-gallery" element={<div className="page-container"><LogoGalleryPage /></div>} />
            <Route path="/sermons/:id" element={<div className="page-container"><SermonDetailPage /></div>} />
            {/* 성경 송출은 예배 중 로그인이 끊겨도 화면이 닫히지 않도록 들어올 때만 관리자 확인을 한다(BibleBroadcastPage 안에서). */}
            <Route path="/admin/bible-broadcast" element={<BibleBroadcastPage />} />
            <Route path="/admin" element={<AdminRoute />}>
              <Route index element={<div className="page-container"><AdminDashboardPage /></div>} />
              <Route path="sermons" element={<div className="page-container"><SermonManagePage /></div>} />
              <Route path="posts" element={<div className="page-container"><PostManagePage /></div>} />
              <Route path="members" element={<div className="page-container"><MemberManagePage /></div>} />
              <Route path="card-slider" element={<CardSliderManagePage />} />
              <Route path="intro-image" element={<IntroImageManagePage />} />
              <Route path="bible-ppt" element={<BiblePptPage />} />
              <Route path="yut" element={<YutPage />} />
              <Route path="yut/display" element={<YutDisplayPage />} />
            </Route>
            <Route path="/worship-info" element={<div className="page-container"><WorshipInfoPage /></div>} />
            <Route path="/church-intro" element={<div className="page-container"><ChurchIntroPage /></div>} />
            <Route path="/church-history" element={<div className="page-container"><ChurchHistoryPage /></div>} />
            <Route path="/posts" element={<div className="page-container"><PostsPage /></div>} />
            <Route path="/posts/:id" element={<div className="page-container"><PostDetailPage/></div>} />
            {/* ──────────────────────────────────────────── */}
            {/* 예배와 훈련 (설교 영상) 전체목록 / 상세 */}
            <Route path="/worship-media" element={<div className="page-container"><WorshipMediaPage /></div>} />
            <Route path="/worship-media/all" element={<div className="page-container"><AllSermonsPage /></div>} />
            <Route path="/worship-media/:id" element={<div className="page-container"><WorshipMediaPage /></div>} />
            {/* ──────────────────────────────────────────── */}

          </Routes>

          <SiteChrome><Footer /></SiteChrome>
        </div>
  );
}

export default App;
