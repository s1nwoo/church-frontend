import React, { useCallback, useEffect, useState } from 'react';
import AdminBackButton from '../../components/AdminBackButton';
import IntroImageSlotPanel from './IntroImageSlotPanel';
import { errorMessage, fetchIntroImageSlots, INTRO_IMAGE_SLOTS } from './api';
import heroImage from '../../components/images/hero-illustration9.png';
import heroImageMobile from '../../components/images/hero-illustration9-mobile.png';
import './IntroImageManage.css';

const DEFAULT_SOURCES = { desktop: heroImage, mobile: heroImageMobile };

/** 관리자: 메인 화면 맨 위 인트로 사진 바꾸기 */
export default function IntroImageManagePage() {
  const [slots, setSlots] = useState(null);
  const [loadError, setLoadError] = useState('');

  const load = useCallback(() => {
    setLoadError('');
    fetchIntroImageSlots()
      .then(data => setSlots(Object.fromEntries(data.map(item => [item.slot, item.items]))))
      .catch(err => setLoadError(errorMessage(err, '사진 목록을 불러오지 못했습니다.')));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleUpdated = useCallback(updated => {
    setSlots(prev => ({ ...prev, [updated.slot]: updated.items }));
  }, []);

  return (
    <div className="iim-page page-container">
      <AdminBackButton />
      <h2 className="iim-title">인트로 사진 관리</h2>
      <p className="iim-lead">
        메인 화면 맨 위 사진을 바꿉니다. 넓은 화면과 휴대폰 사진은 따로 바꾸니 <strong>두 자리 모두</strong> 바꿔 주세요.
        ‘미리보기’를 누르면 저장하기 전에 홈페이지에서 사진이 어떻게 보일지 확인할 수 있습니다.
      </p>

      {loadError && (
        <div className="iim-error" role="alert">
          {loadError}{' '}
          <button type="button" className="iim-button iim-button-text" onClick={load}>다시 불러오기</button>
        </div>
      )}
      {!slots && !loadError && <p className="iim-loading" role="status">사진 목록을 불러오는 중입니다…</p>}

      {slots && INTRO_IMAGE_SLOTS.map(config => (
        <IntroImageSlotPanel key={config.slot} config={config} items={slots[config.slot] || []}
          defaultSrc={DEFAULT_SOURCES[config.slot]} onUpdated={handleUpdated} />
      ))}
    </div>
  );
}
