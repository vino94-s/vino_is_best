// 처인구 맛집 지도: 가게 이름 검색 (Google Apps Script)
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
    var query = /용인|처인/.test(q) ? q : '용인 처인구 ' + q;
    var res = UrlFetchApp.fetch(
      'https://naverapihub.apigw.ntruss.com/search/v1/local?display=5&start=1&format=json&query=' + encodeURIComponent(query),
      { headers: { 'X-NCP-APIGW-API-KEY-ID': props.getProperty('NAVER_ID'), 'X-NCP-APIGW-API-KEY': props.getProperty('NAVER_SECRET') }, muteHttpExceptions: true });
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
    return out({ error: 'failed' });
  }
}
