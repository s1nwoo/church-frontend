// 평일 강좌 수요조사(임시) 링크 미리보기용 HTML을 만든다.
//
// 카카오톡 같은 메신저는 자바스크립트를 실행하지 않고 HTML 머리말의 og 태그만 읽어서,
// 그대로 두면 설문 링크도 "방화침례교회"로 보인다. 빌드된 index.html을 복사해 미리보기 문구만 바꾸고,
// 배포 때 S3의 survey/weekday-class 키로 올린다(.github/workflows/main.yml). 앱은 그대로 동작한다.
// 조사가 끝나면 이 파일과 워크플로 단계를 지운다. → church/docs/class-survey.md 6장
//
// 사용: node scripts/class-survey-preview.cjs build/index.html survey-preview.html
const fs = require('fs');

const PREVIEW = {
  title: '시립청소년음악센터 설문조사',
  description: '토요 강좌 평일 전환 수요조사입니다. 평일 가배정 시간에 계속 수강하실지 알려 주세요.',
  url: 'https://bhbc.kr/survey/weekday-class',
};

const escape = text => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function replaceOnce(html, pattern, replacement, name) {
  if (!pattern.test(html)) throw new Error(`index.html에서 ${name}을(를) 찾지 못했습니다.`);
  return html.replace(pattern, replacement);
}

function buildPreview(html) {
  const meta = (attr, key, value) => [
    new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*/?>`),
    `<meta ${attr}="${key}" content="${escape(value)}"/>`,
    key,
  ];
  const rules = [
    [/<title>[^<]*<\/title>/, `<title>${escape(PREVIEW.title)}</title>`, 'title'],
    meta('name', 'description', PREVIEW.description),
    meta('property', 'og:title', PREVIEW.title),
    meta('property', 'og:description', PREVIEW.description),
    meta('property', 'og:url', PREVIEW.url),
  ];
  return rules.reduce((result, [pattern, replacement, name]) => replaceOnce(result, pattern, replacement, name), html);
}

if (require.main === module) {
  const [source, target] = process.argv.slice(2);
  if (!source || !target) {
    console.error('사용: node scripts/class-survey-preview.cjs <빌드된 index.html> <만들 파일>');
    process.exit(1);
  }
  fs.writeFileSync(target, buildPreview(fs.readFileSync(source, 'utf8')));
  console.log(`설문 링크 미리보기 파일을 만들었습니다: ${target}`);
}

module.exports = { buildPreview, PREVIEW };
