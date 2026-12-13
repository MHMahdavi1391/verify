(function () {
  'use strict';
  const KEY = 'frame-language';
  const LANGS = ['fa', 'en', 'fr', 'ru'];
  const NAMES = { fa: 'فارسی', en: 'English', fr: 'Français', ru: 'Русский' };
  const COPY = {
    fa: { title: 'زبان سایت درست تشخیص داده شده؟', detail: 'زبان پیشنهادی مرورگر شما:', yes: 'بله، همین زبان', no: 'خیر، تغییر زبان', choose: 'زبان موردنظرت را انتخاب کن' },
    en: { title: 'Is this the correct language?', detail: 'Your browser suggests:', yes: 'Yes, use this language', no: 'No, choose another', choose: 'Choose your language' },
    fr: { title: 'La langue détectée est-elle correcte ?', detail: 'Votre navigateur suggère :', yes: 'Oui, utiliser cette langue', no: 'Non, en choisir une autre', choose: 'Choisissez votre langue' },
    ru: { title: 'Правильно ли определён язык?', detail: 'Ваш браузер предлагает:', yes: 'Да, использовать этот язык', no: 'Нет, выбрать другой', choose: 'Выберите язык' }
  };
  let saved = '';
  try { saved = localStorage.getItem(KEY) || ''; } catch (_) {}
  let confirmed = false;
  try { confirmed = localStorage.getItem('frame-language-confirmed') === '1'; } catch (_) {}
  if (confirmed) return;
  if (LANGS.includes(saved) || saved === 'auto') {
    try { localStorage.setItem('frame-language-confirmed', '1'); } catch (_) {}
    return;
  }

  const browserLanguages = navigator.languages && navigator.languages.length
    ? navigator.languages
    : [navigator.language || 'en'];
  const detected = browserLanguages
    .map(value => String(value).toLowerCase().split('-')[0])
    .find(value => LANGS.includes(value)) || 'en';
  const words = COPY[detected];
  const root = document.createElement('section');
  root.className = 'frame-language-confirm';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-labelledby', 'frame-language-title');
  root.lang = detected;
  root.dir = detected === 'fa' ? 'rtl' : 'ltr';
  root.innerHTML = `
    <div class="frame-language-card">
      <div class="frame-language-kicker">FRAME · LANGUAGE</div>
      <h2 id="frame-language-title"></h2>
      <p class="frame-language-detail"></p>
      <div class="frame-language-actions">
        <button type="button" class="frame-language-yes"></button>
        <button type="button" class="frame-language-no"></button>
      </div>
      <div class="frame-language-options" hidden>
        <p></p>
        <div class="frame-language-grid"></div>
      </div>
    </div>`;
  const style = document.createElement('style');
  style.textContent = `
    .frame-language-confirm{position:fixed;inset:auto 16px 20px;z-index:2147483000;display:flex;justify-content:center;pointer-events:none;font-family:inherit}
    .frame-language-card{width:min(440px,100%);padding:20px;border:1px solid rgba(132,111,190,.38);border-radius:22px;background:rgba(15,17,29,.94);color:#f5f5ff;box-shadow:0 20px 70px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.08);backdrop-filter:blur(24px) saturate(1.3);pointer-events:auto;text-align:start}
    .frame-language-kicker{font:700 10px/1.4 Inter,Arial,sans-serif;letter-spacing:2px;color:#75cbd5;margin-bottom:8px;direction:ltr}
    .frame-language-card h2{font-family:inherit;font-size:17px;font-weight:700;line-height:1.6;margin:0 0 5px;color:#fff}
    .frame-language-detail,.frame-language-options p{font-size:13px;line-height:1.8;color:#b9bfd0;margin:0 0 13px}
    .frame-language-actions{display:flex;gap:9px;flex-wrap:wrap}
    .frame-language-card button{font-family:inherit;font-size:13px;font-weight:600;line-height:1.4;border-radius:12px;padding:10px 14px;cursor:pointer;min-height:42px}
    .frame-language-yes{border:0;background:linear-gradient(110deg,#652DA6,#5775B8,#43D2D4);color:#fff;flex:1}
    .frame-language-no{border:1px solid rgba(255,255,255,.17);background:rgba(255,255,255,.06);color:#e8e8f0}
    .frame-language-options{margin-top:15px;padding-top:13px;border-top:1px solid rgba(255,255,255,.1)}
    .frame-language-options[hidden]{display:none}
    .frame-language-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
    .frame-language-grid button{border:1px solid rgba(132,111,190,.3);background:rgba(255,255,255,.055);color:#f5f5ff}
    .frame-language-grid button:hover,.frame-language-grid button:focus-visible{border-color:#43D2D4;background:rgba(67,210,212,.12)}
    @media(max-width:480px){.frame-language-confirm{inset:auto 10px calc(10px + env(safe-area-inset-bottom,0px))}.frame-language-card{padding:16px;border-radius:18px}.frame-language-card h2{font-size:15px}}
  `;
  document.head.appendChild(style);
  document.body.appendChild(root);
  root.querySelector('h2').textContent = words.title;
  root.querySelector('.frame-language-detail').textContent = words.detail + ' ' + NAMES[detected];
  root.querySelector('.frame-language-yes').textContent = words.yes;
  root.querySelector('.frame-language-no').textContent = words.no;
  root.querySelector('.frame-language-options p').textContent = words.choose;

  function choose(language) {
    try { localStorage.setItem(KEY, language); localStorage.setItem('frame-language-confirmed', '1'); } catch (_) {}
    window.location.reload();
  }
  root.querySelector('.frame-language-yes').addEventListener('click', () => choose(detected));
  root.querySelector('.frame-language-no').addEventListener('click', () => {
    root.querySelector('.frame-language-options').hidden = false;
    root.querySelector('.frame-language-no').hidden = true;
  });
  const grid = root.querySelector('.frame-language-grid');
  LANGS.forEach(language => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = NAMES[language];
    button.addEventListener('click', () => choose(language));
    grid.appendChild(button);
  });
})();