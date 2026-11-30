// Nazzif core: pure Arabic text cleaning functions (no DOM), unit-tested in Node.
(function (root) {
  const TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
  const TATWEEL = /\u0640/g;
  const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu;
  const URLS = /\bhttps?:\/\/[^\s]+|\bwww\.[^\s]+/gi;
  const INVISIBLE = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩', FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

  function digits(s, to) {
    return s.replace(/[٠-٩۰-۹0-9]/g, ch => {
      let n = AR_DIGITS.indexOf(ch); if (n < 0) n = FA_DIGITS.indexOf(ch); if (n < 0) n = +ch;
      return to === 'ar' ? AR_DIGITS[n] : String(n);
    });
  }
  function normalizeLetters(s, o) {
    s = s.replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ک/g, 'ك').replace(/ی/g, 'ي');
    if (o && o.taMarbuta) s = s.replace(/ة/g, 'ه');
    return s;
  }
  function fixPunct(s) {
    return s.replace(/\s*([،؛؟!.,;:])\s*/g, (m, p) => {
      const map = { ',': '،', ';': '؛', '?': '؟' }; return (map[p] || p) + ' ';
    }).replace(/ +$/gm, '').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')');
  }
  function clean(text, o) {
    o = Object.assign({ tashkeel: true, tatweel: true, invisible: true, letters: false, taMarbuta: false,
      digits: 'keep', emoji: false, urls: false, spaces: true, blankLines: true, punct: false, trim: true }, o);
    let s = String(text == null ? '' : text).replace(/\r\n?/g, '\n');
    if (o.invisible) s = s.replace(INVISIBLE, '');
    if (o.urls) s = s.replace(URLS, '');
    if (o.emoji) s = s.replace(EMOJI, '');
    if (o.tashkeel) s = s.replace(TASHKEEL, '');
    if (o.tatweel) s = s.replace(TATWEEL, '');
    if (o.letters) s = normalizeLetters(s, o);
    if (o.digits === 'ar' || o.digits === 'en') s = digits(s, o.digits);
    if (o.punct) s = fixPunct(s);
    if (o.spaces) s = s.replace(/[ \t\u00A0]+/g, ' ').replace(/ *\n */g, '\n');
    if (o.blankLines) s = s.replace(/\n{3,}/g, '\n\n');
    if (o.trim) s = s.trim();
    return s;
  }
  function stats(text) {
    const t = String(text || '');
    const words = (t.trim().match(/\S+/g) || []).length;
    const chars = [...t].length;
    const noSpace = [...t.replace(/\s/g, '')].length;
    const marks = (t.match(TASHKEEL) || []).length;
    const lines = t ? t.split('\n').length : 0;
    return { words, chars, noSpace, marks, lines, minutes: Math.max(words ? 1 : 0, Math.round(words / 180)) };
  }
  // WhatsApp-style formatting helpers (wrap each non-empty line)
  function wa(text, kind) {
    const w = { bold: '*', italic: '_', strike: '~', mono: '```' }[kind];
    if (!w) return text;
    return String(text).split('\n').map(l => l.trim() ? w + l.trim() + w : l).join('\n');
  }
  const api = { clean, stats, wa, digits, normalizeLetters, fixPunct };
  if (typeof module !== 'undefined') module.exports = api; else root.Nazzif = api;
})(typeof self !== 'undefined' ? self : this);
