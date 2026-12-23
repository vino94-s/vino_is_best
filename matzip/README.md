# 처인구 맛집 지도

용인시 처인구 네이버 지도 위에 모임 사람들이 추천맛집과 추천메뉴를 올리는 페이지예요.

- 주소: https://vino94-s.github.io/vino_is_best/matzip/
- 지도: 네이버 클라우드 Maps (Dynamic Map, Geocoding, Reverse Geocoding). Web 서비스 URL은 `http://vino94-s.github.io`. Client Secret은 저장소에 올리지 않아요.
- 저장: 게임들과 같은 Firebase Realtime Database의 `rooms/matzip-cheoin/spots`. 규칙은 바꿀 필요 없어요.
- 로그인이 없어서 삭제 버튼은 올린 기기에서만 보여요. 화면에서만 막는 것이라 서버 권한은 아니에요.
- 네이버 플레이스 버튼은 `용인 + 동 + 가게 이름`으로 자동 연결돼요. 네이버 검색 API가 플레이스 주소를 주지 않아서 네이버 지도 검색으로 열어요.
- 가게 이름 검색: 네이버 지역 검색(NAVER API HUB)을 `search.gs`(Google Apps Script 웹앱)가 대신 불러와요. 배포 주소를 `index.html`의 `SEARCH_URL`에 넣으면 검색 버튼이 보여요. 키는 Apps Script의 스크립트 속성에만 저장해요.
