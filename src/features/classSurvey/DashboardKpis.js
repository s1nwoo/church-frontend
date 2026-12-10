import React from 'react';
import { SectionLink } from './SectionNav';

const formatDateTime = value => value.slice(0, 16).replace('T', ' ');

// 화면 맨 위 숫자 타일. 할 일이 남았으면(확인 필요·시간 겹침) 노란색으로, 없으면 초록색으로 보이고 글자로도 적는다.
function tiles(summary) {
  const reviewTotal = (summary.reviews || []).reduce((sum, r) => sum + r.count, 0);
  const conflicts = (summary.conflicts || []).length;
  return [
    { key: 'responses', label: '총 응답', value: `${summary.totalResponses}건`, note: '강좌별 응답을 모두 더한 수',
      target: 'cs-sec-responses' },
    { key: 'students', label: '수강생', value: summary.totalStudents != null ? `${summary.totalStudents}명` : '-',
      note: '이름·생년월일이 같으면 한 명' },
    { key: 'review', label: '확인 필요', value: `${reviewTotal}건`, tone: reviewTotal > 0 ? 'warn' : 'ok',
      note: reviewTotal > 0 ? '정리할 응답이 있습니다' : '정리할 응답 없음', target: 'cs-sec-review' },
    { key: 'conflicts', label: '시간 겹침', value: `${conflicts}명`, tone: conflicts > 0 ? 'warn' : 'ok',
      note: conflicts > 0 ? '반 배정 때 먼저 조정' : '겹치는 수강생 없음', target: 'cs-sec-review' },
    { key: 'status', label: '설문 상태', value: summary.open ? '응답 받는 중' : '마감됨', tone: summary.open ? 'ok' : 'muted',
      note: summary.closesAt ? `마감 ${formatDateTime(summary.closesAt)}` : '마감 시각 없음' },
  ];
}

export default function DashboardKpis({ summary }) {
  return (
    <section id="cs-sec-summary" tabIndex={-1} className="cs-kpi-section" aria-labelledby="cs-kpi-title">
      <h2 id="cs-kpi-title" className="cs-sr-only">한눈에 보기</h2>
      <ul className="cs-kpis">
        {tiles(summary).map(tile => {
          const body = (
            <>
              <span className="cs-kpi-label">{tile.label}</span>
              <strong className="cs-kpi-value">{tile.value}</strong>
              <span className="cs-kpi-note">{tile.note}</span>
            </>
          );
          return (
            <li key={tile.key} className={`cs-kpi cs-kpi-${tile.key} cs-kpi-${tile.tone || 'plain'}`}>
              {tile.target ? <SectionLink id={tile.target}>{body}</SectionLink> : <div>{body}</div>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
