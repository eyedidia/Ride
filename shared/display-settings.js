/**
 * display-settings.js — כפתור "תצוגה": גודל טקסט, צבעים והפחתת תנועה.
 *
 * נטען ב-<head> בלי defer, כדי שהבחירה תחול לפני הציור הראשון והמסך לא יהבהב.
 * הבחירה נשמרת במכשיר (localStorage) ומשותפת לכל הדפים.
 * אין כאן הקראה או "מצב עיוור": הם מתנגשים עם VoiceOver / TalkBack.
 */
(() => {
  'use strict';
  const KEY = 'ride_display';
  const DEFAULTS = { size: 'normal', theme: 'dark', calm: false };
  const GROUPS = [
    { name: 'size', legend: 'גודל טקסט', options: [
      ['normal', 'רגיל'], ['large', 'גדול'], ['xlarge', 'גדול מאוד']] },
    { name: 'theme', legend: 'צבעים', options: [
      ['dark', 'כהה'], ['light', 'בהיר'], ['contrast', 'ניגודיות גבוהה']] },
  ];
  const root = document.documentElement;
  let settings = load();

  function load() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) {}
    const out = { ...DEFAULTS, calm: saved.calm === true };
    GROUPS.forEach(g => {
      if (g.options.some(([v]) => v === saved[g.name])) out[g.name] = saved[g.name];
    });
    return out;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (_) {}
  }

  function apply() {
    root.dataset.size  = settings.size;
    root.dataset.theme = settings.theme;
    root.toggleAttribute('data-calm', settings.calm);
  }

  function buildDialog() {
    const dlg = document.createElement('dialog');
    dlg.className = 'ds-dialog';
    dlg.setAttribute('aria-labelledby', 'ds-title');
    dlg.innerHTML = `
      <form method="dialog">
        <h2 id="ds-title" tabindex="-1" autofocus>הגדרות תצוגה</h2>
        <p class="ds-note">השינוי חל מיד ונשמר במכשיר הזה.</p>
        ${GROUPS.map(g => `
        <fieldset>
          <legend>${g.legend}</legend>
          ${g.options.map(([value, label]) => `
          <label class="ds-option">
            <input type="radio" name="${g.name}" value="${value}"> <span>${label}</span>
          </label>`).join('')}
        </fieldset>`).join('')}
        <fieldset>
          <legend>תנועה</legend>
          <label class="ds-option">
            <input type="checkbox" name="calm"> <span>ביטול אנימציות</span>
          </label>
        </fieldset>
        <div class="ds-actions">
          <button type="submit" class="ds-btn ds-btn-main">סגור</button>
          <button type="button" class="ds-btn" data-reset>איפוס</button>
        </div>
        <p class="ds-note" role="status"></p>
      </form>`;

    const form = dlg.querySelector('form');
    const sync = () => {
      GROUPS.forEach(g => { form.elements[g.name].value = settings[g.name]; });
      form.elements.calm.checked = settings.calm;
    };
    form.addEventListener('change', () => {
      GROUPS.forEach(g => { settings[g.name] = form.elements[g.name].value; });
      settings.calm = form.elements.calm.checked;
      dlg.querySelector('[role="status"]').textContent = '';
      save(); apply();
    });
    dlg.querySelector('[data-reset]').addEventListener('click', () => {
      settings = { ...DEFAULTS };
      save(); apply(); sync();
      dlg.querySelector('[role="status"]').textContent = 'ההגדרות אופסו';
    });
    // הקשה על הרקע שמחוץ לחלון סוגרת
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    document.body.appendChild(dlg);
    return { dlg, sync };
  }

  function buildButton() {
    const main = document.querySelector('#main-content, #pageContent, main');
    if (!main) return;
    const { dlg, sync } = buildDialog();

    const bar = document.createElement('section');
    bar.className = 'ds-bar';
    bar.setAttribute('aria-label', 'הגדרות תצוגה');
    bar.innerHTML = `<button type="button" class="ds-btn" aria-haspopup="dialog">
        <span aria-hidden="true">Aa</span> תצוגה</button>`;
    bar.querySelector('button').addEventListener('click', () => {
      sync();
      dlg.querySelector('[role="status"]').textContent = '';
      dlg.showModal();
    });
    // במסך הכניסה ה-body ממרכז ילד יחיד, ולכן שם הכפתור בתוך main
    if (document.getElementById('loginForm')) main.prepend(bar);
    else main.before(bar);
  }

  apply();
  document.addEventListener('DOMContentLoaded', buildButton);
  // חזרה לדף מהזיכרון, או שינוי בלשונית אחרת
  const reload = () => { settings = load(); apply(); };
  window.addEventListener('pageshow', e => { if (e.persisted) reload(); });
  window.addEventListener('storage', e => { if (e.key === KEY) reload(); });
})();
