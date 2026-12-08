// 설문 입력 상태와 서버로 보낼 값을 만드는 순수 함수 모음.
//
// choice: 수강 의향 질문의 선택값. 가배정 반 id(= 그 반에 수강) / 'CONDITIONAL' / 'DECLINE' / ''(아직 안 고름).
// birthDate: 생년월일 6자리(YYMMDD) 문자열. 날짜로 바꾼 값(birth)은 { year, month, day }.

export const CONDITIONAL = 'CONDITIONAL';
export const DECLINE = 'DECLINE';

export const initialForm = () => ({
  childName: '', birthDate: '', consent: false,
  courseId: '', choice: '', availableWeekdays: [], comment: '', website: '',
});

// 같은 보호자가 다른 자녀를 이어서 응답할 때는 동의만 남긴다.
export const nextChildForm = form => ({ ...initialForm(), consent: form.consent });

// 같은 학생이 토요 강좌를 하나 더 들을 때는 이름·생년월일·동의를 남기고 강좌부터 다시 고른다.
export const sameChildForm = form => ({
  ...nextChildForm(form),
  childName: form.childName, birthDate: form.birthDate,
});

// 서버가 중복을 가리는 기준(이름 공백 정리 + 생년월일)과 같게 맞춘 학생 구분값.
export const studentKey = form => `${form.childName.trim().replace(/\s+/g, ' ')}|${form.birthDate}`;

// 이 화면에서 이미 응답한 강좌. answered: `${studentKey}|${courseId}` 목록.
export const answeredCourseIds = (answered, form) => {
  const prefix = `${studentKey(form)}|`;
  return answered.filter(key => key.startsWith(prefix)).map(key => key.slice(prefix.length));
};

// 생년월일 6자리(YYMMDD)를 날짜로 바꾼다. 서버(ClassSurveyBirthDate)와 같은 규칙이다.
// 응답자가 대부분 어린 학생이라 앞 두 자리가 올해(두 자리) 이하이면 2000년대, 크면 1900년대로 읽는다.
// 6자리가 아니거나, 없는 날짜이거나, 오늘보다 뒤면 null.
export function parseBirthDate(yymmdd, today = new Date()) {
  if (!/^\d{6}$/.test(yymmdd)) return null;
  const yy = Number(yymmdd.slice(0, 2));
  const year = (yy <= today.getFullYear() % 100 ? 2000 : 1900) + yy;
  const month = Number(yymmdd.slice(2, 4));
  const day = Number(yymmdd.slice(4, 6));
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date > today ? null : { year, month, day };
}

// 만 나이: 올해 생일이 지나야 한 살을 더한다.
export function ageOn(birth, today = new Date()) {
  const month = today.getMonth() + 1;
  const beforeBirthday = month < birth.month || (month === birth.month && today.getDate() < birth.day);
  return today.getFullYear() - birth.year - (beforeBirthday ? 1 : 0);
}

// 관리자 화면 표기: 서버가 주는 "2020-03-15"를 "2020-03-15 (만 6세)"로. 생년월일 없이 낸 예전 응답은 "생년월일 없음".
export function birthText(isoDate, today = new Date()) {
  if (!isoDate) return '생년월일 없음';
  const [year, month, day] = isoDate.split('-').map(Number);
  return `${isoDate} (만 ${ageOn({ year, month, day }, today)}세)`;
}

// 이 학생이 이 반을 들을 수 있는지. 서버(ClassSurveyCatalog.eligible)와 같은 규칙이다.
// 반에 나이 범위가 있으면 그 범위를 보고, 초등 강좌는 태어난 해(elementaryBornBy년생 이전)도 본다.
export function classEligible(config, course, option, birth, today = new Date()) {
  const age = ageOn(birth, today);
  if (option.minAge != null && age < option.minAge) return false;
  if (option.maxAge != null && age > option.maxAge) return false;
  return course.audience !== 'ELEMENTARY' || config.elementaryBornBy == null || birth.year <= config.elementaryBornBy;
}

// 고를 수 있는 반이 하나라도 있는 강좌만 고를 수 있다.
export const courseEligible = (config, course, birth, today = new Date()) =>
  course.classes.some(option => classEligible(config, course, option, birth, today));

export const weekdayLabel = (config, code) => config.weekdays.find(w => w.code === code)?.label || code;

// "영어동요 A (금) 16:00~17:00 / 만 4~6세", 하한만 있으면 "/ 만 7세 이상" — 서버 CSV 표기와 같다. 나이 제한이 없으면 시간까지만.
export const classLabel = (config, option) => {
  const time = `${option.name} (${weekdayLabel(config, option.weekday)}) ${option.startTime}~${option.endTime}`;
  if (option.minAge != null && option.maxAge != null) return `${time} / 만 ${option.minAge}~${option.maxAge}세`;
  if (option.minAge != null) return `${time} / 만 ${option.minAge}세 이상`;
  if (option.maxAge != null) return `${time} / 만 ${option.maxAge}세 이하`;
  return time;
};

export const selectedCourse = (config, form) => config.courses.find(course => course.id === form.courseId);

// 설문은 한 단계씩 연다. 앞 단계를 마쳐야 다음 단계가 나타난다.
export const STEPS = ['consent', 'applicant', 'course', 'intent', 'finish'];

// 지금 열려 있어야 할 단계 수(1~5). nameConfirmed: 이름 칸에서 "다음"(Enter)을 눌렀거나 칸을 벗어났는지.
// 이름은 한 글자만 쳐도 비어 있지 않으므로, 입력이 끝났다는 신호를 받은 뒤에야 다음으로 넘어간다.
export function openStepCount(form, nameConfirmed, today = new Date()) {
  if (!form.consent) return 1;
  const applicantDone = nameConfirmed && form.childName.trim() !== '' && parseBirthDate(form.birthDate, today) !== null;
  if (!applicantDone) return 2;
  if (!form.courseId) return 3;
  const intentDone = form.choice !== '' && (form.choice !== CONDITIONAL || form.availableWeekdays.length > 0);
  return intentDone ? 5 : 4;
}

export function buildPayload(form) {
  const intent = !form.choice ? null : [CONDITIONAL, DECLINE].includes(form.choice) ? form.choice : 'ATTEND';
  return {
    childName: form.childName,
    birthDate: form.birthDate,
    consent: form.consent,
    courseId: form.courseId || null,
    intent,
    classId: intent === 'ATTEND' ? form.choice : null,
    availableWeekdays: intent === CONDITIONAL ? form.availableWeekdays : [],
    comment: form.comment.trim() || null,
    website: form.website || null,
  };
}

// 서버 오류 field를 입력칸 이름별로 묶어 각 칸 아래에 보여 준다.
export function groupFieldErrors(errors = []) {
  const grouped = {};
  errors.forEach(({ field, message }) => {
    grouped[field] = [...(grouped[field] || []), message];
  });
  return grouped;
}
