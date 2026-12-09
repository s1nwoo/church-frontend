import React from 'react';

// 정리가 필요한 응답 종류마다 무엇을 하면 되는지 알려 준다. 키는 서버 ClassSurveyReview.Issue 이름이다.
const GUIDE = {
  NO_BIRTH_DATE: '생년월일을 받기 전에 들어온 응답입니다. 나이를 확인할 수 없으니 보호자께 다시 응답을 부탁드리고 이 응답은 삭제해 주세요.',
  RETIRED_CLASS: '지금은 없는 반(예: 바뀌기 전 영어발레 반)을 골랐습니다. 반 배정 때 따로 확인해 주세요.',
  AGE_MISMATCH: '오늘 나이 기준으로는 고를 수 없는 강좌·반입니다. 반 배정 때 따로 확인해 주세요.',
  OVER_LIMIT: '이름과 생년월일이 같은 수강생이 강좌 3개 이상에 응답했습니다. 실제로 듣는 강좌만 남기고 삭제해 주세요.',
};

// 설문 규칙(생년월일·나이 제한·강좌 2개)이 응답을 받는 중에 생겨서, 그 전에 들어온 응답을 관리자가 정리할 수 있게 모아 보여 준다.
export default function ReviewCard({ reviews, reviewOnly, onToggle }) {
  if (reviews.length === 0 && !reviewOnly) return null;
  const total = reviews.reduce((sum, r) => sum + r.count, 0);
  return (
    <section className="cs-card cs-review" aria-labelledby="cs-review-title">
      <h2 id="cs-review-title">확인이 필요한 응답 {reviews.length > 0 && <small>{total}건</small>}</h2>
      {reviews.length === 0 ? <p className="cs-help">확인이 필요한 응답이 없습니다.</p> : (
        <ul className="cs-review-list">
          {reviews.map(r => (
            <li key={r.code}>
              <span className="cs-badge cs-badge-over">{r.label}</span> <strong>{r.count}건</strong>
              <p className="cs-help">{GUIDE[r.code]}</p>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="cs-button-small" onClick={onToggle}>
        {reviewOnly ? '전체 응답 보기' : '확인이 필요한 응답만 보기'}
      </button>
    </section>
  );
}
