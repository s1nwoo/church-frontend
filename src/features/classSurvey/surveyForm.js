// 설문 입력 상태와 서버로 보낼 값을 만드는 순수 함수 모음.
//
// choice: 수강 의향 질문의 선택값. 가배정 반 id(= 그 반에 수강) / 'CONDITIONAL' / 'DECLINE' / ''(아직 안 고름).

export const CONDITIONAL = 'CONDITIONAL';
export const DECLINE = 'DECLINE';

export const initialForm = () => ({
  childName: '', guardianPhoneLast4: '', consent: false,
  courseId: '', choice: '', availableWeekdays: [], comment: '', website: '',
});

// 같은 보호자가 다른 자녀를 이어서 응답할 때는 번호 뒷자리와 동의를 남긴다.
export const nextChildForm = form => ({
  ...initialForm(),
  guardianPhoneLast4: form.guardianPhoneLast4, consent: form.consent,
});

// 같은 학생이 토요 강좌를 하나 더 들을 때는 이름·번호 뒷자리·동의를 남기고 강좌부터 다시 고른다.
export const sameChildForm = form => ({
  ...nextChildForm(form),
  childName: form.childName,
});

// 서버가 중복을 가리는 기준(이름 공백 정리 + 번호 뒷자리)과 같게 맞춘 학생 구분값.
export const studentKey = form => `${form.childName.trim().replace(/\s+/g, ' ')}|${form.guardianPhoneLast4}`;

// 이 화면에서 이미 응답한 강좌. answered: `${studentKey}|${courseId}` 목록.
export const answeredCourseIds = (answered, form) => {
  const prefix = `${studentKey(form)}|`;
  return answered.filter(key => key.startsWith(prefix)).map(key => key.slice(prefix.length));
};

export const weekdayLabel = (config, code) => config.weekdays.find(w => w.code === code)?.label || code;

// "바이올린 A (화) 16:00~17:00" — 서버 CSV 표기와 같다.
export const classLabel = (config, option) =>
  `${option.name} (${weekdayLabel(config, option.weekday)}) ${option.startTime}~${option.endTime}`;

export const selectedCourse = (config, form) => config.courses.find(course => course.id === form.courseId);

// 설문은 한 단계씩 연다. 앞 단계를 마쳐야 다음 단계가 나타난다.
export const STEPS = ['consent', 'applicant', 'course', 'intent', 'finish'];

// 지금 열려 있어야 할 단계 수(1~5). nameConfirmed: 이름 칸에서 "다음"(Enter)을 눌렀거나 칸을 벗어났는지.
// 이름은 한 글자만 쳐도 비어 있지 않으므로, 입력이 끝났다는 신호를 받은 뒤에야 다음으로 넘어간다.
export function openStepCount(form, nameConfirmed) {
  if (!form.consent) return 1;
  const applicantDone = nameConfirmed && form.childName.trim() !== '' && /^\d{4}$/.test(form.guardianPhoneLast4);
  if (!applicantDone) return 2;
  if (!form.courseId) return 3;
  const intentDone = form.choice !== '' && (form.choice !== CONDITIONAL || form.availableWeekdays.length > 0);
  return intentDone ? 5 : 4;
}

export function buildPayload(form) {
  const intent = !form.choice ? null : [CONDITIONAL, DECLINE].includes(form.choice) ? form.choice : 'ATTEND';
  return {
    childName: form.childName,
    guardianPhoneLast4: form.guardianPhoneLast4,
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
