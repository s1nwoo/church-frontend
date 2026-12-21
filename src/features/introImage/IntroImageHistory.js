import React from 'react';

const formatUploadedAt = value => new Date(value).toLocaleString('ko-KR', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
});

/** 지금까지 올린 사진(최신순, 최대 12장). 예전 사진을 고르면 다시 그 사진을 쓴다. */
export default function IntroImageHistory({ items, busy, onRestore }) {
  if (items.length === 0) return null;

  return (
    <div className="iim-history">
      <h4 className="iim-history-title">올린 사진</h4>
      <ul className="iim-history-list">
        {items.map(item => (
          <li key={item.key} className={`iim-history-item${item.current ? ' is-current' : ''}`}>
            <img src={item.url} alt="" />
            <span className="iim-history-date">{formatUploadedAt(item.uploadedAt)}</span>
            {item.current ? (
              <span className="iim-history-badge">사용 중</span>
            ) : (
              <button type="button" disabled={busy} onClick={() => onRestore(item)}
                aria-label={`${formatUploadedAt(item.uploadedAt)}에 올린 사진으로 되돌리기`}>
                이 사진으로 되돌리기
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
