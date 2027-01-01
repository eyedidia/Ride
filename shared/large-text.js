/**
 * large-text.js — מזהה מתי נכנס מעט טקסט לרוחב המסך, ומסמן data-text="large" על <html>.
 *
 * media query לא מספיק: כשהטלפון מגדיל רק את הטקסט (WebView באנדרואיד,
 * למשל קישור שנפתח בתוך אפליקציה), רוחב הדף ב-CSS לא משתנה ולכן הוא לא מופעל.
 * כאן מודדים את הטקסט כפי שצויר בפועל, ולכן כל סוגי ההגדלה מזוהים.
 */
(() => {
  'use strict';
  const root = document.documentElement;
  const SAMPLE = '0000000000';
  const LARGE_BELOW = 300;   // רוחב מסך, ביחידות של טקסט בגודל רגיל (16px)

  // רוחב הדוגמה ב-16px נטו. canvas אינו מושפע מהגדלת הטקסט של הטלפון.
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = '16px sans-serif';
  const nominal = ctx.measureText(SAMPLE).width;

  const probe = document.createElement('span');
  probe.setAttribute('aria-hidden', 'true');
  probe.textContent = SAMPLE;
  probe.style.cssText = 'position:fixed;top:0;right:0;visibility:hidden;pointer-events:none;' +
                        'white-space:nowrap;font-family:sans-serif;font-size:1rem;font-weight:400;letter-spacing:0';

  function update() {
    const scale = probe.getBoundingClientRect().width / nominal || 1;
    const width = root.clientWidth;
    const narrow = width / scale < LARGE_BELOW;
    // טלפון לרוחב: סרגלים צפים היו תופסים את רוב הגובה. הסף 500 מונע הפעלה
    // בטעות כשהמקלדת נפתחת במסך לאורך.
    const short = width > 500 && window.innerHeight / scale < LARGE_BELOW;
    const large = narrow || short;
    if (large !== (root.dataset.text === 'large')) {
      if (large) root.dataset.text = 'large'; else delete root.dataset.text;
    }
    root.toggleAttribute('data-short', short);
  }

  function start() {
    document.body.appendChild(probe);
    update();
    new ResizeObserver(update).observe(probe);   // שינוי גודל גופן בזמן שהדף פתוח
    window.addEventListener('resize', update);   // זום, סיבוב מסך

    // גובה הסרגלים הצמודים בפועל, כדי שלא יסתירו תוכן או פוקוס
    const nav    = document.querySelector('.bottom-nav');
    const header = document.querySelector('.app-header, .topbar > div:first-child');
    const name   = document.querySelector('.header-user > div');
    const height = el => el ? el.getBoundingClientRect().height : 0;
    const bars = new ResizeObserver(() => {
      const nameH = name ? height(name) + 8 : 0;   // 8 = הרווח בין השורות
      if (nav) root.style.setProperty('--nav-h', Math.ceil(height(nav)) + 'px');
      root.style.setProperty('--name-h', Math.floor(nameH) + 'px');
      root.style.setProperty('--top-h', Math.ceil(height(header) - nameH) + 'px');
    });
    [nav, header, name].forEach(el => el && bars.observe(el));
  }

  if (document.body) start();
  else document.addEventListener('DOMContentLoaded', start);
})();
