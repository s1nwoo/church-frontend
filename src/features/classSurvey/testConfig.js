// 테스트용 설문 설정. 서버 /api/class-survey/config 응답 모양과 같다.
export const surveyConfig = {
  title: '토요 강좌 평일 전환 수요조사',
  organizer: '테스트 기관',
  contact: '02-000-0000',
  intro: '평일 수강 의향을 알려 주세요.',
  retentionNotice: '반 배정이 끝나면 파기합니다.',
  closesAt: null,
  open: true,
  elementaryBornBy: 2020,
  maxCoursesPerChild: 2,
  ageLimits: true,
  weekdays: [{ code: 'MON', label: '월' }, { code: 'TUE', label: '화' }, { code: 'THU', label: '목' }],
  availableWeekdays: [
    { code: 'MON', label: '월 16:00~' }, { code: 'TUE', label: '화 16:00~' }, { code: 'THU', label: '목 16:00~' },
  ],
  courses: [
    {
      id: 'violin', name: '바이올린', audience: 'ELEMENTARY',
      classes: [
        { id: 'violin-a', name: '바이올린 A', weekday: 'TUE', startTime: '16:00', endTime: '17:00', room: '합주실', capacity: null },
        { id: 'violin-b', name: '바이올린 B', weekday: 'TUE', startTime: '17:00', endTime: '18:00', room: '합주실', capacity: 1 },
      ],
    },
    {
      id: 'english-song', name: '영어노래', audience: 'ELEMENTARY',
      classes: [
        { id: 'english-song', name: '영어노래', weekday: 'MON', startTime: '18:00', endTime: '19:00', room: '합창실', capacity: null,
          minAge: 9, maxAge: 15 },
      ],
    },
    {
      id: 'english-kids', name: '영어동요',
      classes: [
        { id: 'kids-small', name: '영어동요 소수정예', weekday: 'MON', startTime: '15:00', endTime: '16:00', room: '합창실',
          capacity: null, minAge: 5, maxAge: 6 },
        { id: 'kids-a', name: '영어동요 A', weekday: 'MON', startTime: '16:00', endTime: '17:00', room: '합창실',
          capacity: null, minAge: 4, maxAge: 6 },
      ],
    },
  ],
  intents: [
    { code: 'ATTEND', label: '가배정 시간에 수강' },
    { code: 'CONDITIONAL', label: '다른 요일/시간이면 수강할 수 있음' },
    { code: 'DECLINE', label: '평일에는 수강할 수 없음' },
  ],
};
