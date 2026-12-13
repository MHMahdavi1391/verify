/* FRAME Verification System + i18n + forced auto-redirect countdown */
(function() {
    'use strict';

    const I18N = {
        fa: {brand_sub:'سیستم تأیید اصالت',loading:'در حال بررسی شناسه…',verified_by:'تأیید شده توسط FRAME',id_label:'شناسه',copy_id:'کپی شناسه',invalid_id_title:'شناسه نامعتبر',invalid_id_msg:'لطفاً یک شناسه معتبر وارد کنید.',db_error_title:'پایگاه داده در دسترس نیست',db_error_msg:'امکان بارگذاری اطلاعات وجود ندارد. لطفاً بعداً تلاش کنید.',no_id_title:'شناسه یافت نشد',no_id_msg:'لطفاً از طریق لینک معتبر وارد شوید.',error_default:'خطا',error_generic:'مشکلی پیش آمده است.',status_valid:'VERIFIED',status_expired:'EXPIRED',status_invalid:'INVALID',company_site:'سایت شرکت',countdown:'ورود به سایت شرکت در {s} ثانیه',redirecting:'در حال انتقال به سایت شرکت…'},
        en: {brand_sub:'Authenticity verification system',loading:'Checking ID…',verified_by:'Verified by FRAME',id_label:'ID',copy_id:'Copy ID',invalid_id_title:'Invalid ID',invalid_id_msg:'Please enter a valid ID.',db_error_title:'Database unavailable',db_error_msg:'Could not load data. Please try again later.',no_id_title:'ID not found',no_id_msg:'Please open this page using a valid link.',error_default:'Error',error_generic:'Something went wrong.',status_valid:'VERIFIED',status_expired:'EXPIRED',status_invalid:'INVALID',company_site:'Company website',countdown:'Opening company website in {s}s',redirecting:'Redirecting to the company website…'},
        fr: {brand_sub:'Système de vérification d’authenticité',loading:'Vérification de l’identifiant…',verified_by:'Vérifié par FRAME',id_label:'Identifiant',copy_id:'Copier l’identifiant',invalid_id_title:'Identifiant invalide',invalid_id_msg:'Veuillez saisir un identifiant valide.',db_error_title:'Base de données indisponible',db_error_msg:'Impossible de charger les données. Réessayez plus tard.',no_id_title:'Identifiant introuvable',no_id_msg:'Veuillez ouvrir cette page avec un lien valide.',error_default:'Erreur',error_generic:'Une erreur est survenue.',status_valid:'VÉRIFIÉ',status_expired:'EXPIRÉ',status_invalid:'INVALIDE',company_site:'Site de l’entreprise',countdown:'Ouverture du site dans {s} s',redirecting:'Redirection vers le site…'},
        ru: {brand_sub:'Система проверки подлинности',loading:'Проверка идентификатора…',verified_by:'Проверено FRAME',id_label:'Идентификатор',copy_id:'Копировать ID',invalid_id_title:'Неверный идентификатор',invalid_id_msg:'Введите корректный идентификатор.',db_error_title:'База данных недоступна',db_error_msg:'Не удалось загрузить данные. Попробуйте позже.',no_id_title:'Идентификатор не найден',no_id_msg:'Откройте страницу по действительной ссылке.',error_default:'Ошибка',error_generic:'Что-то пошло не так.',status_valid:'ПОДТВЕРЖДЁН',status_expired:'ИСТЁК',status_invalid:'НЕДЕЙСТВИТЕЛЕН',company_site:'Сайт компании',countdown:'Переход на сайт через {s} с',redirecting:'Переход на сайт компании…'}
    };

    const supported = ['fa','en','fr','ru'];
    const browserLang = (navigator.languages || [navigator.language || 'en']).map(v => String(v).toLowerCase().split('-')[0]).find(v => supported.includes(v)) || 'en';
    let lang = supported.includes(localStorage.getItem('frame-language')) ? localStorage.getItem('frame-language') : browserLang;
    function t(key) { return (I18N[lang] || I18N.fa)[key] || key; }

    function applyStaticI18n() {
        document.querySelectorAll('[data-i18n]').forEach(function(el) {
            const key = el.getAttribute('data-i18n');
            if (I18N[lang] && I18N[lang][key]) el.textContent = I18N[lang][key];
        });
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
        document.querySelectorAll('#langToggle button').forEach(function(btn) {
            btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
        });
    }

    const $ = (sel) => document.querySelector(sel);
    const loadingState = $('#loadingState');
    const resultState = $('#resultState');
    const errorState = $('#errorState');
    const statusBadge = $('#statusBadge');
    const statusLabel = $('#statusLabel');
    const detailList = $('#detailList');
    const errorTitle = $('#errorTitle');
    const errorMessage = $('#errorMessage');
    const card = $('#card');
    const companyBtn = $('#companyBtn');

    function getParam(name) {
        const url = new URL(window.location.href);
        return url.searchParams.get(name);
    }

    function safeText(str) {
        if (str === null || str === undefined) return '—';
        return String(str).trim() || '—';
    }

    function renderDetails(data, id) {
        const rows = [];
        rows.push({ label: t('id_label'), value: id, isId: true });
        const excluded = ['valid'];
        for (const [key, val] of Object.entries(data)) {
            if (excluded.includes(key)) continue;
            rows.push({ label: key, value: safeText(val), isId: false });
        }
        detailList.innerHTML = '';
        rows.forEach(row => {
            const div = document.createElement('div');
            div.className = 'detail-row';
            const labelSpan = document.createElement('span');
            labelSpan.className = 'label';
            labelSpan.textContent = row.label;
            const valueSpan = document.createElement('span');
            valueSpan.className = 'value';
            if (row.isId) valueSpan.classList.add('id-value');
            valueSpan.textContent = row.value;
            if (row.isId) {
                const copyBtn = document.createElement('button');
                copyBtn.className = 'copy-btn';
                copyBtn.setAttribute('aria-label', t('copy_id'));
                copyBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
                copyBtn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const text = row.value;
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(text).catch(function(){});
                    }
                });
                valueSpan.appendChild(copyBtn);
            }
            div.appendChild(labelSpan);
            div.appendChild(valueSpan);
            detailList.appendChild(div);
        });
    }

    function setStatus(type, label) {
        statusBadge.className = 'status-badge ' + type;
        statusLabel.textContent = label;
    }

    function showError(title, msg) {
        loadingState.classList.add('hidden');
        resultState.classList.add('hidden');
        errorState.classList.remove('hidden');
        errorTitle.textContent = title;
        errorMessage.textContent = msg;
        card.classList.remove('state-invalid', 'state-expired');
    }

    function showResult(status, data, id) {
        loadingState.classList.add('hidden');
        errorState.classList.add('hidden');
        resultState.classList.remove('hidden');
        if (status === 'valid') {
            setStatus('valid', t('status_valid'));
            card.classList.remove('state-invalid', 'state-expired');
        } else if (status === 'expired') {
            setStatus('expired', t('status_expired'));
            card.classList.add('state-expired');
            card.classList.remove('state-invalid');
        } else {
            setStatus('invalid', t('status_invalid'));
            card.classList.add('state-invalid');
            card.classList.remove('state-expired');
        }
        if (data && typeof data === 'object') renderDetails(data, id);
        else detailList.innerHTML = '';
    }

    async function verify(id) {
        if (!id || id.trim() === '') {
            showError(t('invalid_id_title'), t('invalid_id_msg'));
            return;
        }
        const cleanId = id.trim();
        try {
            const response = await fetch('database.json');
            if (!response.ok) throw new Error('Network response was not ok');
            const db = await response.json();
            if (!db || typeof db !== 'object') throw new Error('Invalid database format');
            const record = db[cleanId];
            if (!record) {
                showResult('invalid', null, cleanId);
                return;
            }
            if (record.valid === true) showResult('valid', record, cleanId);
            else showResult('expired', record, cleanId);
        } catch (err) {
            console.error('Verification error:', err);
            showError(t('db_error_title'), t('db_error_msg'));
        }
    }

    function startCountdown() {
        if (!companyBtn || !localStorage.getItem('frame-language')) return;
        const TARGET = 'https://mhmahdavi1391.github.io/frame/';
        let seconds = 5;
        companyBtn.classList.add('counting');
        companyBtn.removeAttribute('href');
        companyBtn.style.pointerEvents = 'none';
        function update() {
            if (seconds > 0) {
                companyBtn.textContent = t('countdown').replace('{s}', seconds);
                seconds--;
                setTimeout(update, 1000);
            } else {
                companyBtn.textContent = t('redirecting');
                window.location.href = TARGET;
            }
        }
        update();
    }

    function init() {
        applyStaticI18n();
        startCountdown();
        document.querySelectorAll('#langToggle button').forEach(function(btn) {
            btn.addEventListener('click', function() {
                const selected = btn.getAttribute('data-lang');
                if (selected === 'auto') { localStorage.setItem('frame-language', 'auto'); lang = browserLang; }
                else { lang = selected; localStorage.setItem('frame-language', lang); }
                applyStaticI18n();
                const id = getParam('id');
                if (id && id.trim() !== '') verify(id.trim());
                else {
                    loadingState.classList.add('hidden');
                    errorState.classList.remove('hidden');
                    errorTitle.textContent = t('no_id_title');
                    errorMessage.textContent = t('no_id_msg');
                }
            });
        });

        const id = getParam('id');
        if (id && id.trim() !== '') {
            verify(id.trim());
        } else {
            loadingState.classList.add('hidden');
            errorState.classList.remove('hidden');
            errorTitle.textContent = t('no_id_title');
            errorMessage.textContent = t('no_id_msg');
            card.classList.remove('state-invalid', 'state-expired');
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
