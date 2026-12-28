import React, { useEffect, useRef, useState } from 'react';
import IntroImagePreview from './IntroImagePreview';
import IntroScreenDialog from './IntroScreenDialog';
import IntroImageHistory from './IntroImageHistory';
import { errorMessage, INTRO_IMAGE_TYPES, restoreIntroImage, uploadIntroImage, validateIntroImageFile } from './api';

/**
 * 한 자리(넓은 화면 또는 휴대폰)의 사진 바꾸기.
 * 새 사진을 고르면 저장하기 전에 미리보기로 먼저 보여 주고, [이 사진으로 바꾸기]를 눌러야 메인 화면에 반영된다.
 */
export default function IntroImageSlotPanel({ config, items, defaultSrc, onUpdated }) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [showScreen, setShowScreen] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const current = items.find(item => item.current);
  const previewSrc = previewUrl || current?.url || defaultSrc;
  const inputId = `iim-file-${config.slot}`;

  function resetChoice() {
    setFile(null);
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  function handleChoose(event) {
    const chosen = event.target.files?.[0];
    setNotice('');
    if (!chosen) return;
    const problem = validateIntroImageFile(chosen);
    if (problem) {
      setError(problem);
      resetChoice();
      return;
    }
    setError('');
    setFile(chosen);
    setPreviewUrl(URL.createObjectURL(chosen));
  }

  async function run(action, doneMessage) {
    setBusy(true);
    setError('');
    try {
      onUpdated(await action());
      resetChoice();
      setNotice(doneMessage);
    } catch (err) {
      setError(errorMessage(err, '저장하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="iim-panel" aria-labelledby={`${inputId}-title`}>
      <div className="iim-panel-head">
        <h3 id={`${inputId}-title`} className="iim-panel-title">{config.label}</h3>
        <span className="iim-panel-status">{previewUrl ? '새 사진 미리보기' : current ? '지금 쓰는 사진' : '기본 사진 사용 중'}</span>
      </div>
      <p className="iim-panel-size">{config.size} · JPG·PNG·WEBP, 5MB 이하</p>

      <IntroImagePreview slot={config.slot} src={previewSrc} label={`${config.label} 미리보기`} />

      <div className="iim-actions">
        {/* 파일 입력은 숨기고 라벨을 버튼처럼 보이게 한다. 키보드 초점 표시는 CSS에서 바로 뒤 라벨에 준다. */}
        <input id={inputId} ref={inputRef} type="file" accept={INTRO_IMAGE_TYPES.join(',')} className="iim-file-input"
          onChange={handleChoose} disabled={busy} />
        <label htmlFor={inputId} className="iim-button iim-button-outline">새 사진 고르기</label>
        <button type="button" className="iim-button iim-screen-open" disabled={busy}
          onClick={() => setShowScreen(true)}>미리보기</button>
        {file && (
          <>
            <button type="button" className="iim-button" disabled={busy}
              onClick={() => run(() => uploadIntroImage(config.slot, file), '사진을 바꿨습니다. 메인 화면에 바로 반영됩니다.')}>
              {busy ? '올리는 중…' : '이 사진으로 바꾸기'}
            </button>
            <button type="button" className="iim-button iim-button-text" disabled={busy} onClick={resetChoice}>취소</button>
          </>
        )}
      </div>
      {showScreen && <IntroScreenDialog slot={config.slot} src={previewSrc}
        pending={Boolean(file)} onDismiss={() => setShowScreen(false)} />}
      {file && <p className="iim-file-name">고른 파일: {file.name}</p>}
      {error && <p className="iim-error" role="alert">{error}</p>}
      {notice && <p className="iim-notice" role="status">{notice}</p>}

      <IntroImageHistory items={items} busy={busy}
        onRestore={item => run(() => restoreIntroImage(config.slot, item.key), '예전 사진으로 되돌렸습니다.')} />
    </section>
  );
}
