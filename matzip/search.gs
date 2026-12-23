// 용수사 맛집 지도: 가게 이름 검색 (Google Apps Script)
// 스크립트 속성에 NAVER_ID, NAVER_SECRET 을 넣어주세요. 코드에는 적지 마세요.
function doGet(e) {
  var out = function (o) {
    return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  };
  try {
    var q = String((e && e.parameter && e.parameter.q) || '').trim().slice(0, 40);
    if (!q) return out({ items: [] });
    var cache = CacheService.getScriptCache();
    var key = 'q:' + Utilities.base64EncodeWebSafe(q, Utilities.Charset.UTF_8);
    var hit = cache.get(key);
    if (hit) return out(JSON.parse(hit));
    var props = PropertiesService.getScriptProperties();
    var id = String(props.getProperty('NAVER_ID') || '').trim();
    var secret = String(props.getProperty('NAVER_SECRET') || '').trim();
    if (!id) return out({ error: 'NAVER_ID 속성이 비어 있어요' });
    if (!secret) return out({ error: 'NAVER_SECRET 속성이 비어 있어요' });
    var query = /용인|처인/.test(q) ? q : '용인 처인구 ' + q;
    var res = UrlFetchApp.fetch(
      'https://naverapihub.apigw.ntruss.com/search/v1/local?display=5&start=1&format=json&query=' + encodeURIComponent(query),
      { headers: { 'X-NCP-APIGW-API-KEY-ID': id, 'X-NCP-APIGW-API-KEY': secret }, muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return out({ error: 'naver ' + res.getResponseCode() });
    var text = function (s) {
      return String(s || '').replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
    };
    var deg = function (v) { v = Number(v); return Math.abs(v) > 1000 ? v / 1e7 : v; };
    var data = { items: (JSON.parse(res.getContentText()).items || []).map(function (i) {
      return { n: text(i.title), a: i.roadAddress || i.address, j: i.address, c: i.category, x: deg(i.mapx), y: deg(i.mapy) };
    }) };
    cache.put(key, JSON.stringify(data), 21600);
    return out(data);
  } catch (err) {
    // 오류 원문에는 키가 섞일 수 있어서 종류만 알려줘요
    var m = String(err && err.message);
    return out({ error: /permission|authoriz|권한|승인/i.test(m) ? '외부 연결 권한 승인이 필요해요' : /header|헤더/i.test(m) ? '키 값에 잘못된 글자가 있어요' : '스크립트 실행 오류' });
  }
}

// 편집기에서 이 함수를 골라 [실행]하면 권한 승인 창이 뜨고, 아래 실행 로그에 결과가 나와요.
function test() {
  Logger.log(doGet({ parameter: { q: '국밥' } }).getContent());
}
