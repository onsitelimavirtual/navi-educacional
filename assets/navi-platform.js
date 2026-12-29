(() => {
  'use strict';
  // NAVI v4.1.0 — camada de plataforma: PWA, selo de plano e contador.
  // Tudo aqui degrada em silêncio: se um recurso ainda não estiver ativo no
  // servidor (ex.: migration não executada), a página continua funcionando.
  const NAVI_VERSION = '4.1.0';
  window.NAVI_VERSION = NAVI_VERSION;
  const scriptUrl = document.currentScript && document.currentScript.src;
  const rootUrl = scriptUrl ? scriptUrl.replace(/assets\/navi-platform\.js(?:\?.*)?$/, '') : new URL('./', window.location.href).href;

  // --- PWA: service worker network-first, sem loop de atualização ---
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloading) return;
      try {
        if (sessionStorage.getItem('navi.swReloaded.' + NAVI_VERSION)) return;
        sessionStorage.setItem('navi.swReloaded.' + NAVI_VERSION, '1');
      } catch (e) { /* sem sessionStorage, não recarrega */ return; }
      reloading = true;
      window.location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(rootUrl + 'sw.js', { scope: rootUrl, updateViaCache: 'none' })
        .then((registration) => registration.update())
        .catch(() => { /* PWA é opcional; o site segue sem ele */ });
    });
  }

  const client = () => (window.NAVI_AUTH && window.NAVI_AUTH.client) || null;

  // --- Selo de plano (navi_licenses; silencioso até a migration rodar) ---
  async function renderPlan(userId) {
    const bar = document.querySelector('[data-navi-auth]');
    if (!bar) return;
    // Remove selos duplicados de eventos simultâneos e cria o selo já,
    // antes da consulta, para eventos seguintes reutilizarem o mesmo.
    const seals = bar.querySelectorAll('[data-navi-plan]');
    seals.forEach((extra, index) => { if (index > 0) extra.remove(); });
    let seal = seals[0] || null;
    if (!userId || !client()) { if (seal) seal.remove(); return; }
    if (!seal) {
      seal = document.createElement('span');
      seal.setAttribute('data-navi-plan', '');
      seal.setAttribute('aria-live', 'polite');
      bar.appendChild(seal);
    }
    try {
      const { data, error } = await client()
        .from('navi_licenses')
        .select('plano,validade,origem')
        .eq('user_id', userId)
        .order('validade', { ascending: false })
        .limit(1);
      if (error) { if (seal) seal.remove(); return; } // tabela ainda não existe
      const license = Array.isArray(data) && data.length ? data[0] : null;
      if (!license) { seal.textContent = 'Plano: gratuito'; return; }
      const until = license.validade ? new Date(license.validade) : null;
      const dateText = until && !Number.isNaN(until.getTime())
        ? until.toLocaleDateString('pt-BR') : null;
      if (until && until.getTime() < Date.now()) {
        seal.textContent = 'Plano ' + license.plano + ' expirado' + (dateText ? ' em ' + dateText : '');
      } else {
        seal.textContent = 'Plano: ' + license.plano + (dateText ? ' · válido até ' + dateText : '');
      }
    } catch (e) { if (seal) seal.remove(); }
  }

  window.addEventListener('navi-auth-changed', (event) => {
    renderPlan(event.detail && event.detail.userId);
  });
  if (window.NAVI_AUTH_READY) {
    window.NAVI_AUTH_READY.then(() => renderPlan(window.NAVI_AUTH_USER_ID)).catch(() => {});
  }

  // --- Contador de visitas (RPC navi_register_visit; fallback local) ---
  async function registerVisit() {
    const counter = document.getElementById('page-visits');
    if (!counter || !client()) return; // mantém o contador local já exibido
    const path = window.location.pathname || '/';
    try {
      const countedKey = 'navi.visitCounted:' + path;
      let total = null;
      if (sessionStorage.getItem(countedKey)) {
        const { data, error } = await client().rpc('navi_page_visits_total', { p_path: path });
        if (error) return;
        total = data;
      } else {
        const { data, error } = await client().rpc('navi_register_visit', { p_path: path });
        if (error) return; // migration ainda não executada: fica o contador local
        total = data;
        sessionStorage.setItem(countedKey, '1');
      }
      const value = Number(total);
      if (Number.isFinite(value) && value > 0) {
        counter.textContent = 'Visitas registradas nesta página: ' + value.toLocaleString('pt-BR');
      }
    } catch (e) { /* fallback: contador local permanece */ }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', registerVisit);
  } else {
    registerVisit();
  }
})();
