import { ageOn, birthText, classEligible, classLabel, courseEligible, parseBirthDate } from './surveyForm';
import { surveyConfig } from './testConfig';

const TODAY = new Date(2026, 11, 8); // 2026-12-08
const course = id => surveyConfig.courses.find(c => c.id === id);

test('생년월일 6자리: 올해(26) 이하는 2000년대, 크면 1900년대로 읽고, 없는 날짜·미래 날짜는 받지 않는다', () => {
  expect(parseBirthDate('200315', TODAY)).toEqual({ year: 2020, month: 3, day: 15 });
  expect(parseBirthDate('261208', TODAY)).toEqual({ year: 2026, month: 12, day: 8 });
  expect(parseBirthDate('990101', TODAY)).toEqual({ year: 1999, month: 1, day: 1 });
  expect(parseBirthDate('261209', TODAY)).toBeNull();
  expect(parseBirthDate('210230', TODAY)).toBeNull();
  expect(parseBirthDate('201301', TODAY)).toBeNull();
  expect(parseBirthDate('20031', TODAY)).toBeNull();
});

test('만 나이는 올해 생일이 지나야 한 살을 더한다', () => {
  expect(ageOn({ year: 2020, month: 12, day: 8 }, TODAY)).toBe(6);
  expect(ageOn({ year: 2020, month: 12, day: 9 }, TODAY)).toBe(5);
});

test('초등 강좌는 2020년생 이전만, 반 나이 범위가 있으면 그 범위도 본다', () => {
  const born = (year, month = 1, day = 1) => ({ year, month, day });
  expect(courseEligible(surveyConfig, course('violin'), born(2020), TODAY)).toBe(true);
  expect(courseEligible(surveyConfig, course('violin'), born(2021), TODAY)).toBe(false);
  // 영어노래는 초등이면서 만 9~15세.
  const song = course('english-song');
  expect(classEligible(surveyConfig, song, song.classes[0], born(2017), TODAY)).toBe(true);
  expect(classEligible(surveyConfig, song, song.classes[0], born(2018), TODAY)).toBe(false);
  // 영어동요는 반 중 하나라도 맞으면 강좌를 고를 수 있다.
  expect(courseEligible(surveyConfig, course('english-kids'), born(2022, 3), TODAY)).toBe(true);
  expect(courseEligible(surveyConfig, course('english-kids'), born(2023, 3), TODAY)).toBe(false);
});

test('관리자 화면 생년월일 표기에 만 나이를 붙이고, 예전 응답은 "생년월일 없음"', () => {
  expect(birthText('2020-03-15', TODAY)).toBe('2020-03-15 (만 6세)');
  expect(birthText(null, TODAY)).toBe('생년월일 없음');
});

test('반 표기: 나이 범위는 "만 a~b세", 하한만 있으면 "만 7세 이상"', () => {
  const option = ages => ({ name: '바이올린 A', weekday: 'TUE', startTime: '16:00', endTime: '17:00', ...ages });
  expect(classLabel(surveyConfig, option({ minAge: 4, maxAge: 6 }))).toBe('바이올린 A (화) 16:00~17:00 / 만 4~6세');
  expect(classLabel(surveyConfig, option({ minAge: 7 }))).toBe('바이올린 A (화) 16:00~17:00 / 만 7세 이상');
  expect(classLabel(surveyConfig, option({}))).toBe('바이올린 A (화) 16:00~17:00');
});
