// 브라우저 안에서 암호화: ECDH P-256(일회용 키) → HKDF-SHA256 → AES-256-GCM
// 봉투 = 일회용 공개키 65 + iv 12 + 암호문, base64url. 여는 열쇠는 대표님 기기에만 있다.
window.PlanCrypto = (function () {
  var S = crypto.subtle, EC = { name: 'ECDH', namedCurve: 'P-256' };
  function b64(u) { var s = ''; u.forEach(function (c) { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function un(t) { return Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), function (c) { return c.charCodeAt(0); }); }
  function cat() { var a = [].slice.call(arguments), n = 0, o; a.forEach(function (x) { n += x.length; }); o = new Uint8Array(n); n = 0; a.forEach(function (x) { o.set(x, n); n += x.length; }); return o; }
  function pub(raw) { return S.importKey('raw', raw, EC, true, []); }
  async function aes(priv, pubKey, salt, use) {
    var bits = await S.deriveBits({ name: 'ECDH', public: pubKey }, priv, 256);
    var k = await S.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
    return S.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: salt, info: new TextEncoder().encode('josung-plan-v1') }, k, { name: 'AES-GCM', length: 256 }, false, [use]);
  }
  async function seal(pubText, obj) {
    var e = await S.generateKey(EC, true, ['deriveBits']);
    var eRaw = new Uint8Array(await S.exportKey('raw', e.publicKey));
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var k = await aes(e.privateKey, await pub(un(pubText)), eRaw, 'encrypt');
    var ct = new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv: iv }, k, new TextEncoder().encode(JSON.stringify(obj))));
    return b64(cat(eRaw, iv, ct));
  }
  // 여는 열쇠 코드 = 'JK1.' + base64url(공개키 65 + 비밀값 32)
  async function open(code, sealed) {
    var c = un(code.trim().slice(4)), u = un(sealed);
    var priv = await S.importKey('jwk', { kty: 'EC', crv: 'P-256', x: b64(c.slice(1, 33)), y: b64(c.slice(33, 65)), d: b64(c.slice(65)) }, EC, false, ['deriveBits']);
    var k = await aes(priv, await pub(u.slice(0, 65)), u.slice(0, 65), 'decrypt');
    return JSON.parse(new TextDecoder().decode(await S.decrypt({ name: 'AES-GCM', iv: u.slice(65, 77) }, k, u.slice(77))));
  }
  async function create() {
    var p = await S.generateKey(EC, true, ['deriveBits']);
    var raw = new Uint8Array(await S.exportKey('raw', p.publicKey)), j = await S.exportKey('jwk', p.privateKey);
    return { pubkey: b64(raw), code: 'JK1.' + b64(cat(raw, un(j.d))) };
  }
  function pubOf(code) { return b64(un(code.trim().slice(4)).slice(0, 65)); }
  return { seal: seal, open: open, create: create, pubOf: pubOf };
})();
