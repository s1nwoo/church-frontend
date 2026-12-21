// 교회 기본 정보. 화면 여러 곳에 같은 값을 쓰므로 바뀌면 여기만 고친다.
export const CHURCH_NAME = '방화침례교회';
export const CHURCH_ADDRESS = '서울특별시 강서구 방화동로 115, 2층';
export const CHURCH_ADDRESS_DETAIL = '(07607) 방화동 580-25';
export const CHURCH_YOUTUBE_URL = 'https://www.youtube.com/@%EB%B0%A9%ED%99%94%EC%B9%A8%EB%A1%80%EA%B5%90%ED%9A%8C';

// 카카오맵 링크: 휴대폰에서는 카카오맵 앱, 컴퓨터에서는 카카오맵 웹이 열린다. 좌표는 오시는 길 지도와 같다.
export const CHURCH_MAP_URL = `https://map.kakao.com/link/map/${encodeURIComponent(CHURCH_NAME)},37.5707,126.8123`;
