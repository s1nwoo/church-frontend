import React from 'react';

// 결과 화면이 길어서 구역마다 바로 갈 수 있게 한다. 주소창의 #은 건드리지 않고(라우터가 다시 그리지 않도록) 스크롤만 한다.
export function scrollToSection(id) {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView?.({ block: 'start' });
  target.focus?.({ preventScroll: true });
}

export function SectionLink({ id, className, children, ...rest }) {
  return (
    <a href={`#${id}`} className={className} {...rest}
      onClick={e => { e.preventDefault(); scrollToSection(id); }}>{children}</a>
  );
}

const SECTIONS = [
  ['cs-sec-summary', '요약'],
  ['cs-sec-courses', '강좌별'],
  ['cs-sec-review', '확인 필요'],
  ['cs-sec-responses', '응답 목록'],
];

export default function SectionNav({ reviewCount }) {
  return (
    <nav className="cs-section-nav" aria-label="결과 화면 구역">
      <ul>
        {SECTIONS.map(([id, label]) => (
          <li key={id}>
            <SectionLink id={id}>
              {label}
              {id === 'cs-sec-review' && reviewCount > 0 && <span className="cs-nav-count">{reviewCount}</span>}
            </SectionLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
