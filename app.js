(function () {
  const API = window.CinefinAPI;
  const appEl = document.getElementById('app');
  const modalRoot = document.getElementById('modal-root');
  const toastRoot = document.getElementById('toast-root');

  const ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 3 10.5V21h6v-6h6v6h6V10.5L12 3z"/></svg>',
    collections: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-3 9h-4v4h-2v-4H7V9h4V5h2v4h4v2z"/></svg>',
    catalog: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z"/></svg>',
    favorites: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zM9.5 14C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>',
    history: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 3a9 9 0 0 0-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42A8.954 8.954 0 0 0 13 21a9 9 0 0 0 0-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/></svg>',
    elementum: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM19 18H6c-2.21 0-4-1.79-4-4s1.79-4 4-4h.71C7.37 7.69 9.48 6 12 6c3.04 0 5.5 2.46 5.5 5.5v.5H19c1.66 0 3 1.34 3 3s-1.34 3-3 3z"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.61l-1.92-3.32a.5.5 0 0 0-.59-.22l-2.39.96a7.02 7.02 0 0 0-1.62-.94l-.36-2.54a.49.49 0 0 0-.48-.41h-3.84a.49.49 0 0 0-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.5.5 0 0 0-.59.22L2.74 8.87a.5.5 0 0 0 .12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/></svg>'
  };

  let route = { name: 'home' };
  let navStack = [{ name: 'home' }];
  let heroTimer = null;
  let globalElQueueTimer = null;
  let globalSsTimer = null;
  let pendingElItem = null;
  let lastSearchState = { query: '', source: null, key: '', html: '', elPool: [] };
  let lastCatalogState = null;
  let heroPaused = false;
  let activeHls = null;
  let activeProgressTimer = null;
  let syncGroup = null; // { id, name }
  let syncSocket = null;
  let syncApplyingRemote = false;
  let activeSyncHandler = null;
  let elSettingsExpanded = false;

  function T() { return window.CINEFIN_I18N[API.state.lang] || window.CINEFIN_I18N.es; }
  function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg;
    toastRoot.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  function reelSvg(size = 54) {
    return `<svg class="reel-svg" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none">
      <circle cx="32" cy="32" r="26" stroke="#c4a26f" stroke-width="3.5" opacity="0.9"/>
      <circle cx="32" cy="32" r="7" stroke="#c4a26f" stroke-width="2" opacity="0.4"/>
      <circle cx="32" cy="32" r="3" fill="#c4a26f"/>
      <circle cx="32" cy="15" r="4.5" stroke="#c4a26f" stroke-width="2.5"/>
      <circle cx="48" cy="26.8" r="4.5" stroke="#c4a26f" stroke-width="2.5"/>
      <circle cx="42" cy="45.8" r="4.5" stroke="#c4a26f" stroke-width="2.5"/>
      <circle cx="22" cy="45.8" r="4.5" stroke="#c4a26f" stroke-width="2.5"/>
      <circle cx="16" cy="26.8" r="4.5" stroke="#c4a26f" stroke-width="2.5"/>
    </svg>`;
  }

  function loaderHtml(msg) {
    return `<div class="loader-wrap">${reelSvg(54)}<div>${esc(msg || T().loading)}</div></div>`;
  }

  function go(name, params = {}, isBack = false) {
    clearInterval(heroTimer); heroTimer = null;
    clearInterval(globalElQueueTimer); globalElQueueTimer = null;
    clearInterval(globalSsTimer); globalSsTimer = null;
    const next = Object.assign({ name }, params);
    if (!isBack) {
      const top = navStack[navStack.length - 1];
      if (!top || top.name !== next.name || top.id !== next.id) navStack.push(next);
      if (navStack.length > 40) navStack.shift();
    }
    route = next;
    const hash = '#' + name + (params.id ? '/' + encodeURIComponent(params.id) : '');
    if (location.hash !== hash) {
      try { history.pushState({ cinefin: true }, '', hash); } catch {}
    }
    render();
    window.scrollTo(0, 0);
  }

  function goBack() {
    if (navStack.length > 1) {
      navStack.pop();
      const prev = navStack[navStack.length - 1];
      go(prev.name, Object.assign({}, prev), true);
    } else {
      go('home', {}, true);
    }
  }

  function goHome() {
    navStack = [{ name: 'home' }];
    go('home', {}, true);
  }

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (document.getElementById('pl-root') || document.getElementById('elp-root')) return;
    if (modalRoot.innerHTML.trim() !== '') {
      clearInterval(globalSsTimer); globalSsTimer = null;
      modalRoot.innerHTML = '';
    }
  });

  window.addEventListener('popstate', () => {
    const raw = (location.hash || '#home').replace(/^#/, '');
    const slash = raw.indexOf('/');
    const name = slash >= 0 ? raw.slice(0, slash) : raw;
    const id = slash >= 0 ? decodeURIComponent(raw.slice(slash + 1)) : undefined;
    if (!name) { go('home', {}, true); return; }
    let personName;
    const match = [...navStack].reverse().find(e => e.name === name && e.id === id);
    if (match?.personName) personName = match.personName;
    if (navStack.length > 1 && navStack[navStack.length - 2].name === name && navStack[navStack.length - 2].id === id) {
      navStack.pop();
    }
    const params = id ? { id } : {};
    if (personName) params.personName = personName;
    go(name, params, true);
  });

  function ensureSyncSocket() {
    if (syncSocket && syncSocket.readyState <= 1) return;
    try {
      syncSocket = new WebSocket(API.syncPlaySocketUrl());
      syncSocket.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg.MessageType === 'SyncPlayCommand' && activeSyncHandler) activeSyncHandler(msg.Data);
          if (msg.MessageType === 'SyncPlayGroupUpdate') {
            if (msg.Data?.Type === 'GroupLeft') { syncGroup = null; syncSocket?.close(); syncSocket = null; }
            else if (msg.Data?.Type === 'GroupJoined' && msg.Data?.Data) {
              syncGroup = { id: msg.Data.Data.GroupId, name: msg.Data.Data.GroupName || 'Grupo' };
            }
          }
        } catch {}
      };
      syncSocket.onclose = () => { syncSocket = null; };
    } catch {}
  }

  async function openSyncPlayModal() {
    const en = API.state.lang === 'en';
    const draw = async () => {
      const groups = await API.syncPlayList();
      modalRoot.innerHTML = `<div class="overlay" id="sp-ov"><div class="modal" style="max-width:520px" onclick="event.stopPropagation()">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div><div class="eyebrow">SYNCPLAY</div><h2 style="margin:4px 0 0">${en ? 'Watch together' : 'Ver en grupo'}</h2></div>
          <button class="btn" id="sp-close">✕</button>
        </div>
        ${syncGroup ? `<div class="syncplay-group-row">
          <div><div class="eyebrow">${en ? 'ACTIVE GROUP' : 'GRUPO ACTIVO'}</div><strong>${esc(syncGroup.name)}</strong></div>
          <button class="btn" id="sp-leave">${en ? 'Leave' : 'Salir'}</button>
        </div>` : ''}
        <div style="display:flex;gap:8px">
          <input id="sp-name" class="input" placeholder="${en ? 'New group name…' : 'Nombre del nuevo grupo…'}" value="${esc((API.state.username || 'Cinefin') + ' · Grupo')}">
          <button class="btn primary" id="sp-new">${en ? 'Create' : 'Crear'}</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
          <div class="eyebrow">${en ? 'ACTIVE GROUPS ON SERVER' : 'GRUPOS ACTIVOS EN EL SERVIDOR'}</div>
          ${groups.length ? groups.map(g => `<div class="syncplay-group-row">
            <div><strong>${esc(g.GroupName || g.GroupId)}</strong><div style="font-size:11px;color:var(--text-muted)">${(g.Participants || []).length} ${en ? 'participants' : 'participantes'}</div></div>
            <button class="btn" data-sp-join="${esc(g.GroupId)}" data-sp-name="${esc(g.GroupName || 'Grupo')}">${en ? 'Join' : 'Unirse'}</button>
          </div>`).join('') : `<div style="font-size:13px;color:var(--text-muted)">${en ? 'No active groups yet.' : 'No hay grupos activos ahora mismo.'}</div>`}
        </div>
      </div></div>`;
      document.getElementById('sp-ov').onclick = () => modalRoot.innerHTML = '';
      document.getElementById('sp-close').onclick = () => modalRoot.innerHTML = '';
      document.getElementById('sp-new').onclick = async () => {
        const name = document.getElementById('sp-name').value.trim() || 'Cinefin';
        try {
          await API.syncPlayNew(name);
          syncGroup = { id: 'local', name };
          ensureSyncSocket();
          toast(en ? `Group "${name}" created` : `Grupo «${name}» creado`);
          draw();
        } catch (e) { toast('Error SyncPlay: ' + e.message); }
      };
      document.getElementById('sp-leave')?.addEventListener('click', async () => {
        await API.syncPlayLeave();
        syncGroup = null;
        syncSocket?.close(); syncSocket = null;
        toast(en ? 'Left group' : 'Saliste del grupo');
        draw();
      });
      modalRoot.querySelectorAll('[data-sp-join]').forEach(b => b.onclick = async () => {
        try {
          await API.syncPlayJoin(b.dataset.spJoin);
          syncGroup = { id: b.dataset.spJoin, name: b.dataset.spName };
          ensureSyncSocket();
          toast(en ? `Joined "${syncGroup.name}"` : `Unido a «${syncGroup.name}»`);
          draw();
        } catch (e) { toast('Error SyncPlay: ' + e.message); }
      });
    };
    draw();
  }

  function sidebarHtml(active) {
    const t = T();
    const tabs = [
      ['home', t.navHome, ICONS.home],
      ['collections', t.navCollections, ICONS.collections],
      ['catalog', t.navCatalog, ICONS.catalog],
      ['favorites', API.state.lang === 'en' ? 'Favorites' : 'Favoritos', ICONS.favorites],
      ['search', t.navSearch, ICONS.search],
      ['history', t.navHistory, ICONS.history]
    ];
    if (API.state.elementumEnabled && API.state.elementumUrl) {
      tabs.push(['elementum', 'Elementum', ICONS.elementum]);
    }
    return `<aside class="sidebar">
      <div class="brand" data-nav="home"><div class="brand-mark"></div><div class="brand-text">CINE<span>FIN</span></div></div>
      ${tabs.map(([id, label, icon]) => `<button class="nav-btn ${active === id ? 'active' : ''}" data-nav="${id}">${icon}<span class="nav-label">${esc(label)}</span></button>`).join('')}
      <div class="nav-spacer"></div>
      <button class="nav-btn ${active === 'settings' ? 'active' : ''}" data-nav="settings">${ICONS.settings}<span class="nav-label">${esc(t.navSettings)}</span></button>
    </aside>`;
  }

  function bindNav(root) {
    root.querySelectorAll('[data-nav]').forEach(el => {
      el.addEventListener('click', () => go(el.dataset.nav));
    });
    root.querySelectorAll('[data-open-item]').forEach(el => {
      el.addEventListener('click', () => {
        const type = el.dataset.type || '';
        go(type.toLowerCase() === 'boxset' ? 'collection' : 'detail', { id: el.dataset.openItem });
      });
    });
    root.querySelectorAll('[data-open-person]').forEach(el => {
      el.addEventListener('click', () => go('person', { id: el.dataset.openPerson, personName: el.dataset.personName || '' }));
    });
    root.querySelectorAll('[data-scroll-dir]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const section = btn.closest('.section');
        const scroller = section?.querySelector('.row-scroll');
        if (!scroller) return;
        const step = Math.max(360, Math.floor(scroller.clientWidth * 0.78));
        scroller.scrollBy({ left: Number(btn.dataset.scrollDir) * step, behavior: 'smooth' });
      });
    });
  }

  function posterCard(item, removableWatchlist = false) {
    const img = API.primaryImg(item, 380);
    const played = item.UserData?.Played;
    const fav = item.UserData?.IsFavorite;
    const pct = item.UserData?.PlayedPercentage || ((item.RunTimeTicks && item.UserData?.PlaybackPositionTicks) ? (item.UserData.PlaybackPositionTicks / item.RunTimeTicks) * 100 : 0);
    const cty = API.countryEs(item.ProductionLocations?.[0]);
    const meta = [item.ProductionYear, cty || (item.Type === 'BoxSet' && item.ChildCount ? `${item.ChildCount} títulos` : '')].filter(Boolean).join(' · ');
    return `<div class="poster-card" data-open-item="${esc(item.Id)}" data-type="${esc(item.Type || '')}">
      <div class="poster-frame">
        ${img ? `<img loading="lazy" src="${esc(img)}" alt="${esc(item.Name)}">` : `<div class="poster-placeholder">${esc(item.Name)}</div>`}
        ${(played || fav) ? `<div class="card-badges">${fav ? '<div class="badge-dot">♥</div>' : ''}${played ? '<div class="badge-dot played">✓</div>' : ''}</div>` : ''}
        ${removableWatchlist ? `<button type="button" class="land-remove-btn" data-remove-watchlist="${esc(item.Id)}" title="${API.state.lang==='en'?'Remove from Watch later':'Quitar de Ver más tarde'}">×</button>` : ''}
        ${pct > 2 && !played ? `<div class="progress-bar"><div class="progress-fill" style="width:${Math.min(100, pct)}%"></div></div>` : ''}
      </div>
      <div class="card-title">${esc(item.Name)}</div>
      <div class="card-meta"><span>${esc(meta)}</span>${item.CommunityRating ? `<span class="rating-star">★ ${item.CommunityRating.toFixed(1)}</span>` : ''}</div>
    </div>`;
  }

  function landCard(item, subtitleOverride = null, badgeText = null, removable = false) {
    const img = API.thumbImg(item, 640);
    const pct = item.UserData?.PlayedPercentage || ((item.RunTimeTicks && item.UserData?.PlaybackPositionTicks) ? (item.UserData.PlaybackPositionTicks / item.RunTimeTicks) * 100 : 0);
    const title = item.Type === 'Episode' && item.SeriesName ? `${item.SeriesName} T${item.ParentIndexNumber||1}·E${item.IndexNumber||1}` : item.Name;
    const sub = subtitleOverride || [item.Type === 'Episode' ? item.Name : '', API.fmtRemaining(item) || item.ProductionYear || ''].filter(Boolean).join(' · ');
    const badge = badgeText || API.fmtRemaining(item);
    return `<div class="land-card" data-open-item="${esc(item.Id)}" data-type="${esc(item.Type || '')}">
      <div class="land-frame">
        ${img ? `<img loading="lazy" src="${esc(img)}" alt="${esc(title)}">` : ''}
        <div class="land-scrim"></div>
        ${badge ? `<div class="land-pill">${esc(badge.toUpperCase())}</div>` : ''}
        ${removable ? `<button type="button" class="land-remove-btn" data-remove-resume="${esc(item.Id)}" title="Quitar de Seguir viendo">×</button>` : ''}
        <div class="land-info"><div class="t">${esc(title)}</div><div class="s">${esc(sub)}</div></div>
        ${pct > 2 && !item.UserData?.Played ? `<div class="progress-bar"><div class="progress-fill" style="width:${Math.min(100, pct)}%"></div></div>` : ''}
      </div>
    </div>`;
  }

  function sectionHtml(title, eyebrow, itemsHtml, actionHtml = '') {
    return `<section class="section">
      <div class="section-head"><div><div class="eyebrow">${esc(eyebrow)}</div><h2>${esc(title)}</h2></div><div class="section-head-actions">${actionHtml}<div class="scroll-arrows"><button class="scroll-arrow" type="button" data-scroll-dir="-1" aria-label="Anterior">‹</button><button class="scroll-arrow" type="button" data-scroll-dir="1" aria-label="Siguiente">›</button></div></div></div>
      <div class="row-scroll">${itemsHtml}</div>
    </section>`;
  }

  // ---- Views ----

  function render() {
    applyUiFontScale(API.state.uiFontScale || 1);
    if (!API.isAuth()) { renderLogin(); return; }
    const shell = `<div class="shell">${sidebarHtml(route.name)}<main class="main" id="main-view">${loaderHtml()}</main></div>`;
    appEl.innerHTML = shell;
    bindNav(appEl);
    const view = document.getElementById('main-view');
    switch (route.name) {
      case 'home': renderHome(view); break;
      case 'collections': renderCollections(view); break;
      case 'collection': renderCollectionDetail(view, route.id); break;
      case 'catalog': renderCatalog(view); break;
      case 'favorites': renderFavorites(view); break;
      case 'search': renderSearch(view); break;
      case 'detail': renderDetail(view, route.id); break;
      case 'person': renderPerson(view, route.id, route.personName); break;
      case 'history': renderHistory(view); break;
      case 'summary': renderSummary(view); break;
      case 'sixdegrees': renderSixDegrees(view); break;
      case 'atlas': renderAtlas(view); break;
      case 'dna': renderDna(view); break;
      case 'historytimeline': renderFilmHistory(view); break;
      case 'elementum': renderElementum(view); break;
      case 'settings': renderSettings(view); break;
      default: renderHome(view);
    }
  }

  function renderLogin() {
    let step = 'server';
    let serverUrl = API.state.serverUrl || 'http://192.168.1.';
    let serverName = 'Jellyfin';
    let qcEnabled = false;
    let qcData = null;
    let err = '';

    const draw = () => {
      const t = T();
      const lang = API.state.lang;
      appEl.innerHTML = `<div class="login-wrap">
        <div class="login-hero">
          <div class="brand login-brand"><div class="brand-mark"></div><div class="brand-text">CINE<span>FIN</span></div></div>
          <h1>${esc(t.loginHeroTitle)}</h1>
          <p>${esc(t.loginHeroDesc)}</p>
          <div class="eyebrow" style="margin-top:20px">${esc(t.loginHeroEye)}</div>
        </div>
        <div class="login-card">
          <div style="display:flex;justify-content:flex-end;gap:6px;margin-bottom:-4px">
            <button class="chip ${lang==='es'?'active':''}" data-login-lang="es">ES</button>
            <button class="chip ${lang==='en'?'active':''}" data-login-lang="en">EN</button>
          </div>
          ${step === 'server' ? `
            <div class="eyebrow">${esc(t.connectServer)}</div>
            <h2 style="margin:0">${esc(t.serverAddress)}</h2>
            <div class="field"><label>${esc(t.serverUrlLabel)}</label><input id="srv-url" class="input" value="${esc(serverUrl)}" placeholder="http://192.168.1.50:8096"></div>
            ${API.state.profiles.length ? `<div class="chips wrap">${API.state.profiles.map((p, i) => `<button class="chip" data-prof="${i}">${esc(p.username)}</button>`).join('')}</div>` : ''}
            ${err ? `<div class="error-text">${esc(err)}</div>` : ''}
            <button id="btn-conn" class="btn primary full">${esc(t.continueBtn)}</button>
          ` : step === 'qc' ? `
            <div class="eyebrow">QUICK CONNECT</div>
            <h2 style="margin:0">${esc(t.qcTitle)}</h2>
            <div class="qc-box">${esc(qcData?.Code || '------')}</div>
            <div style="font-size:13px;color:var(--text-sec);text-align:center">${esc(t.qcHint)}</div>
            <button id="btn-back-login" class="btn full">${esc(t.useUserPass)}</button>
          ` : `
            <div class="eyebrow">${esc(serverName)}</div>
            <h2 style="margin:0">${esc(t.signInTitle)}</h2>
            <div class="field"><label>${esc(t.usernameLabel)}</label><input id="login-u" class="input" autocomplete="username"></div>
            <div class="field"><label>${esc(t.passwordLabel)}</label><input id="login-p" type="password" class="input" autocomplete="current-password"></div>
            ${err ? `<div class="error-text">${esc(err)}</div>` : ''}
            <button id="btn-login" class="btn primary full">${esc(t.enterBtn)}</button>
            ${qcEnabled ? `<button id="btn-qc" class="btn full">${esc(t.useQc)}</button>` : ''}
            <button id="btn-change-srv" class="btn full">${esc(t.changeServer)}</button>
          `}
        </div>
      </div>`;

      appEl.querySelectorAll('[data-login-lang]').forEach(b => b.addEventListener('click', () => {
        API.setLang(b.dataset.loginLang);
        draw();
      }));

      appEl.querySelectorAll('[data-prof]').forEach(b => b.addEventListener('click', () => {
        API.switchProfile(API.state.profiles[Number(b.dataset.prof)]);
        go('home');
      }));

      if (step === 'server') {
        const inp = document.getElementById('srv-url');
        const goConn = async () => {
          err = '';
          try {
            const r = await API.testServer(inp.value);
            serverUrl = r.url; serverName = r.info.ServerName || 'Jellyfin'; qcEnabled = r.quickConnectEnabled;
            step = 'creds'; draw();
          } catch (e) { err = `${t.connectErr} (${e.message})`; draw(); }
        };
        document.getElementById('btn-conn').onclick = goConn;
        inp.onkeydown = e => { if (e.key === 'Enter') goConn(); };
      } else if (step === 'creds') {
        const doLogin = async () => {
          err = '';
          try {
            await API.login(serverUrl, document.getElementById('login-u').value, document.getElementById('login-p').value);
            go('home');
          } catch (e) { err = `${t.loginErr}: ${e.message}`; draw(); }
        };
        document.getElementById('btn-login').onclick = doLogin;
        document.getElementById('login-p').onkeydown = e => { if (e.key === 'Enter') doLogin(); };
        document.getElementById('btn-change-srv').onclick = () => { step = 'server'; draw(); };
        const qcBtn = document.getElementById('btn-qc');
        if (qcBtn) qcBtn.onclick = async () => {
          try {
            qcData = await API.initQuickConnect(serverUrl);
            step = 'qc'; draw();
            const poll = setInterval(async () => {
              if (step !== 'qc') return clearInterval(poll);
              const st = await API.checkQuickConnect(serverUrl, qcData.Secret).catch(() => null);
              if (st?.Authenticated) {
                clearInterval(poll);
                await API.finishQuickConnect(serverUrl, qcData.Secret, serverName);
                go('home');
              }
            }, 2500);
          } catch (e) { err = t.qcUnavailable; draw(); }
        };
      } else if (step === 'qc') {
        document.getElementById('btn-back-login').onclick = () => { step = 'creds'; draw(); };
      }
    };
    draw();
  }

  function extractAwards(item) {
    const hay = `${(item.Tags || []).join(' ')} ${(item.Taglines || []).join(' ')} ${item.Overview || ''}`.toLowerCase();
    if (!hay.trim()) return [];
    const rules = [
      ['Palma de Oro', ['palma de oro', "palme d'or", 'palme dor']],
      ['León de Oro', ['león de oro', 'leon de oro', 'golden lion']],
      ['Oso de Oro', ['oso de oro', 'golden bear']],
      ['Concha de Oro', ['concha de oro', 'golden shell']],
      ['Oscar', ['premio oscar', 'premios oscar', 'óscar', 'academy award', 'ganadora del oscar', 'ganador del oscar', 'oscar a la mejor', 'oscar al mejor']],
      ['Goya', ['premio goya', 'premios goya', 'ganadora del goya', 'ganador del goya', 'goya a la mejor', 'goya al mejor']],
      ['Globo de Oro', ['globo de oro', 'globos de oro', 'golden globe']],
      ['BAFTA', ['bafta']],
      ['César', ['premio césar', 'premios césar', 'cesar award']],
      ['Cannes', ['festival de cannes', 'cannes']],
      ['Venecia', ['festival de venecia', 'mostra de venecia', 'venice film festival']],
      ['San Sebastián', ['festival de san sebastián', 'san sebastian', 'donostia']]
    ];
    const out = [];
    for (const [label, pats] of rules) {
      if (pats.some(p => hay.includes(p))) {
        if (label === 'Cannes' && out.includes('Palma de Oro')) continue;
        if (label === 'Venecia' && out.includes('León de Oro')) continue;
        if (label === 'San Sebastián' && out.includes('Concha de Oro')) continue;
        out.push(label);
        if (out.length >= 4) break;
      }
    }
    return out;
  }

  function applyUiFontScale(scale) {
    const s = [0.9, 1, 1.15, 1.3].includes(Number(scale)) ? Number(scale) : 1;
    if (appEl) appEl.style.zoom = s === 1 ? '' : String(s);
    return s;
  }

  function applyCueSize(px, bottomPct = API.state.subtitleBottomPct || 0) {
    const clamped = Math.max(14, Math.min(36, px || 22));
    const pct = Math.max(0, Math.min(24, Number(bottomPct) || 0));
    let el = document.getElementById('cinefin-cue-size');
    if (!el) {
      el = document.createElement('style');
      el.id = 'cinefin-cue-size';
      document.head.appendChild(el);
    }
    el.textContent = `video::cue { font-size: ${clamped}px !important; }`;
    const vid = document.getElementById('pl-vid');
    if (vid?.textTracks) {
      for (let i = 0; i < vid.textTracks.length; i++) {
        const cues = vid.textTracks[i].cues;
        if (!cues) continue;
        for (let j = 0; j < cues.length; j++) {
          try { cues[j].line = pct > 0 ? Math.max(52, 94 - pct) : 'auto'; } catch {}
        }
      }
    }
    return clamped;
  }

  function applyDynamicAccent(el, imgUrl) {
    if (!el || !imgUrl || !API.state.dynamicAccent) return;
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = 20; c.height = 20;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, 20, 20);
          const data = ctx.getImageData(0, 0, 20, 20).data;
          let r = 0, g = 0, b = 0, wSum = 0;
          for (let i = 0; i < data.length; i += 4) {
            const pr = data[i], pg = data[i+1], pb = data[i+2];
            const mx = Math.max(pr, pg, pb), mn = Math.min(pr, pg, pb);
            const sat = mx ? (mx - mn) / mx : 0;
            const lum = (pr + pg + pb) / 3;
            const w = (lum > 28 && lum < 235) ? (0.4 + sat * 2.5) : 0.05;
            r += pr * w; g += pg * w; b += pb * w; wSum += w;
          }
          if (wSum > 0) {
            const rr = Math.round(r / wSum), gg = Math.round(g / wSum), bb = Math.round(b / wSum);
            el.style.setProperty('--dyn-accent', `rgba(${rr},${gg},${bb},0.28)`);
            el.style.setProperty('--dyn-accent-border', `rgba(${rr},${gg},${bb},0.52)`);
            el.classList.add('has-dyn-accent');
          }
        } catch {}
      };
      img.src = imgUrl;
    } catch {}
  }

  function mediaSourceLabel(s) {
    const v = (s.MediaStreams || []).find(st => st.Type === 'Video');
    const res = v?.Width ? (v.Width >= 3800 ? '4K' : v.Width >= 1900 ? '1080p' : v.Width >= 1200 ? '720p' : `${v.Height || ''}p`) : '';
    const hdr = v?.VideoRange && /hdr|dovi|dolby/i.test(v.VideoRange) ? 'HDR' : '';
    return [res, hdr, s.Container?.toUpperCase(), s.Size ? (s.Size/1073741824).toFixed(1)+' GB' : '', s.Name].filter(Boolean).join(' · ');
  }

  async function renderHome(view) {
    const t = T();
    try {
      let d = API.loadHomeCache();
      let heroIdx = 0;

      const heroHtml = () => {
        const h = d.heroItems[heroIdx % d.heroItems.length];
        if (!h) return '';
        const bg = API.backdropImg(h, 1920);
        const logo = API.logoImg(h, 520);
        const dir = (h.People || []).find(p => p.Type === 'Director')?.Name;
        const meta = [dir, h.ProductionYear, API.countryEs(h.ProductionLocations?.[0]), API.fmtRuntime(h.RunTimeTicks)].filter(Boolean).join(' · ');
        return `<div class="hero">
          ${bg ? `<img class="hero-bg" src="${esc(bg)}" alt="${esc(h.Name)}">` : ''}
          <div class="hero-scrim-h"></div><div class="hero-scrim-v"></div>
          <div class="hero-content">
            <div class="eyebrow">${esc(t.topRecentEye)}${h.CommunityRating ? ` · IMDb ${h.CommunityRating.toFixed(1)}` : ''}</div>
            ${logo ? `<img class="hero-logo" src="${esc(logo)}" alt="${esc(h.Name)}">` : `<h1 class="hero-title">${esc(h.Name)}</h1>`}
            <div class="hero-meta"><span>${esc(meta)}</span>${h.CommunityRating ? `<span class="rating-pill"><span class="rating-star">★</span>${h.CommunityRating.toFixed(1)}</span>` : ''}</div>
            <div class="hero-overview">${esc(h.Overview || '')}</div>
            <div class="hero-actions">
              <button class="btn primary" id="hero-play">▶ ${esc(t.play)}</button>
              <button class="btn" id="hero-detail">${esc(t.details)}</button>
              <button class="btn" id="hero-random">🎲 ${esc(t.random)}</button>
            </div>
          </div>
          <div class="hero-dots">${d.heroItems.map((_, i) => `<button class="hero-dot ${i === heroIdx ? 'active' : ''}" data-hdot="${i}"></button>`).join('')}</div>
        </div>`;
      };

      const paint = () => {
        clearInterval(heroTimer); heroTimer = null;
        view.innerHTML = `<div id="hero-slot">${heroHtml()}</div>
          ${d.watchlistItems.length ? sectionHtml(t.watchlist, `${d.watchlistItems.length} ${API.state.lang==='en'?'TITLES':'TÍTULOS'}`, d.watchlistItems.map(i => posterCard(i, true)).join('')) : ''}
          ${d.recommendedItems?.length ? sectionHtml(API.state.lang==='en'?'Recommended for you today':'Recomendado para ti hoy', API.state.lang==='en'?'DAILY PICKS':'PARA TI · HOY', d.recommendedItems.map(posterCard).join('')) : ''}
          ${d.hiddenGems.length ? sectionHtml(t.hiddenGems, t.hiddenGemsEye, d.hiddenGems.map(posterCard).join('')) : ''}
          ${d.anniversaries.length ? sectionHtml(t.onThisDay, t.onThisDayEye, d.anniversaries.map(posterCard).join('')) : ''}
          ${d.seasonalItems.length ? sectionHtml(d.seasonalTitle, API.state.lang==='en'?'SEASONAL':'TEMPORADA', d.seasonalItems.map(posterCard).join('')) : ''}
          ${d.awardsItems?.length ? sectionHtml(d.awardsTitle, d.awardsEyebrow, d.awardsItems.map(posterCard).join('')) : ''}
          ${d.festItems.length ? sectionHtml(d.fest.t, d.fest.s, d.festItems.map(posterCard).join('')) : ''}
          ${d.resume.length ? sectionHtml(t.resume, t.resumeEye, d.resume.map(i => landCard(i, null, null, true)).join('')) : ''}
          ${d.nextUp.length ? sectionHtml(t.nextUp, 'SERIES', d.nextUp.map(i => landCard(i)).join('')) : ''}
          ${d.collections.length ? sectionHtml(t.collections, API.state.lang==='en'?'SELECTION':'SELECCIÓN', d.collections.map(posterCard).join(''), `<button class="btn ghost" data-nav="collections">${esc(t.seeAll)}</button>`) : ''}
          ${d.latestMovies.length ? sectionHtml(t.latestMovies, t.latestMoviesEye, d.latestMovies.map(posterCard).join(''), `<button class="btn ghost" data-nav="catalog">${esc(t.exploreCatalog)}</button>`) : ''}
          <section class="section">
            <div class="section-head"><div><div class="eyebrow">${API.state.lang==='en'?'CINEPHILE EXPLORER':'EXPLORADOR CINÉFILO'}</div><h2>${API.state.lang==='en'?'Discover your library':'Descubre tu filmoteca'}</h2></div></div>
            <div class="insights-hub">
              <button class="insight-tile" data-nav="sixdegrees"><div class="eyebrow">01 · GRAFO</div><strong>${API.state.lang==='en'?'Six degrees of cinema':'Seis grados de cine'}</strong><span>${API.state.lang==='en'?'Find the shortest chain between any two films':'Encuentra la cadena más corta entre dos películas'}</span></button>
              <button class="insight-tile" data-nav="atlas"><div class="eyebrow">02 · GEOGRAFÍA</div><strong>${API.state.lang==='en'?'Cinema Atlas & Passport':'Atlas y Pasaporte cinéfilo'}</strong><span>${API.state.lang==='en'?'Interactive world map of your library':'Mapa nocturno por país y países por visitar'}</span></button>
              <button class="insight-tile" data-nav="dna"><div class="eyebrow">03 · PERFIL</div><strong>${API.state.lang==='en'?'Your Cinephile DNA':'Tu ADN cinéfilo'}</strong><span>${API.state.lang==='en'?'Habits, classic ratio and blind spots':'Hábitos, décadas y directores pendientes'}</span></button>
              <button class="insight-tile" data-nav="historytimeline"><div class="eyebrow">04 · MUSEO</div><strong>${API.state.lang==='en'?'History of cinema':'Historia del cine'}</strong><span>${API.state.lang==='en'?'Horizontal timeline from 1895 to today':'Recorrido por corrientes de 1895 a hoy'}</span></button>
            </div>
          </section>
          ${d.colRows.map(([c, items]) => sectionHtml(c.Name, t.featuredColEye, items.map(posterCard).join(''), `<button class="btn ghost" data-open-item="${esc(c.Id)}" data-type="BoxSet">${esc(t.viewCol)}</button>`)).join('')}
          ${d.latestSeries.length ? sectionHtml(t.latestSeries, 'SERIES', d.latestSeries.map(posterCard).join('')) : ''}`;

        bindNav(view);
        view.querySelectorAll('[data-remove-watchlist]').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const wid = btn.dataset.removeWatchlist;
            API.toggleWatchlist(wid);
            d.watchlistItems = d.watchlistItems.filter(x => x.Id !== wid);
            API.saveHomeCache(d);
            paint();
            toast(API.state.lang === 'en' ? 'Removed from Watch later' : 'Quitado de Ver más tarde');
          });
        });
        view.querySelectorAll('[data-remove-resume]').forEach(btn => {
          btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const rid = btn.dataset.removeResume;
            try { await API.removeFromResume(rid); } catch {}
            d.resume = d.resume.filter(x => x.Id !== rid);
            API.saveHomeCache(d);
            paint();
            toast(API.state.lang === 'en' ? 'Removed from Continue Watching' : 'Quitado de Seguir viendo');
          });
        });
        const bindHero = () => {
          const cur = d.heroItems[heroIdx % d.heroItems.length];
          if (!cur) return;
          document.getElementById('hero-play')?.addEventListener('click', () => openPlayer(cur));
          document.getElementById('hero-detail')?.addEventListener('click', () => go('detail', { id: cur.Id }));
          document.getElementById('hero-random')?.addEventListener('click', openRandomPicker);
          view.querySelectorAll('[data-hdot]').forEach(dot => dot.onclick = () => {
            heroIdx = Number(dot.dataset.hdot);
            document.getElementById('hero-slot').innerHTML = heroHtml();
            bindHero();
          });
        };
        bindHero();

        const heroSlotEl = document.getElementById('hero-slot');
        if (heroSlotEl) {
          heroSlotEl.onmouseenter = () => { heroPaused = true; };
          heroSlotEl.onmouseleave = () => { heroPaused = false; };
        }
        if (d.heroItems.length > 1) {
          clearInterval(heroTimer);
          heroTimer = setInterval(() => {
            if (route.name !== 'home' || modalRoot.innerHTML || heroPaused) return;
            heroIdx = (heroIdx + 1) % d.heroItems.length;
            const slot = document.getElementById('hero-slot');
            if (slot) { slot.innerHTML = heroHtml(); bindHero(); }
          }, 15000);
        }
      };
      if (d) {
        paint();
        API.getHomeFeed().then(fresh => {
          d = fresh;
          API.saveHomeCache(fresh);
          if (route.name === 'home') { clearInterval(heroTimer); heroTimer = null; paint(); }
        }).catch(() => {});
      } else {
        d = await API.getHomeFeed();
        API.saveHomeCache(d);
        paint();
      }
    } catch (e) {
      view.innerHTML = `<div class="loader-wrap"><div>${esc(e.message)}</div><button class="btn primary" onclick="location.reload()">${esc(t.retry)}</button></div>`;
    }
  }

  async function renderCollections(view) {
    const t = T();
    const res = await API.getItems({ IncludeItemTypes: 'BoxSet', SortBy: 'SortName', SortOrder: 'Ascending', Limit: 250 });
    let all = res.Items || [];
    let q = '';
    const paint = () => {
      const list = q ? all.filter(c => c.Name.toLowerCase().includes(q.toLowerCase())) : all;
      view.innerHTML = `<div class="page-pad" style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
        <div><div class="eyebrow">${list.length} ${t.collections.toUpperCase()}</div><h1 style="margin:4px 0 0">${esc(t.collections)}</h1></div>
        <input id="col-filter" class="input" style="max-width:260px" value="${esc(q)}" placeholder="Filtrar colección…">
      </div>
      <div class="grid">${list.map(posterCard).join('')}</div>`;
      bindNav(view);
      const inp = document.getElementById('col-filter');
      inp.oninput = () => { q = inp.value; paint(); const n = document.getElementById('col-filter'); n.focus(); n.setSelectionRange(q.length, q.length); };
    };
    paint();
  }

  async function renderCollectionDetail(view, id) {
    const t = T();
    const [col, res] = await Promise.all([
      API.getItemDetail(id),
      API.getItems({ ParentId: id, Recursive: false, SortBy: 'ProductionYear,SortName', SortOrder: 'Ascending', Limit: 250 })
    ]);
    const items = res.Items || [];
    view.innerHTML = `<div class="page-pad">
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn" id="btn-back">← ${esc(t.back)}</button><button class="btn" id="btn-home">⌂ ${API.state.lang==='en'?'Home':'Inicio'}</button></div>
      <div style="margin-top:18px"><div class="eyebrow">${esc(t.collections.toUpperCase())} · ${items.length}</div><h1 style="margin:4px 0 8px">${esc(col.Name)}</h1>
      ${col.Overview ? `<p style="color:var(--text-sec);max-width:760px">${esc(col.Overview)}</p>` : ''}</div>
    </div><div class="grid">${items.map(posterCard).join('')}</div>`;
    document.getElementById('btn-back').onclick = () => goBack();
    document.getElementById('btn-home').onclick = goHome;
    bindNav(view);
  }

  function timelineHtml(list) {
    const groups = new Map();
    [...list].sort((a, b) => (b.ProductionYear || 0) - (a.ProductionYear || 0)).forEach(item => {
      const y = item.ProductionYear || (API.state.lang === 'en' ? 'N/D' : 'S/F');
      if (!groups.has(y)) groups.set(y, []);
      groups.get(y).push(item);
    });
    return `<div class="timeline">${[...groups.entries()].map(([year, arr]) => `
      <div class="tl-year-group">
        <div class="tl-year-col"><div class="tl-year-badge">${esc(year)}</div><div class="tl-year-count">${arr.length} ${arr.length === 1 ? 'título' : 'títulos'}</div></div>
        <div class="tl-grid">${arr.map(posterCard).join('')}</div>
      </div>`).join('')}</div>`;
  }

  async function renderCatalog(view) {
    const t = T();
    const [libs, genres] = await Promise.all([
      API.getLibraries().catch(() => []),
      API.getGenres(null, 'Movie,Series').catch(() => [])
    ]);
    let libId = lastCatalogState?.libId ?? null,
        genre = lastCatalogState?.genre ?? '',
        decade = lastCatalogState?.decade ?? '',
        dur = lastCatalogState?.dur ?? '',
        country = lastCatalogState?.country ?? '',
        origLang = lastCatalogState?.origLang ?? '',
        awardsOnly = lastCatalogState?.awardsOnly ?? false,
        fav = lastCatalogState?.fav ?? false,
        sort = lastCatalogState?.sort ?? 'DateCreated,SortName',
        order = lastCatalogState?.order ?? 'Descending',
        showF = lastCatalogState?.showF ?? false,
        viewMode = lastCatalogState?.viewMode ?? 'grid';
    const decades = [['', t.anyDecade], ['2020', '2020s'], ['2010', '2010s'], ['2000', '2000s'], ['1990', '90s'], ['1980', '80s'], ['1970', '70s'], ['1960', '60s'], ['1950', '50s'], ['1940', '40s'], ['1930', '30s']];
    const countries = ['', 'España', 'Francia', 'Italia', 'EE. UU.', 'Reino Unido', 'Japón', 'Alemania', 'Corea del Sur', 'URSS', 'Rusia', 'Suecia', 'Dinamarca', 'Irán', 'Polonia', 'Bélgica', 'México', 'Argentina', 'Hong Kong', 'China', 'Taiwán'];
    const langs = [['', t.anyLang], ['spa', 'Español'], ['eng', 'Inglés'], ['fra', 'Francés'], ['ita', 'Italiano'], ['jpn', 'Japonés'], ['deu', 'Alemán'], ['kor', 'Coreano'], ['rus', 'Ruso'], ['por', 'Portugués'], ['swe', 'Sueco']];
    const countryLangHint = {
      spa: ['España', 'México', 'Argentina'], eng: ['EE. UU.', 'Reino Unido', 'Canadá', 'Australia', 'Irlanda'],
      fra: ['Francia', 'Bélgica'], ita: ['Italia'], jpn: ['Japón'], deu: ['Alemania', 'RFA', 'RDA', 'Austria'],
      kor: ['Corea del Sur'], rus: ['URSS', 'Rusia'], por: ['Portugal', 'Brasil'], swe: ['Suecia']
    };

    const PAGE_SIZE = 60;
    let items = [], totalCount = 0, rawOffset = 0, hasMore = false, loadingMore = false, catGen = 0, catObs = null;

    const disconnectCatObs = () => { if (catObs) { catObs.disconnect(); catObs = null; } };
    const filterLocal = (arr) => {
      let out = arr;
      if (dur === '90') out = out.filter(m => m.RunTimeTicks && m.RunTimeTicks / 600000000 <= 90);
      if (dur === '90-120') out = out.filter(m => { const x = (m.RunTimeTicks || 0) / 600000000; return x > 90 && x <= 120; });
      if (dur === '120') out = out.filter(m => (m.RunTimeTicks || 0) / 600000000 > 120);
      if (country) out = out.filter(m => (m.ProductionLocations || []).some(l => API.countryEs(l) === country));
      if (origLang) {
        const hints = countryLangHint[origLang] || [];
        out = out.filter(m => {
          const streams = (m.MediaSources?.[0]?.MediaStreams || []).filter(s => s.Type === 'Audio');
          const hasStreamLang = streams.some(s => (s.Language || '').toLowerCase().startsWith(origLang.slice(0, 2)));
          if (streams.length) return hasStreamLang;
          return (m.ProductionLocations || []).some(l => hints.includes(API.countryEs(l)));
        });
      }
      if (awardsOnly) out = out.filter(m => API.hasAward(m));
      return out;
    };

    const fetchBatch = async (startIndex) => {
      const years = decade ? Array.from({ length: 10 }, (_, i) => Number(decade) + i).join(',') : undefined;
      const limit = (dur || country || origLang || awardsOnly) ? 260 : PAGE_SIZE;
      const res = await API.getItems({
        ParentId: libId || undefined, IncludeItemTypes: 'Movie,Series',
        SortBy: sort, SortOrder: order, Genres: genre || undefined, Years: years,
        IsFavorite: fav ? true : undefined, StartIndex: startIndex, Limit: limit
      });
      const raw = res.Items || [];
      totalCount = res.TotalRecordCount || 0;
      rawOffset = startIndex + raw.length;
      hasMore = raw.length > 0 && (totalCount > 0 ? rawOffset < totalCount : raw.length >= limit);
      return filterLocal(raw);
    };

    const updateCount = () => {
      const el = document.getElementById('cat-count');
      if (el) el.textContent = totalCount > 0 ? `${items.length} / ${totalCount} TÍTULOS` : `${items.length} TÍTULOS`;
    };

    const loadMore = async () => {
      if (!hasMore || loadingMore || route.name !== 'catalog') return;
      const gen = catGen;
      loadingMore = true;
      const sent = document.getElementById('cat-sentinel');
      if (sent) sent.innerHTML = loaderHtml(API.state.lang === 'en' ? 'Loading more…' : 'Cargando más…');
      try {
        const added = await fetchBatch(rawOffset);
        if (gen !== catGen || route.name !== 'catalog') return;
        items = items.concat(added);
        const body = document.getElementById('cat-body');
        if (body) {
          if (viewMode === 'timeline') {
            body.innerHTML = timelineHtml(items);
            bindNav(body);
          } else {
            const grid = document.getElementById('cat-grid');
            if (grid && added.length) {
              const frag = document.createDocumentFragment();
              const tmp = document.createElement('div');
              tmp.innerHTML = added.map(posterCard).join('');
              while (tmp.firstElementChild) frag.appendChild(tmp.firstElementChild);
              grid.appendChild(frag);
              bindNav(grid);
            }
          }
        }
        updateCount();
      } catch (_) {
        if (gen === catGen) hasMore = false;
      } finally {
        if (gen === catGen) {
          loadingMore = false;
          const s2 = document.getElementById('cat-sentinel');
          if (s2) {
            if (hasMore) {
              s2.innerHTML = `<button class="btn" id="cat-more">${API.state.lang === 'en' ? 'Load more' : 'Cargar más'}</button>`;
              document.getElementById('cat-more')?.addEventListener('click', loadMore);
            } else {
              s2.innerHTML = '';
              disconnectCatObs();
            }
          }
        }
      }
    };

    const load = async (reuseCache = false) => {
      disconnectCatObs();
      const gen = ++catGen;
      if (reuseCache && lastCatalogState?.items?.length) {
        items = lastCatalogState.items;
        rawOffset = lastCatalogState.rawOffset;
        totalCount = lastCatalogState.totalCount;
        hasMore = lastCatalogState.hasMore;
        loadingMore = false;
      } else {
        items = []; rawOffset = 0; totalCount = 0; hasMore = false; loadingMore = false;
        const initial = await fetchBatch(0);
        if (gen !== catGen || route.name !== 'catalog') return;
        items = initial;
        lastCatalogState = { libId, genre, decade, dur, country, origLang, awardsOnly, fav, sort, order, showF, viewMode, items, rawOffset, totalCount, hasMore };
      }

      view.innerHTML = `<div class="page-pad" style="padding-bottom:10px">
        <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:14px;flex-wrap:wrap">
          <div><div class="eyebrow" id="cat-count">${totalCount > 0 ? `${items.length} / ${totalCount} TÍTULOS` : `${items.length} TÍTULOS`}</div><h1 style="margin:4px 0 0">${esc(t.catalogAll)}</h1></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn ${viewMode==='timeline'?'primary':''}" id="cat-tl">${viewMode==='timeline' ? '⊞ ' + esc(t.gridView) : '◷ ' + esc(t.timelineView)}</button>
            <button class="btn" id="cat-rand">🎲 ${esc(t.random)}</button>
            <button class="btn ${showF ? 'primary' : ''}" id="cat-toggle-f">${esc(showF ? t.hideFilters : t.filters)}</button>
          </div>
        </div>
        <div class="chips" style="margin-top:14px">
          <button class="chip ${!libId ? 'active' : ''}" data-lib="">Todo</button>
          ${libs.map(l => `<button class="chip ${libId === l.Id ? 'active' : ''}" data-lib="${l.Id}">${esc(l.Name)}</button>`).join('')}
          <button class="chip ${fav ? 'active' : ''}" id="cat-fav">★ Favoritos</button>
          <button class="chip ${awardsOnly ? 'active' : ''}" id="cat-aw">🏆 ${esc(t.awardsOnly)}</button>
          <button class="chip ${sort==='DateCreated,SortName'?'active':''}" data-sort="DateCreated,SortName" data-ord="Descending">Recientes</button>
          <button class="chip ${sort==='CommunityRating,SortName'?'active':''}" data-sort="CommunityRating,SortName" data-ord="Descending">IMDb</button>
          <button class="chip ${sort==='ProductionYear,SortName'&&order==='Descending'?'active':''}" data-sort="ProductionYear,SortName" data-ord="Descending">Año ↓</button>
          <button class="chip ${sort==='SortName'?'active':''}" data-sort="SortName" data-ord="Ascending">A–Z</button>
        </div>
      </div>
      ${showF ? `<div class="filter-box">
        <div class="chips">${decades.map(([v, l]) => `<button class="chip ${decade===v?'active':''}" data-dec="${v}">${esc(l)}</button>`).join('')}</div>
        <div class="chips">
          <button class="chip ${!dur?'active':''}" data-dur="">Cualquier duración</button>
          <button class="chip ${dur==='90'?'active':''}" data-dur="90">Tengo 90 min</button>
          <button class="chip ${dur==='90-120'?'active':''}" data-dur="90-120">90–120 min</button>
          <button class="chip ${dur==='120'?'active':''}" data-dur="120">> 120 min</button>
        </div>
        <div class="chips">${countries.map(c => `<button class="chip ${country===c?'active':''}" data-cty="${esc(c)}">${esc(c || t.anyCountry)}</button>`).join('')}</div>
        <div class="chips">${langs.map(([code, lbl]) => `<button class="chip ${origLang===code?'active':''}" data-ol="${code}">${esc(lbl)}</button>`).join('')}</div>
        <div class="chips"><button class="chip ${!genre?'active':''}" data-gen="">${esc(t.anyGenre)}</button>${genres.map(g => `<button class="chip ${genre===g?'active':''}" data-gen="${esc(g)}">${esc(g)}</button>`).join('')}</div>
      </div>` : ''}
      <div id="cat-body">${viewMode === 'timeline' ? timelineHtml(items) : `<div class="grid" id="cat-grid">${items.map(posterCard).join('')}</div>`}</div>
      <div id="cat-sentinel" style="display:flex;justify-content:center;padding:24px 0"></div>`;

      bindNav(view);
      document.getElementById('cat-tl').onclick = () => {
        viewMode = viewMode === 'timeline' ? 'grid' : 'timeline';
        if (viewMode === 'timeline') { sort = 'ProductionYear,SortName'; order = 'Descending'; }
        const body = document.getElementById('cat-body');
        const btn = document.getElementById('cat-tl');
        if (body) { body.innerHTML = viewMode === 'timeline' ? timelineHtml(items) : `<div class="grid" id="cat-grid">${items.map(posterCard).join('')}</div>`; bindNav(body); }
        if (btn) { btn.classList.toggle('primary', viewMode === 'timeline'); btn.textContent = viewMode === 'timeline' ? '⊞ ' + t.gridView : '◷ ' + t.timelineView; }
      };
      document.getElementById('cat-rand').onclick = openRandomPicker;
      document.getElementById('cat-toggle-f').onclick = () => { showF = !showF; load(); };
      document.getElementById('cat-fav').onclick = () => { fav = !fav; load(); };
      document.getElementById('cat-aw').onclick = () => { awardsOnly = !awardsOnly; load(); };
      view.querySelectorAll('[data-lib]').forEach(b => b.onclick = () => { libId = b.dataset.lib || null; load(); });
      view.querySelectorAll('[data-sort]').forEach(b => b.onclick = () => { sort = b.dataset.sort; order = b.dataset.ord; load(); });
      view.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => { decade = b.dataset.dec; load(); });
      view.querySelectorAll('[data-dur]').forEach(b => b.onclick = () => { dur = b.dataset.dur; load(); });
      view.querySelectorAll('[data-cty]').forEach(b => b.onclick = () => { country = b.dataset.cty; load(); });
      view.querySelectorAll('[data-ol]').forEach(b => b.onclick = () => { origLang = b.dataset.ol; load(); });
      view.querySelectorAll('[data-gen]').forEach(b => b.onclick = () => { genre = b.dataset.gen; load(); });

      const sent = document.getElementById('cat-sentinel');
      if (sent && hasMore) {
        sent.innerHTML = `<button class="btn" id="cat-more">${API.state.lang === 'en' ? 'Load more' : 'Cargar más'}</button>`;
        document.getElementById('cat-more')?.addEventListener('click', loadMore);
        if ('IntersectionObserver' in window) {
          catObs = new IntersectionObserver((entries) => {
            if (entries.some(e => e.isIntersecting)) loadMore();
          }, { rootMargin: '500px 0px' });
          catObs.observe(sent);
        }
      }
    };
    load(true);
  }

  async function renderSearch(view) {
    const t = T();
    const hasEl = !!(API.state.elementumEnabled && API.state.elementumUrl);
    let source = hasEl && lastSearchState.source ? lastSearchState.source : (hasEl && (API.state.defaultSearchSource === 'elementum' || API.state.defaultSearchSource === 'both') ? API.state.defaultSearchSource : 'jellyfin');
    const directors = await API.getPersons(undefined, 'Director', 24).catch(() => []);
    view.innerHTML = `<div class="page-pad">
      <div class="eyebrow">PELÍCULAS · COLECCIONES · DIRECTORES</div>
      <h1 style="margin:4px 0 14px">${esc(t.navSearch)}</h1>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <input id="srch-inp" class="input" style="max-width:520px;flex:1" placeholder="${esc(t.searchPlaceholder)}" value="${esc(lastSearchState.query)}" autofocus>
        ${hasEl ? `<div class="chips" style="padding:0">
          <button class="chip ${source==='jellyfin'?'active':''}" id="srch-src-jf">Jellyfin</button>
          <button class="chip ${source==='elementum'?'active':''}" id="srch-src-el">Elementum</button>
          <button class="chip ${source==='both'?'active':''}" id="srch-src-both">${API.state.lang==='en'?'Both':'Ambos'}</button>
        </div>` : ''}
      </div>
    </div><div id="srch-res"></div>`;
    const resEl = document.getElementById('srch-res');
    const drawDirs = () => {
      if (source === 'elementum') {
        resEl.innerHTML = `<div class="loader-wrap" style="min-height:30vh">${API.state.lang==='en'?'Type at least 2 characters to search Elementum':'Escribe al menos 2 letras para buscar en Elementum'}</div>`;
        return;
      }
      resEl.innerHTML = directors.length ? sectionHtml('Directores en tu videoteca', 'AUTOR', directors.map(p => {
        const img = API.personImg(p.Id, p.ImageTags?.Primary);
        return `<div class="person-card" data-open-person="${esc(p.Id)}" data-person-name="${esc(p.Name)}">
          <div class="person-avatar">${img ? `<img loading="lazy" src="${esc(img)}">` : '●'}</div>
          <div class="person-name">${esc(p.Name)}</div><div class="person-role">Director</div>
        </div>`;
      }).join('')) : '';
      bindNav(resEl);
    };
    let timer;
    const runSearch = (q) => {
      clearTimeout(timer);
      if (q.length < 2) return drawDirs();
      resEl.innerHTML = loaderHtml(source === 'elementum' ? 'Buscando en Elementum…' : 'Buscando…');
      timer = setTimeout(async () => {
        const cardEl = (it, idx) => `<div class="poster-card" data-open-el-idx="${idx}">
          <div class="poster-frame">${it.posterUrl ? `<img loading="lazy" src="${esc(it.posterUrl)}">` : `<div class="poster-placeholder">${esc(it.title)}</div>`}</div>
          <div class="card-title">${esc(it.title)}</div>
          <div class="card-meta"><span>${it.year || ''}${it.rating ? ` · ★ ${it.rating.toFixed(1)}` : ''}</span></div>
        </div>`;
        const blocks = [];
        let elPool = [];
        if (source === 'elementum' || source === 'both') {
          const [movies, shows] = await Promise.all([
            API.elSearch(q, 'movie', API.state.lang).catch(() => []),
            API.elSearch(q, 'show', API.state.lang).catch(() => [])
          ]);
          const mCards = movies.map(m => { const idx = elPool.push(m) - 1; return cardEl(m, idx); });
          const sCards = shows.map(m => { const idx = elPool.push(m) - 1; return cardEl(m, idx); });
          if (movies.length) blocks.push(sectionHtml('Elementum · Películas', `${movies.length}`, mCards.join('')));
          if (shows.length) blocks.push(sectionHtml('Elementum · Series', `${shows.length}`, sCards.join('')));
        }
        if (source !== 'elementum') {
          const { movies, series, cols, people } = await API.searchAll(q);
          if (people.length) blocks.push(sectionHtml(API.state.lang==='en'?'Directors & cast (open filmography)':'Directores e intérpretes (ver filmografía)', `${people.length} ${API.state.lang==='en'?'PROFILES':'PERFILES'}`, people.map(p => `<div class="person-card" data-open-person="${esc(p.Id)}" data-person-name="${esc(p.Name)}"><div class="person-avatar">${API.personImg(p.Id, p.ImageTags?.Primary) ? `<img src="${esc(API.personImg(p.Id, p.ImageTags?.Primary))}">` : '●'}</div><div class="person-name">${esc(p.Name)}</div><div class="person-role">${API.state.lang==='en'?'View profile ›':'Ver ficha ›'}</div></div>`).join('')));
          if (movies.length) blocks.push(sectionHtml(API.state.lang==='en'?'Movies':'Películas', `${movies.length} ${API.state.lang==='en'?'RESULTS':'RESULTADOS'}`, movies.map(posterCard).join('')));
          if (series.length) blocks.push(sectionHtml('Series', `${series.length} ${API.state.lang==='en'?'RESULTS':'RESULTADOS'}`, series.map(posterCard).join('')));
          if (cols.length) blocks.push(sectionHtml(t.collections, `${cols.length}`, cols.map(posterCard).join('')));
        }
        const html = blocks.join('') || `<div class="loader-wrap">Sin resultados para «${esc(q)}»</div>`;
        lastSearchState = { query: q, source, key: `${source}|${q}`, html, elPool };
        resEl.innerHTML = html;
        resEl.querySelectorAll('[data-open-el-idx]').forEach(el => {
          el.onclick = () => {
            pendingElItem = elPool[Number(el.dataset.openElIdx)] || null;
            go('elementum');
          };
        });
        bindNav(resEl);
      }, 300);
    };
    const inp = document.getElementById('srch-inp');
    if (lastSearchState.query.trim().length >= 2 && lastSearchState.key === `${source}|${lastSearchState.query.trim()}` && lastSearchState.html) {
      resEl.innerHTML = lastSearchState.html;
      resEl.querySelectorAll('[data-open-el-idx]').forEach(el => {
        el.onclick = () => {
          pendingElItem = lastSearchState.elPool[Number(el.dataset.openElIdx)] || null;
          go('elementum');
        };
      });
      bindNav(resEl);
    } else {
      drawDirs();
    }
    inp.oninput = (e) => {
      const val = e.target.value.trim();
      lastSearchState.query = e.target.value;
      if (val.length < 2) lastSearchState.key = '';
      runSearch(val);
    };
    const setSrc = (next) => {
      source = next;
      document.getElementById('srch-src-jf')?.classList.toggle('active', next === 'jellyfin');
      document.getElementById('srch-src-el')?.classList.toggle('active', next === 'elementum');
      document.getElementById('srch-src-both')?.classList.toggle('active', next === 'both');
      runSearch(inp.value.trim());
    };
    document.getElementById('srch-src-jf')?.addEventListener('click', () => setSrc('jellyfin'));
    document.getElementById('srch-src-el')?.addEventListener('click', () => setSrc('elementum'));
    document.getElementById('srch-src-both')?.addEventListener('click', () => setSrc('both'));
  }

  async function renderDetail(view, id) {
    const t = T();
    const item = await API.getItemDetail(id);
    const directors = (item.People || []).filter(p => p.Type === 'Director');
    const cast = (item.People || []).filter(p => p.Type === 'Actor');
    const isSeries = item.Type === 'Series';
    const isEpisode = item.Type === 'Episode';
    // Fast single-batch load for Series: seasons + ALL episodes in parallel (instant 0ms tab switching!)
    const [similar, moreByDir, rawSeasons, rawAllEpisodes, specialFeatures] = await Promise.all([
      API.getSimilar(id).catch(() => []),
      directors[0]?.Id ? API.getItems({ IncludeItemTypes: 'Movie,Series', PersonIds: directors[0].Id, SortBy: 'ProductionYear,SortName', SortOrder: 'Descending', Limit: 24 }).then(r => (r.Items || []).filter(m => m.Id !== item.Id)).catch(() => []) : Promise.resolve([]),
      isSeries ? API.getSeasons(id).catch(() => []) : Promise.resolve([]),
      isSeries ? API.getEpisodes(id, null).catch(() => []) : Promise.resolve([]),
      API.getSpecialFeatures(id).catch(() => [])
    ]);
    const directorIds = new Set(directors.map(d => d.Id).filter(Boolean));
    const moreByDirIds = new Set(moreByDir.map(m => m.Id));
    const filteredSimilar = similar.filter(m =>
      !moreByDirIds.has(m.Id) &&
      !(m.People || []).some(p => p.Type === 'Director' && directorIds.has(p.Id))
    );
    const allEpisodes = rawAllEpisodes.sort((a, b) => (a.ParentIndexNumber || 0) - (b.ParentIndexNumber || 0) || (a.IndexNumber || 0) - (b.IndexNumber || 0));
    const effectiveSeasons = rawSeasons.length
      ? rawSeasons.map(s => ({ key: s.Id, name: s.Name || `T${s.IndexNumber || 1}`, num: s.IndexNumber || 1 }))
      : [...new Set(allEpisodes.map(e => e.ParentIndexNumber || 1))].sort((a, b) => a - b).map(n => ({ key: `S${n}`, name: n === 0 ? 'Especiales' : `Temporada ${n}`, num: n }));
    const keyForEp = (ep) => {
      if (ep.SeasonId && rawSeasons.some(s => s.Id === ep.SeasonId)) return ep.SeasonId;
      const byNum = rawSeasons.find(s => (s.IndexNumber || 1) === (ep.ParentIndexNumber || 1));
      return byNum ? byNum.Id : `S${ep.ParentIndexNumber || 1}`;
    };
    const epMap = new Map();
    effectiveSeasons.forEach(s => epMap.set(s.key, []));
    allEpisodes.forEach(ep => {
      const k = keyForEp(ep);
      if (!epMap.has(k)) epMap.set(k, []);
      epMap.get(k).push(ep);
    });
    const nextUnwatchedEp = allEpisodes.find(e => !e.UserData?.Played) || allEpisodes[0] || null;
    let activeSeasonKey = nextUnwatchedEp ? keyForEp(nextUnwatchedEp) : (effectiveSeasons[0]?.key || null);
    let selectedSrc = item.MediaSources?.[0]?.Id || null;
    const bg = API.backdropImg(item, 1920);
    const poster = API.primaryImg(item, 520);
    const mins = Math.floor((item.RunTimeTicks || 0) / 600000000);
    const imdbId = item.ProviderIds?.Imdb || item.ProviderIds?.imdb;
    const rt = item.CriticRating ? Math.round(item.CriticRating) : null;
    const trailerUrl = item.RemoteTrailers?.find(x => x.Url)?.Url || `https://www.youtube.com/results?search_query=${encodeURIComponent(`${item.Name} ${item.ProductionYear || ''} trailer`)}`;
    const inWl = API.inWatchlist(item.Id);

    const drawSeriesSection = () => {
      if (!isSeries || !effectiveSeasons.length) return '';
      const totalWatched = allEpisodes.filter(e => e.UserData?.Played).length;
      const list = activeSeasonKey === 'ALL' ? allEpisodes : (epMap.get(activeSeasonKey) || []);
      const epCards = list.map(ep => {
        const img = API.thumbImg(ep, 480);
        const code = `T${ep.ParentIndexNumber || 1}·E${ep.IndexNumber || 1}`;
        const played = !!ep.UserData?.Played;
        const pct = ep.UserData?.PlayedPercentage || ((ep.RunTimeTicks && ep.UserData?.PlaybackPositionTicks) ? (ep.UserData.PlaybackPositionTicks / ep.RunTimeTicks) * 100 : 0);
        return `<div class="ep-card" data-play-ep="${esc(ep.Id)}">
          <div class="ep-thumb">
            ${img ? `<img loading="lazy" src="${esc(img)}" alt="${esc(ep.Name)}">` : ''}
            <span class="ep-badge ${played ? 'played' : ''}">${played ? '✓ VISTO' : esc(code)}</span>
            ${pct > 2 && !played ? `<div class="progress-bar"><div class="progress-fill" style="width:${Math.min(100, pct)}%"></div></div>` : ''}
          </div>
          <div class="ep-body">
            <div class="ep-meta">${esc([code, API.fmtRuntime(ep.RunTimeTicks)].filter(Boolean).join(' · '))}</div>
            <div class="ep-title">${esc(ep.Name || code)}</div>
            ${ep.Overview ? `<div class="ep-overview">${esc(ep.Overview)}</div>` : ''}
          </div>
        </div>`;
      }).join('');
      return `<section class="section">
        <div class="section-head"><div><div class="eyebrow">${effectiveSeasons.length} ${API.state.lang==='en'?'SEASONS':'TEMPORADAS'} · ${allEpisodes.length} EP. · ${totalWatched} ${API.state.lang==='en'?'WATCHED':'VISTOS'}</div><h2>${API.state.lang==='en'?'Seasons & episodes':'Temporadas y episodios'}</h2></div>
        ${activeSeasonKey !== 'ALL' && list.length ? `<button class="btn ghost" id="dt-mark-season">${list.every(e => e.UserData?.Played) ? '↺ ' + esc(t.markSeasonUnwatched) : '✓ ' + esc(t.markSeasonWatched)}</button>` : ''}</div>
        <div class="page-pad" style="padding-top:0;padding-bottom:10px"><div class="chips wrap">
          ${effectiveSeasons.map(s => {
            const sEps = epMap.get(s.key) || [];
            const sw = sEps.filter(e => e.UserData?.Played).length;
            return `<button class="chip ${activeSeasonKey===s.key?'active':''}" data-season="${esc(s.key)}">${esc(s.name)} (${sw}/${sEps.length})</button>`;
          }).join('')}
          ${effectiveSeasons.length > 1 ? `<button class="chip ${activeSeasonKey==='ALL'?'active':''}" data-season="ALL">${API.state.lang==='en'?`All (${allEpisodes.length})`:`Todas (${allEpisodes.length})`}</button>` : ''}
        </div></div>
        <div class="episode-list">${epCards}</div>
      </section>`;
    };

    const nextEpLabel = isSeries && nextUnwatchedEp ? ` (T${nextUnwatchedEp.ParentIndexNumber || 1}·E${nextUnwatchedEp.IndexNumber || 1})` : '';
    const doubleFeature = (!isSeries && !isEpisode)
      ? (similar.find(x => x.Type === 'Movie' && !x.UserData?.Played) || moreByDir.find(x => x.Type === 'Movie' && !x.UserData?.Played) || similar.find(x => x.Type === 'Movie') || null)
      : null;
    const dfTotalMins = doubleFeature ? (mins + Math.floor((doubleFeature.RunTimeTicks || 0) / 600000000)) : 0;
    const wlLabel = () => API.inWatchlist(item.Id) ? '★ ' + t.inWatchlist : '+ ' + (t.watchLater || t.watchlist);

    view.innerHTML = `<div class="detail-backdrop">
      ${bg ? `<img class="bg" src="${esc(bg)}">` : ''}<div class="scrim"></div>
      <div class="detail-inner">
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
          <button class="btn" id="dt-back">← ${esc(t.back)}</button>
          <button class="btn" id="dt-home">⌂ ${API.state.lang==='en'?'Home':'Inicio'}</button>
          ${isEpisode && item.SeriesId ? `<button class="btn primary" id="dt-go-series">📺 ${esc(API.state.lang==='en' ? `Full series: ${item.SeriesName || ''}` : `Ver serie completa: ${item.SeriesName || ''}`)}</button>` : ''}
        </div>
        <div class="detail-layout">
          <div class="detail-poster">${poster ? `<img src="${esc(poster)}">` : ''}</div>
          <div class="detail-meta-col">
            ${isEpisode && item.SeriesId ? `<div class="chips wrap"><button class="chip active" id="dt-series-chip">↗ ${esc(item.SeriesName || 'Serie')}${item.ParentIndexNumber ? ` · T${item.ParentIndexNumber}` : ''}${item.IndexNumber ? `·E${item.IndexNumber}` : ''}</button></div>` : ''}
            <div style="display:flex;gap:8px;flex-wrap:wrap">${(item.Genres||[]).slice(0,4).map(g => `<span class="genre-badge">${esc(g)}</span>`).join('')}</div>
            <h1 class="detail-title">${esc(item.Name)}</h1>
            ${item.OriginalTitle && item.OriginalTitle !== item.Name ? `<div class="detail-orig">${esc(item.OriginalTitle)}</div>` : ''}
            <div class="hero-meta">
              <span>${esc([item.ProductionYear, API.countryEs(item.ProductionLocations?.[0]), API.fmtRuntime(item.RunTimeTicks), item.OfficialRating].filter(Boolean).join(' · '))}</span>
              ${mins > 0 ? `<span class="rating-pill">${esc(t.endsAt)} ${API.fmtEndsAt(mins)}</span>` : ''}
              ${item.CommunityRating ? `<span class="rating-pill"><span class="tag">IMDb</span><span class="rating-star">★</span>${item.CommunityRating.toFixed(1)}</span>` : ''}
              ${rt ? `<span class="rating-pill rt"><span class="tag">RT</span>${rt}%</span>` : ''}
              ${imdbId ? `<a class="rating-pill fa" target="_blank" rel="noopener" href="https://www.filmaffinity.com/es/search.php?stext=${encodeURIComponent(item.Name)}"><span class="tag">FA</span>↗</a>` : ''}
            </div>
            ${(() => {
              const aw = extractAwards(item);
              return aw.length ? `<div class="chips wrap" style="gap:6px">${aw.map(a => `<span class="rating-pill fa" style="background:var(--accent-soft);color:var(--accent-focus)">★ ${esc(a)}</span>`).join('')}</div>` : '';
            })()}
            ${directors.length ? `<div class="chips wrap" style="align-items:center"><span style="color:var(--text-muted);font-size:13px">${esc(t.directedBy)}</span>${directors.map(d => `<button class="chip" data-open-person="${esc(d.Id)}" data-person-name="${esc(d.Name)}">${esc(d.Name)}</button>`).join('')}</div>` : ''}
            <p class="detail-overview">${esc(item.Overview || '')}</p>
            ${(item.MediaSources?.length || 0) > 1 ? `<div><div class="eyebrow" style="margin-bottom:6px">${esc(t.version)}</div><div class="chips wrap">${item.MediaSources.map((s,i) => `<button class="chip ${i===0?'active':''}" data-src="${esc(s.Id)}">${esc(mediaSourceLabel(s))}</button>`).join('')}</div></div>` : ''}
            <div class="hero-actions" style="margin-top:4px">
              <button class="btn primary" id="dt-play-es">▶ ${esc(t.playEs + nextEpLabel)}</button>
              <button class="btn" id="dt-play-sub">${esc(t.playSub)}</button>
              ${(item.UserData?.PlaybackPositionTicks || 0) > 600000000 ? `<button class="btn" id="dt-play-start">↺ ${esc(t.fromStart)}</button>` : ''}
              ${!isSeries ? `<a class="btn" id="dt-dl" href="${esc(API.downloadUrl(item.Id, selectedSrc))}" download="${esc(`${item.Name}${item.ProductionYear ? ' ('+item.ProductionYear+')' : ''}.${item.MediaSources?.[0]?.Container || 'mkv'}`)}">↓ ${esc(t.download)}</a>` : ''}
              <button class="btn" id="dt-sync">${syncGroup ? `👥 ${esc(syncGroup.name)}` : (API.state.lang==='en'?'👥 Watch together':'👥 Ver en grupo')}</button>
              <a class="btn" target="_blank" rel="noopener" href="${esc(trailerUrl)}">▷ ${esc(t.trailer)}</a>
              <button class="btn" id="dt-wl">${esc(wlLabel())}</button>
              <button class="btn" id="dt-fav">${item.UserData?.IsFavorite ? '♥ ' + esc(t.inFavorites) : '♡ ' + esc(t.favorite)}</button>
              <button class="btn" id="dt-played">${item.UserData?.Played ? '✓ ' + esc(t.watched) : esc(t.markWatched)}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
    ${isSeries && nextUnwatchedEp ? `<div class="double-feature-card">
      <div class="df-poster" style="width:128px;min-width:128px;aspect-ratio:16/9" id="dt-next-ep-thumb">${API.thumbImg(nextUnwatchedEp, 400) ? `<img src="${esc(API.thumbImg(nextUnwatchedEp, 400))}">` : ''}</div>
      <div class="df-body">
        <div class="eyebrow">${esc(t.nextEpisode.toUpperCase())}</div>
        <div class="df-title">T${nextUnwatchedEp.ParentIndexNumber || 1}·E${nextUnwatchedEp.IndexNumber || 1} — ${esc(nextUnwatchedEp.Name)}</div>
        <div class="df-meta">${esc([API.fmtRuntime(nextUnwatchedEp.RunTimeTicks), nextUnwatchedEp.UserData?.PlaybackPositionTicks > 600000000 ? API.fmtRemaining(nextUnwatchedEp) : ''].filter(Boolean).join(' · '))}</div>
      </div>
      <button class="btn primary" id="dt-next-ep-play">▶ ${esc(nextUnwatchedEp.UserData?.PlaybackPositionTicks > 600000000 ? t.cont : t.play)}</button>
    </div>` : ''}
    ${doubleFeature ? `<div class="double-feature-card">
      <div class="df-poster" data-open-item="${esc(doubleFeature.Id)}" data-type="Movie">${API.primaryImg(doubleFeature, 220) ? `<img src="${esc(API.primaryImg(doubleFeature, 220))}">` : ''}</div>
      <div class="df-body">
        <div class="eyebrow">${esc(t.doubleFeature.toUpperCase())}</div>
        <div class="df-title">${esc(item.Name)} + ${esc(doubleFeature.Name)}</div>
        <div class="df-meta">${esc([doubleFeature.ProductionYear, API.countryEs(doubleFeature.ProductionLocations?.[0]), dfTotalMins > 0 ? `${Math.floor(dfTotalMins/60)}h ${dfTotalMins%60}m en total · ${t.endsTogether} ${API.fmtEndsAt(dfTotalMins)}` : ''].filter(Boolean).join(' · '))}</div>
      </div>
      <button class="btn" data-open-item="${esc(doubleFeature.Id)}" data-type="Movie">${esc(t.details)}</button>
    </div>` : ''}
    <div id="dt-seasons-slot">${drawSeriesSection()}</div>
    ${specialFeatures.length ? sectionHtml(API.state.lang==='en'?'Extras & special features':'Extras y contenido adicional', `${specialFeatures.length} ${API.state.lang==='en'?'EXTRAS':'EXTRAS'}`, specialFeatures.map(sf => `<div class="land-card" data-play-extra="${esc(sf.Id)}" style="cursor:pointer"><div class="land-thumb">${API.thumbImg(sf, 480) || API.primaryImg(sf, 480) ? `<img loading="lazy" src="${esc(API.thumbImg(sf, 480) || API.primaryImg(sf, 480))}">` : ''}</div><div class="card-title">${esc(sf.Name)}</div><div class="card-sub">${esc(API.fmtRuntime(sf.RunTimeTicks) || sf.ExtraType || 'Extra')}</div></div>`).join('')) : ''}
    ${cast.length ? sectionHtml(t.cast, `${cast.length} ${API.state.lang==='en'?'ACTORS':'INTÉRPRETES'}`, cast.map(p => `<div class="person-card" data-open-person="${esc(p.Id)}" data-person-name="${esc(p.Name)}"><div class="person-avatar">${API.personImg(p.Id, p.PrimaryImageTag) ? `<img loading="lazy" src="${esc(API.personImg(p.Id, p.PrimaryImageTag))}">` : '●'}</div><div class="person-name">${esc(p.Name)}</div><div class="person-role">${esc(p.Role || '')}</div></div>`).join('')) : ''}
    ${filteredSimilar.length ? sectionHtml(t.similar, t.similarEye, filteredSimilar.map(posterCard).join('')) : ''}
    ${moreByDir.length && directors[0] ? sectionHtml(`${t.moreBy} ${directors[0].Name}`, t.moreByEye, moreByDir.map(posterCard).join(''), `<button class="btn ghost" data-open-person="${esc(directors[0].Id)}" data-person-name="${esc(directors[0].Name)}">${esc(t.viewFilmography)}</button>`) : ''}`;

    bindNav(view);
    applyDynamicAccent(view.querySelector('.detail-backdrop'), poster || bg);
    view.querySelectorAll('[data-play-extra]').forEach(card => card.onclick = () => {
      const ex = specialFeatures.find(x => x.Id === card.dataset.playExtra);
      if (ex) openPlayer(ex, null, false);
    });
    const bindSeasonTabs = () => {
      const slot = document.getElementById('dt-seasons-slot');
      if (!slot) return;
      slot.querySelectorAll('[data-season]').forEach(b => b.onclick = () => {
        activeSeasonKey = b.dataset.season;
        slot.innerHTML = drawSeriesSection();
        bindSeasonTabs();
      });
      slot.querySelectorAll('[data-play-ep]').forEach(card => card.onclick = () => {
        const ep = allEpisodes.find(e => e.Id === card.dataset.playEp);
        if (ep) openPlayer(ep, null, false);
      });
      slot.querySelector('#dt-mark-season')?.addEventListener('click', async () => {
        const list = epMap.get(activeSeasonKey) || [];
        if (!list.length) return;
        const allWatched = list.every(e => e.UserData?.Played);
        await Promise.all(list.map(e => API.togglePlayed(e.Id, allWatched).then(r => {
          e.UserData = Object.assign(e.UserData || {}, { Played: r.Played });
        }).catch(() => {})));
        slot.innerHTML = drawSeriesSection();
        bindSeasonTabs();
        toast(allWatched ? t.markSeasonUnwatched : t.markSeasonWatched);
      });
    };
    bindSeasonTabs();
    document.getElementById('dt-next-ep-play')?.addEventListener('click', () => nextUnwatchedEp && openPlayer(nextUnwatchedEp, null, false));
    document.getElementById('dt-next-ep-thumb')?.addEventListener('click', () => nextUnwatchedEp && openPlayer(nextUnwatchedEp, null, false));
    document.getElementById('dt-back').onclick = goBack;
    document.getElementById('dt-home')?.addEventListener('click', goHome);
    document.getElementById('dt-sync')?.addEventListener('click', openSyncPlayModal);
    // Smart initial focus: Movie -> Play Spanish; non-Spanish Series -> Play with Subtitles
    const isSpanishCountry = (item.ProductionLocations || []).some(l => /spain|españa|mexico|méxico|argentina/i.test(l));
    const focusTarget = (isSeries && !isSpanishCountry) ? document.getElementById('dt-play-sub') : document.getElementById('dt-play-es');
    setTimeout(() => focusTarget?.focus?.(), 60);
    document.getElementById('dt-go-series')?.addEventListener('click', () => go('detail', { id: item.SeriesId }));
    document.getElementById('dt-series-chip')?.addEventListener('click', () => go('detail', { id: item.SeriesId }));
    view.querySelectorAll('[data-src]').forEach(b => b.onclick = () => {
      selectedSrc = b.dataset.src;
      const dl = document.getElementById('dt-dl');
      if (dl) dl.href = API.downloadUrl(item.Id, selectedSrc);
      view.querySelectorAll('[data-src]').forEach(x => x.classList.toggle('active', x === b));
    });
    const targetItem = () => isSeries ? (nextUnwatchedEp || item) : item;
    document.getElementById('dt-play-es').onclick = () => openPlayer(targetItem(), selectedSrc, false);
    document.getElementById('dt-play-sub').onclick = () => openPlayer(targetItem(), selectedSrc, true);
    document.getElementById('dt-play-start')?.addEventListener('click', () => openPlayer(targetItem(), selectedSrc, false, true));
    document.getElementById('dt-wl').onclick = (e) => {
      API.toggleWatchlist(item.Id);
      e.target.textContent = wlLabel();
    };
    document.getElementById('dt-fav').onclick = async (e) => {
      const cur = !!item.UserData?.IsFavorite;
      const r = await API.toggleFav(item.Id, cur);
      item.UserData = Object.assign(item.UserData || {}, { IsFavorite: r.IsFavorite });
      e.target.textContent = r.IsFavorite ? '♥ ' + t.inFavorites : '♡ ' + t.favorite;
    };
    document.getElementById('dt-played').onclick = async (e) => {
      const cur = !!item.UserData?.Played;
      const r = await API.togglePlayed(item.Id, cur);
      item.UserData = Object.assign(item.UserData || {}, { Played: r.Played });
      e.target.textContent = r.Played ? '✓ ' + t.watched : t.markWatched;
    };
  }

  async function renderPerson(view, id, name) {
    const t = T();
    const [res, bio] = await Promise.all([
      API.getItems({ IncludeItemTypes: 'Movie,Series', PersonIds: id, SortBy: 'ProductionYear,SortName', SortOrder: 'Descending', Limit: 180 }),
      API.getPersonDetail(id)
    ]);
    const all = res.Items || [];
    const byRole = (role) => all.filter(m => (m.People || []).some(p => p.Id === id && p.Type === role));
    const dirs = byRole('Director'), writers = byRole('Writer'), actors = byRole('Actor');
    const photo = API.personImg(id, bio?.ImageTags?.Primary);
    const fmtDate = (iso) => {
      if (!iso) return '';
      const d = new Date(iso);
      return isNaN(d.getTime()) ? iso.slice(0, 10) : d.toLocaleDateString(API.state.lang === 'en' ? 'en-US' : 'es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
    };
    const birthDate = bio?.PremiereDate ? new Date(bio.PremiereDate) : null;
    const deathDate = bio?.EndDate ? new Date(bio.EndDate) : null;
    let ageStr = '';
    if (birthDate && !isNaN(birthDate.getTime())) {
      const ref = (deathDate && !isNaN(deathDate.getTime())) ? deathDate : new Date();
      let age = ref.getFullYear() - birthDate.getFullYear();
      const m = ref.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && ref.getDate() < birthDate.getDate())) age--;
      if (age > 0 && age < 130) ageStr = deathDate ? `${birthDate.getFullYear()}–${deathDate.getFullYear()} (${age} ${API.state.lang==='en'?'yrs':'años'})` : `${age} ${API.state.lang==='en'?'years old':'años'}`;
    }
    const birthplace = (bio?.ProductionLocations || []).map(API.countryEs).filter(Boolean).join(', ');
    const bioMeta = [birthDate && !isNaN(birthDate.getTime()) ? fmtDate(bio.PremiereDate) : '', ageStr, birthplace].filter(Boolean).join(' · ');
    const bioText = (bio?.Overview || '').trim();
    let relatedDirs = [];
    if (dirs.length) {
      try {
        const gCount = {}, cCount = {};
        dirs.forEach(m => {
          (m.Genres || []).forEach(g => gCount[g] = (gCount[g] || 0) + 1);
          (m.ProductionLocations || []).map(API.countryEs).filter(Boolean).forEach(c => cCount[c] = (cCount[c] || 0) + 1);
        });
        const topGenres = Object.entries(gCount).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => e[0]);
        const topCountries = new Set(Object.entries(cCount).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => e[0]));
        const yrs = dirs.map(m => m.ProductionYear).filter(Boolean);
        const avgYr = yrs.length ? yrs.reduce((a, b) => a + b, 0) / yrs.length : null;
        const candRes = await API.getItems({
          IncludeItemTypes: 'Movie',
          Genres: topGenres.join('|') || undefined,
          SortBy: 'CommunityRating,SortName',
          SortOrder: 'Descending',
          Limit: 100
        });
        const map = new Map();
        (candRes.Items || []).forEach(m => {
          const sharedCountry = (m.ProductionLocations || []).map(API.countryEs).find(c => topCountries.has(c));
          const sharedGenre = (m.Genres || []).find(g => topGenres.includes(g));
          const sameEra = avgYr && m.ProductionYear && Math.abs(m.ProductionYear - avgYr) <= 18;
          (m.People || []).filter(p => p.Type === 'Director' && p.Id && p.Id !== id).forEach(d => {
            if (!map.has(d.Id)) map.set(d.Id, { Id: d.Id, Name: d.Name, Tag: d.PrimaryImageTag, Score: 0, Reasons: new Set() });
            const e = map.get(d.Id);
            if (!e.Tag && d.PrimaryImageTag) e.Tag = d.PrimaryImageTag;
            e.Score += 1 + (sharedCountry ? 3 : 0) + (sameEra ? 1 : 0);
            if (sharedCountry) e.Reasons.add(sharedCountry);
            if (sharedGenre && e.Reasons.size < 2) e.Reasons.add(sharedGenre);
          });
        });
        relatedDirs = [...map.values()].sort((a, b) => b.Score - a.Score).slice(0, 12);
      } catch {}
    }
    let rf = 'ALL', pMode = 'grid';
    const paint = () => {
      const list = rf === 'DIR' ? dirs : rf === 'WRI' ? writers : rf === 'ACT' ? actors : all;
      const relHtml = (relatedDirs.length && rf !== 'ACT') ? sectionHtml(
        API.state.lang === 'en' ? 'Related directors' : 'Directores relacionados',
        API.state.lang === 'en' ? 'SIMILAR CINEMA' : 'AFINIDAD DE GÉNERO, PAÍS Y ÉPOCA',
        relatedDirs.map(d => `<div class="person-card" data-open-person="${esc(d.Id)}" data-person-name="${esc(d.Name)}"><div class="person-avatar">${API.personImg(d.Id, d.Tag) ? `<img loading="lazy" src="${esc(API.personImg(d.Id, d.Tag))}">` : '●'}</div><div class="person-name">${esc(d.Name)}</div><div class="person-role">${esc([...d.Reasons].slice(0, 2).join(' · ') || 'Director')}</div></div>`).join('')
      ) : '';
      view.innerHTML = `<div class="page-pad"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn" id="p-back">← ${esc(t.back)}</button><button class="btn" id="p-home">⌂ ${API.state.lang==='en'?'Home':'Inicio'}</button></div><button class="btn ${pMode==='timeline'?'primary':''}" id="p-tl">${pMode==='timeline' ? '⊞ ' + esc(t.gridView) : '◷ ' + esc(t.timelineView)}</button></div>
        <div class="person-bio-header">
          <div class="person-bio-photo">${photo ? `<img src="${esc(photo)}" alt="${esc(name || '')}">` : '●'}</div>
          <div style="flex:1;min-width:0">
            <div class="eyebrow">${list.length} TÍTULOS</div>
            <h1 style="margin:4px 0 2px">${esc(bio?.Name || name || 'Filmografía')}</h1>
            ${bioMeta ? `<div class="person-bio-meta">${esc(bioMeta)}</div>` : ''}
            ${bioText ? `<div class="person-bio-text">${esc(bioText)}</div>` : ''}
          </div>
        </div>
        <div class="chips" style="margin-top:16px">
          <button class="chip ${rf==='ALL'?'active':''}" data-rf="ALL">Todo (${all.length})</button>
          ${dirs.length ? `<button class="chip ${rf==='DIR'?'active':''}" data-rf="DIR">Como director (${dirs.length})</button>` : ''}
          ${writers.length ? `<button class="chip ${rf==='WRI'?'active':''}" data-rf="WRI">Como guionista (${writers.length})</button>` : ''}
          ${actors.length ? `<button class="chip ${rf==='ACT'?'active':''}" data-rf="ACT">Como intérprete (${actors.length})</button>` : ''}
        </div>
      </div>${relHtml}${pMode==='timeline' ? timelineHtml(list) : `<div class="grid">${list.map(posterCard).join('')}</div>`}`;
      bindNav(view);
      document.getElementById('p-back').onclick = goBack;
      document.getElementById('p-home')?.addEventListener('click', goHome);
      document.getElementById('p-tl').onclick = () => { pMode = pMode === 'timeline' ? 'grid' : 'timeline'; paint(); };
      view.querySelectorAll('[data-rf]').forEach(b => b.onclick = () => { rf = b.dataset.rf; paint(); });
    };
    paint();
  }

  async function renderFavorites(view) {
    const en = API.state.lang === 'en';
    const res = await API.getItems({ IncludeItemTypes: 'Movie,Series', Filters: 'IsFavorite', SortBy: 'DateCreated,SortName', SortOrder: 'Descending', Limit: 200 });
    const items = res.Items || [];
    view.innerHTML = `<div class="page-pad" style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
      <div><div class="eyebrow">${items.length} ${en ? 'TITLES' : 'TÍTULOS'}</div><h1 style="margin:4px 0 0">${en ? 'Favorites' : 'Favoritos'}</h1></div>
    </div>${items.length ? `<div class="grid">${items.map(posterCard).join('')}</div>` : `<div class="page-pad" style="color:var(--text-sec)">${en ? 'You have no favorite titles yet.' : 'Aún no tienes títulos marcados como favoritos.'}</div>`}`;
    bindNav(view);
  }

  async function renderHistory(view) {
    const t = T();
    const res = await API.getItems({ IncludeItemTypes: 'Movie,Episode', Filters: 'IsPlayed', SortBy: 'DatePlayed', SortOrder: 'Descending', Limit: 160 });
    const items = res.Items || [];
    view.innerHTML = `<div class="page-pad" style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
      <div><div class="eyebrow">${items.length}</div><h1 style="margin:4px 0 0">${esc(t.history)}</h1></div>
      <button class="btn primary" id="go-sum">${esc(t.yearSummary)}</button>
    </div><div class="grid">${items.map(posterCard).join('')}</div>`;
    bindNav(view);
    document.getElementById('go-sum').onclick = () => go('summary');
  }

  // ---- #1 Six Degrees of Cinema (BFS over local library movie-person graph) ----
  async function renderSixDegrees(view) {
    const en = API.state.lang === 'en';
    view.innerHTML = `<div class="page-pad"><div class="eyebrow">${en ? 'LOADING LIBRARY…' : 'INDEXANDO FILMOTECA…'}</div><h1>${en ? 'Six degrees of cinema' : 'Seis grados de cine'}</h1></div>`;
    const movies = await API.getLibraryMoviesForInsights().catch(() => []);
    const movieById = new Map(movies.map(m => [m.Id, m]));
    const personMeta = new Map();
    const adj = new Map();
    const addEdge = (a, b) => {
      if (!adj.has(a)) adj.set(a, []);
      adj.get(a).push(b);
    };
    movies.forEach(m => {
      const mKey = 'm:' + m.Id;
      (m.People || []).slice(0, 14).forEach(p => {
        if (!p.Id || !p.Name) return;
        const pKey = 'p:' + p.Id;
        if (!personMeta.has(p.Id)) personMeta.set(p.Id, p);
        addEdge(mKey, pKey);
        addEdge(pKey, mKey);
      });
    });

    const bfs = (startId, endId) => {
      if (!startId || !endId || startId === endId) return startId === endId ? ['m:' + startId] : null;
      const start = 'm:' + startId, goal = 'm:' + endId;
      const prev = new Map([[start, null]]);
      const q = [start];
      let head = 0;
      while (head < q.length && head < 40000) {
        const cur = q[head++];
        const neighbors = adj.get(cur) || [];
        for (const nxt of neighbors) {
          if (prev.has(nxt)) continue;
          prev.set(nxt, cur);
          if (nxt === goal) {
            const path = [];
            for (let n = goal; n !== null; n = prev.get(n)) path.push(n);
            return path.reverse();
          }
          q.push(nxt);
        }
      }
      return null;
    };

    let selA = movies[0]?.Id || '', selB = movies[Math.min(1, movies.length - 1)]?.Id || '';
    const pickRandomPair = () => {
      if (movies.length < 2) return;
      const i = Math.floor(Math.random() * movies.length);
      let j = Math.floor(Math.random() * movies.length);
      if (j === i) j = (i + 1) % movies.length;
      selA = movies[i].Id; selB = movies[j].Id;
    };
    pickRandomPair();

    const paint = () => {
      const path = (selA && selB) ? bfs(selA, selB) : null;
      const degrees = path ? Math.floor((path.length - 1) / 2) : null;
      const optionsHtml = (chosen) => movies.slice(0, 600).map(m => `<option value="${esc(m.Id)}" ${m.Id === chosen ? 'selected' : ''}>${esc(m.Name)}${m.ProductionYear ? ` (${m.ProductionYear})` : ''}</option>`).join('');
      const chainHtml = path
        ? `<div class="eyebrow" style="color:var(--accent-focus);margin-bottom:6px">${degrees} ${degrees === 1 ? (en ? 'DEGREE' : 'GRADO') : (en ? 'DEGREES OF SEPARATION' : 'GRADOS DE SEPARACIÓN')}</div>
           <div class="deg-chain">${path.map((node, idx) => {
             const isMovie = node.startsWith('m:');
             const id = node.slice(2);
             let html = '';
             if (isMovie) {
               const m = movieById.get(id);
               const img = m ? API.primaryImg(m, 260) : '';
               html = `<div class="deg-node" data-open-item="${esc(id)}" data-type="Movie">${img ? `<img src="${esc(img)}">` : ''}<div class="deg-name">${esc(m?.Name || id)}</div><div class="deg-sub">${esc(m?.ProductionYear || '')}</div></div>`;
             } else {
               const p = personMeta.get(id);
               const img = p ? API.personImg(p.Id, p.PrimaryImageTag) : '';
               html = `<div class="deg-node person" data-open-person="${esc(id)}" data-person-name="${esc(p?.Name || '')}">${img ? `<img src="${esc(img)}">` : '<div style="font-size:28px;margin:20px 0">●</div>'}<div class="deg-name">${esc(p?.Name || id)}</div><div class="deg-sub">${esc(p?.Type === 'Director' ? (en ? 'Director' : 'Dirección') : (en ? 'Cast / Crew' : 'Intérprete / Eq.'))}</div></div>`;
             }
             return (idx > 0 ? `<div class="deg-arrow">→</div>` : '') + html;
           }).join('')}</div>`
        : `<div class="card-panel" style="color:var(--text-sec)">${en ? 'No direct connection found between these two titles inside your library.' : 'No se encontró conexión directa entre estos dos títulos dentro de tu biblioteca.'}</div>`;

      view.innerHTML = `<div class="page-pad" style="display:flex;flex-direction:column;gap:18px">
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
          <button class="btn" id="sd-back">← ${esc(T().back)}</button>
          <button class="btn" id="sd-home">⌂ ${en ? 'Home' : 'Inicio'}</button>
        </div>
        <div><div class="eyebrow">${en ? 'LOCAL FILM GRAPH' : 'GRAFO DE TU FILMOTECA'} · ${movies.length} ${en ? 'FILMS' : 'PELÍCULAS'}</div><h1 style="margin:4px 0 0">${en ? 'Six degrees of cinema' : 'Seis grados de cine'}</h1></div>
        <div class="card-panel" style="display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end">
          <div class="field" style="flex:1;min-width:220px"><label>${en ? 'Origin film (A)' : 'Película A'}</label><select id="sd-a" class="input">${optionsHtml(selA)}</select></div>
          <div class="field" style="flex:1;min-width:220px"><label>${en ? 'Target film (B)' : 'Película B'}</label><select id="sd-b" class="input">${optionsHtml(selB)}</select></div>
          <button class="btn primary" id="sd-rand">🎲 ${en ? 'Random pair' : 'Al azar'}</button>
        </div>
        ${chainHtml}
      </div>`;
      bindNav(view);
      document.getElementById('sd-back').onclick = goBack;
      document.getElementById('sd-home').onclick = goHome;
      document.getElementById('sd-a').onchange = (e) => { selA = e.target.value; paint(); };
      document.getElementById('sd-b').onchange = (e) => { selB = e.target.value; paint(); };
      document.getElementById('sd-rand').onclick = () => { pickRandomPair(); paint(); };
    };
    paint();
  }

  // ---- #2 Atlas & Cinephile Passport ----
  const COUNTRY_COORDS = {
    'EE. UU.': [39, -98], 'Canadá': [56, -106], 'México': [23, -102], 'Argentina': [-38, -63], 'Brasil': [-14, -51],
    'Chile': [-33, -70], 'Colombia': [4, -74], 'Cuba': [21, -78], 'Perú': [-9, -75], 'Uruguay': [-33, -56],
    'España': [40, -3.7], 'Portugal': [39.5, -8], 'Francia': [46.5, 2.2], 'Reino Unido': [54, -2], 'Irlanda': [53, -8],
    'Italia': [42.8, 12.8], 'Alemania': [51, 10], 'RFA': [50.5, 8.5], 'RDA': [52, 13], 'Austria': [47.5, 14.5],
    'Suiza': [46.8, 8.2], 'Bélgica': [50.8, 4.5], 'Países Bajos': [52.2, 5.3], 'Dinamarca': [56, 10],
    'Suecia': [62, 15], 'Noruega': [62, 10], 'Finlandia': [64, 26], 'Islandia': [65, -18],
    'Polonia': [52, 19], 'Checoslovaquia': [49.8, 15.5], 'Chequia': [49.8, 15.5], 'Hungría': [47, 19.5],
    'Rumanía': [46, 25], 'Grecia': [39, 22], 'URSS': [58, 52], 'Rusia': [60, 88], 'Turquía': [39, 35],
    'Irán': [32, 53], 'Israel': [31.5, 34.8], 'Egipto': [26, 30], 'Marruecos': [32, -6], 'Sudáfrica': [-29, 24],
    'India': [21, 78], 'China': [35, 104], 'Hong Kong': [22.3, 114.2], 'Taiwán': [23.7, 121],
    'Japón': [36.2, 138.2], 'Corea del Sur': [36, 128], 'Tailandia': [15, 101], 'Vietnam': [16, 106],
    'Australia': [-25, 134], 'Nueva Zelanda': [-41, 174]
  };
  async function renderAtlas(view) {
    const en = API.state.lang === 'en';
    view.innerHTML = `<div class="page-pad"><div class="eyebrow">${en ? 'LOADING ATLAS…' : 'CARGANDO ATLAS…'}</div><h1>${en ? 'Cinema Atlas' : 'Atlas cinéfilo'}</h1></div>`;
    const movies = await API.getLibraryMoviesForInsights().catch(() => []);
    const byCountry = new Map();
    movies.forEach(m => {
      const seen = new Set();
      (m.ProductionLocations || []).forEach(raw => {
        const c = API.countryEs(raw);
        if (!c || seen.has(c)) return;
        seen.add(c);
        if (!byCountry.has(c)) byCountry.set(c, { name: c, total: 0, watched: 0, items: [] });
        const row = byCountry.get(c);
        row.total++; if (m.UserData?.Played) row.watched++;
        row.items.push(m);
      });
    });
    const countries = [...byCountry.values()].sort((a, b) => b.total - a.total);
    const visited = countries.filter(c => c.watched > 0).length;
    let filterMode = 'all', selectedCountry = null;

    const proj = (lat, lon) => [((lon + 180) / 360) * 1000, ((90 - lat) / 180) * 480];
    const landBlobs = [
      'M60,95 L230,70 L285,155 L245,235 L165,220 L110,175 Z', // North America
      'M220,255 L295,245 L330,320 L275,425 L235,410 L215,315 Z', // South America
      'M435,95 L545,80 L555,165 L495,180 L440,165 Z', // Europe
      'M440,195 L555,190 L595,285 L545,390 L470,350 L435,260 Z', // Africa
      'M565,80 L845,85 L895,175 L795,265 L665,255 L575,185 Z', // Asia
      'M780,305 L895,300 L915,380 L815,395 Z' // Oceania
    ];

    const paint = () => {
      const list = filterMode === 'visited' ? countries.filter(c => c.watched > 0)
        : filterMode === 'pending' ? countries.filter(c => c.watched === 0)
        : countries;
      const selObj = selectedCountry ? byCountry.get(selectedCountry) : null;
      const pinsHtml = countries.filter(c => COUNTRY_COORDS[c.name]).map(c => {
        const [x, y] = proj(COUNTRY_COORDS[c.name][0], COUNTRY_COORDS[c.name][1]);
        const r = Math.min(20, Math.max(5, 4 + Math.sqrt(c.total) * 2.1));
        const fill = c.watched > 0 ? '#DEC08F' : 'rgba(196,162,111,0.38)';
        const stroke = selectedCountry === c.name ? '#FFF5DC' : '#060608';
        return `<g class="atlas-pin" data-country="${esc(c.name)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" fill-opacity="0.88" stroke="${stroke}" stroke-width="${selectedCountry===c.name?2.5:1.2}"><title>${esc(c.name)}: ${c.watched}/${c.total}</title></circle></g>`;
      }).join('');

      view.innerHTML = `<div class="page-pad" style="display:flex;flex-direction:column;gap:16px">
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
          <button class="btn" id="at-back">← ${esc(T().back)}</button>
          <button class="btn" id="at-home">⌂ ${en ? 'Home' : 'Inicio'}</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px">
          <div><div class="eyebrow">${en ? 'CINEPHILE PASSPORT' : 'PASAPORTE CINÉFILO'}</div><h1 style="margin:4px 0 0">${en ? 'Cinema Atlas' : 'Atlas cinéfilo'}</h1></div>
          <div class="rating-pill fa" style="font-size:14px;padding:8px 14px">✦ ${visited} / ${countries.length} ${en ? 'countries visited' : 'países visitados'} (${countries.length - visited} ${en ? 'pending' : 'pendientes'})</div>
        </div>
        <div class="atlas-wrap">
          <svg class="atlas-svg" viewBox="0 0 1000 480" xmlns="http://www.w3.org/2000/svg">
            ${[120,240,360].map(y => `<line x1="0" y1="${y}" x2="1000" y2="${y}" stroke="rgba(196,162,111,0.08)" stroke-dasharray="4 6"/>`).join('')}
            ${landBlobs.map(d => `<path d="${d}" fill="#14161D" stroke="rgba(196,162,111,0.22)" stroke-width="1"/>`).join('')}
            ${pinsHtml}
          </svg>
        </div>
        <div class="chips wrap">
          <button class="chip ${filterMode==='all'?'active':''}" data-atf="all">${en?'All':'Todos'} (${countries.length})</button>
          <button class="chip ${filterMode==='visited'?'active':''}" data-atf="visited">${en?'Visited':'Visitados'} (${visited})</button>
          <button class="chip ${filterMode==='pending'?'active':''}" data-atf="pending">${en?'Unvisited':'Sin visitar'} (${countries.length - visited})</button>
        </div>
        <div class="atlas-country-grid">
          ${list.map(c => `<div class="atlas-card ${selectedCountry===c.name?'active':''} ${c.watched===0?'unvisited':''}" data-country="${esc(c.name)}">
            <div style="display:flex;justify-content:space-between;align-items:center"><strong>${esc(c.name)}</strong><span style="font-size:11px;color:var(--accent)">${c.watched}/${c.total}</span></div>
            <div class="dna-bar-track"><div class="dna-bar-fill" style="width:${Math.round((c.watched/c.total)*100)}%"></div></div>
          </div>`).join('')}
        </div>
        ${selObj ? `<div style="margin-top:6px"><div class="eyebrow">${esc(selObj.name.toUpperCase())} · ${selObj.watched}/${selObj.total} ${en?'WATCHED':'VISTAS'}</div><div class="grid" style="padding:12px 0 0">${selObj.items.sort((a,b)=>(b.CommunityRating||0)-(a.CommunityRating||0)).map(posterCard).join('')}</div></div>` : ''}
      </div>`;
      bindNav(view);
      document.getElementById('at-back').onclick = goBack;
      document.getElementById('at-home').onclick = goHome;
      view.querySelectorAll('[data-atf]').forEach(b => b.onclick = () => { filterMode = b.dataset.atf; paint(); });
      view.querySelectorAll('[data-country]').forEach(el => el.onclick = () => { selectedCountry = el.dataset.country; paint(); });
    };
    paint();
  }

  // ---- #3 Your Cinephile DNA & Blind Spots ("Deudas pendientes") ----
  async function renderDna(view) {
    const en = API.state.lang === 'en';
    view.innerHTML = `<div class="page-pad"><div class="eyebrow">${en ? 'ANALYZING HISTORY…' : 'ANALIZANDO TU HISTORIAL…'}</div><h1>${en ? 'Your Cinephile DNA' : 'Tu ADN cinéfilo'}</h1></div>`;
    const movies = await API.getLibraryMoviesForInsights().catch(() => []);
    const played = movies.filter(m => m.UserData?.Played);
    const totalHours = Math.round(played.reduce((a, m) => a + (m.RunTimeTicks || 0), 0) / 36000000000);
    const rated = played.filter(m => m.CommunityRating);
    const avgRating = rated.length ? (rated.reduce((a, m) => a + m.CommunityRating, 0) / rated.length).toFixed(2) : '—';
    const avgMins = played.length ? Math.round(played.reduce((a, m) => a + (m.RunTimeTicks || 0), 0) / 600000000 / played.length) : 0;
    const classicCount = played.filter(m => (m.ProductionYear || 9999) <= 1980).length;
    const classicPct = played.length ? Math.round((classicCount / played.length) * 100) : 0;

    const decMap = new Map(), dirPlayed = new Map(), actPlayed = new Map(), dirLibrary = new Map();
    movies.forEach(m => {
      (m.People || []).forEach(p => {
        if (p.Type === 'Director' && p.Id) {
          if (!dirLibrary.has(p.Id)) dirLibrary.set(p.Id, { id: p.Id, name: p.Name, total: 0, watched: 0 });
          const d = dirLibrary.get(p.Id); d.total++; if (m.UserData?.Played) d.watched++;
        }
      });
    });
    played.forEach(m => {
      if (m.ProductionYear) { const d = `${Math.floor(m.ProductionYear / 10) * 10}s`; decMap.set(d, (decMap.get(d) || 0) + 1); }
      (m.People || []).forEach(p => {
        if (!p.Id) return;
        if (p.Type === 'Director') {
          if (!dirPlayed.has(p.Id)) dirPlayed.set(p.Id, { id: p.Id, name: p.Name, count: 0 });
          dirPlayed.get(p.Id).count++;
        } else if (p.Type === 'Actor') {
          if (!actPlayed.has(p.Id)) actPlayed.set(p.Id, { id: p.Id, name: p.Name, count: 0 });
          actPlayed.get(p.Id).count++;
        }
      });
    });
    const topDecades = [...decMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 7);
    const maxDec = Math.max(1, ...topDecades.map(x => x[1]));
    const topDir = [...dirPlayed.values()].sort((a, b) => b.count - a.count)[0];
    const topActor = [...actPlayed.values()].sort((a, b) => b.count - a.count)[0];
    const blindSpots = [...dirLibrary.values()].filter(d => d.total >= 4 && d.watched === 0).sort((a, b) => b.total - a.total).slice(0, 14);

    view.innerHTML = `<div class="page-pad" style="display:flex;flex-direction:column;gap:18px">
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <button class="btn" id="dna-back">← ${esc(T().back)}</button>
        <button class="btn" id="dna-home">⌂ ${en ? 'Home' : 'Inicio'}</button>
        <button class="btn" data-nav="summary">${en ? 'Year summary' : 'Resumen del año'}</button>
      </div>
      <div><div class="eyebrow">${played.length} / ${movies.length} ${en ? 'FILMS WATCHED' : 'PELÍCULAS VISTAS'}</div><h1 style="margin:4px 0 0">${en ? 'Your Cinephile DNA' : 'Tu ADN cinéfilo'}</h1></div>
      <div class="dna-grid">
        <div class="dna-stat"><div class="eyebrow">${en ? 'HOURS WATCHED' : 'HORAS VISTAS'}</div><div class="val">${totalHours}h</div><div style="font-size:12px;color:var(--text-sec)">${en ? 'Avg runtime' : 'Duración media'}: ${avgMins} min</div></div>
        <div class="dna-stat"><div class="eyebrow">${en ? 'AVG RATING' : 'NOTA MEDIA'}</div><div class="val">★ ${avgRating}</div><div style="font-size:12px;color:var(--text-sec)">${en ? 'Classics (≤1980)' : 'Clásicos (≤1980)'}: ${classicPct}%</div></div>
        <div class="dna-stat" ${topDir ? `data-open-person="${esc(topDir.id)}" data-person-name="${esc(topDir.name)}" style="cursor:pointer"` : ''}><div class="eyebrow">${en ? 'MOST WATCHED DIRECTOR' : 'DIRECTOR MÁS VISTO'}</div><div class="val" style="font-size:20px">${esc(topDir?.name || '—')}</div><div style="font-size:12px;color:var(--text-sec)">${topDir ? `${topDir.count} ${en?'films':'películas'}` : ''}</div></div>
        <div class="dna-stat" ${topActor ? `data-open-person="${esc(topActor.id)}" data-person-name="${esc(topActor.name)}" style="cursor:pointer"` : ''}><div class="eyebrow">${en ? 'MOST SEEN ACTOR' : 'INTÉRPRETE MÁS VISTO'}</div><div class="val" style="font-size:20px">${esc(topActor?.name || '—')}</div><div style="font-size:12px;color:var(--text-sec)">${topActor ? `${topActor.count} ${en?'appearances':'apariciones'}` : ''}</div></div>
      </div>
      <div class="card-panel" style="display:flex;flex-direction:column;gap:10px">
        <div class="eyebrow">${en ? 'FAVORITE DECADES' : 'DÉCADAS FAVORITAS'}</div>
        ${topDecades.map(([dec, cnt]) => `<div class="dna-bar-row"><span style="width:52px;font-weight:600">${esc(dec)}</span><div class="dna-bar-track"><div class="dna-bar-fill" style="width:${Math.round((cnt/maxDec)*100)}%"></div></div><span style="width:34px;text-align:right;color:var(--accent)">${cnt}</span></div>`).join('') || `<div style="color:var(--text-sec)">${en?'No watched movies yet':'Aún sin películas vistas'}</div>`}
      </div>
      <div class="card-panel" style="display:flex;flex-direction:column;gap:10px">
        <div class="eyebrow">${en ? 'BLIND SPOTS · 4+ FILMS, 0 WATCHED' : 'DEUDAS PENDIENTES · 4+ PELÍCULAS, 0 VISTAS'}</div>
        <div class="chips wrap">${blindSpots.length ? blindSpots.map(d => `<button class="chip" data-open-person="${esc(d.id)}" data-person-name="${esc(d.name)}">${esc(d.name)} <span style="color:var(--accent)">(${d.total})</span></button>`).join('') : `<span style="color:var(--text-sec)">${en ? 'Impressive! No big blind spots found.' : '¡Impresionante! No tienes grandes directores sin estrenar.'}</span>`}</div>
      </div>
    </div>`;
    bindNav(view);
    document.getElementById('dna-back').onclick = goBack;
    document.getElementById('dna-home').onclick = goHome;
  }

  // ---- #5 History of Cinema Timeline (1895 -> today) ----
  async function renderFilmHistory(view) {
    const en = API.state.lang === 'en';
    view.innerHTML = `<div class="page-pad"><div class="eyebrow">${en ? 'BUILDING TIMELINE…' : 'PREPARANDO LÍNEA TEMPORAL…'}</div><h1>${en ? 'History of cinema' : 'Historia del cine'}</h1></div>`;
    const movies = await API.getLibraryMoviesForInsights().catch(() => []);
    const eras = [
      { yrs: '1895–1929', min: 1895, max: 1929, t: en ? 'Origins & Silent Era' : 'Orígenes y Cine Mudo', sub: en ? 'Pure visual grammar before sound' : 'La gramática pura de la imagen antes del sonoro' },
      { yrs: '1930–1949', min: 1930, max: 1949, t: en ? 'Golden Age & Classics' : 'Época Dorada y Clásico', sub: en ? 'Studio system, noir and poetic realism' : 'Grandes estudios, cine negro y realismo poético' },
      { yrs: '1950–1959', min: 1950, max: 1959, t: en ? 'Neorealism & Modernity' : 'Neorrealismo y Modernidad', sub: en ? 'Out on the streets, new masters emerge' : 'La cámara sale a la calle y nacen nuevos autores' },
      { yrs: '1960–1969', min: 1960, max: 1969, t: en ? 'Nouvelle Vague & New Waves' : 'Nouvelle Vague y Nuevos Cines', sub: en ? 'Rupture, freedom and global revolution' : 'Ruptura formal, frescura y revolución global' },
      { yrs: '1970–1979', min: 1970, max: 1979, t: en ? 'New Hollywood & Auteurs' : 'Nuevo Hollywood y Autoría', sub: en ? 'Personal epics and dark masterpieces' : 'Obras personales, crudeza y obras maestras' },
      { yrs: '1980–1999', min: 1980, max: 1999, t: en ? 'End of Century & Global' : 'Fin de Siglo y Cine Global', sub: en ? 'Indie boom, Asia and postmodernism' : 'Auge independiente, cine asiático y posmodernidad' },
      { yrs: '2000–2099', min: 2000, max: 2099, t: en ? '21st Century' : 'Siglo XXI y Contemporáneo', sub: en ? 'Digital cinema and new voices' : 'Era digital, festivales y nuevas miradas' }
    ];
    view.innerHTML = `<div class="page-pad" style="display:flex;flex-direction:column;gap:12px">
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <button class="btn" id="fh-back">← ${esc(T().back)}</button>
        <button class="btn" id="fh-home">⌂ ${en ? 'Home' : 'Inicio'}</button>
      </div>
      <div><div class="eyebrow">1895 → ${new Date().getFullYear()}</div><h1 style="margin:4px 0 0">${en ? 'History of cinema' : 'Historia del cine'}</h1></div>
    </div>
    <div class="timeline-scroll">${eras.map(e => {
      const list = movies.filter(m => (m.ProductionYear || 0) >= e.min && (m.ProductionYear || 0) <= e.max);
      const watched = list.filter(m => m.UserData?.Played).length;
      const top = [...list].sort((a, b) => (b.CommunityRating || 0) - (a.CommunityRating || 0)).slice(0, 6);
      const pct = list.length ? Math.round((watched / list.length) * 100) : 0;
      return `<div class="era-panel">
        <div class="era-years">${esc(e.yrs)}</div>
        <h3 style="margin:0">${esc(e.t)}</h3>
        <div style="font-size:12px;color:var(--text-sec)">${esc(e.sub)}</div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--accent)"><span>${watched}/${list.length} ${en?'watched':'vistas'}</span><span>${pct}%</span></div>
        <div class="dna-bar-track"><div class="dna-bar-fill" style="width:${pct}%"></div></div>
        <div class="era-posters">${top.map(m => {
          const img = API.primaryImg(m, 220);
          return `<div class="era-poster" data-open-item="${esc(m.Id)}" data-type="Movie">${img ? `<img loading="lazy" src="${esc(img)}">` : ''}<div class="cap">${esc(m.Name)}</div></div>`;
        }).join('')}</div>
      </div>`;
    }).join('')}</div>`;
    bindNav(view);
    document.getElementById('fh-back').onclick = goBack;
    document.getElementById('fh-home').onclick = goHome;
  }

  async function renderSummary(view) {
    const t = T();
    const year = new Date().getFullYear();
    const all = (await API.getItems({ IncludeItemTypes: 'Movie,Episode', Filters: 'IsPlayed', SortBy: 'DatePlayed', SortOrder: 'Descending', Limit: 500 })).Items || [];
    const cur = all.filter(i => (i.UserData?.LastPlayedDate || '').startsWith(`${year}-`));
    const list = cur.length ? cur : all;
    const movies = list.filter(i => i.Type === 'Movie');
    const hrs = Math.round(list.reduce((a, i) => a + (i.RunTimeTicks || 0) / 36000000000, 0));
    const rated = movies.filter(m => m.CommunityRating > 0);
    const avg = rated.length ? (rated.reduce((a, m) => a + m.CommunityRating, 0) / rated.length).toFixed(1) : '—';
    const ctys = new Set(movies.flatMap(m => (m.ProductionLocations || []).map(API.countryEs))).size;
    const count = (arr) => Object.entries(arr.reduce((m, x) => (m[x] = (m[x] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const topDirs = count(movies.flatMap(m => (m.People || []).filter(p => p.Type === 'Director').map(p => p.Name)));
    const topDec = count(movies.map(m => m.ProductionYear ? `${Math.floor(m.ProductionYear / 10) * 10}s` : null).filter(Boolean));
    const bar = (rows) => {
      const mx = rows[0]?.[1] || 1;
      return rows.map(([k, v]) => `<div class="bar-row"><div style="display:flex;justify-content:space-between;font-size:13px"><span>${esc(k)}</span><span style="color:var(--accent)">${v}</span></div><div class="bar-track"><div class="bar-fill" style="width:${(v/mx)*100}%"></div></div></div>`).join('');
    };
    view.innerHTML = `<div class="page-pad"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn" id="sum-back">← ${esc(t.back)}</button><button class="btn" id="sum-home">⌂ ${API.state.lang==='en'?'Home':'Inicio'}</button></div>
      <div style="margin:18px 0"><div class="eyebrow">${esc(t.yearSummary.toUpperCase())}</div><h1 style="margin:4px 0 0">${year}</h1></div>
      <div class="stats-grid">
        <div class="stat-card"><div class="eyebrow">PELÍCULAS</div><div class="stat-val">${movies.length}</div></div>
        <div class="stat-card"><div class="eyebrow">HORAS</div><div class="stat-val">${hrs} h</div></div>
        <div class="stat-card"><div class="eyebrow">NOTA MEDIA</div><div class="stat-val">${avg}</div></div>
        <div class="stat-card"><div class="eyebrow">PAÍSES</div><div class="stat-val">${ctys}</div></div>
      </div>
      <div class="two-col">
        <div class="card-panel"><div class="eyebrow">DIRECTORES MÁS VISTOS</div>${bar(topDirs)}</div>
        <div class="card-panel"><div class="eyebrow">DÉCADAS FAVORITAS</div>${bar(topDec)}</div>
      </div>
    </div>`;
    document.getElementById('sum-back').onclick = () => goBack();
    document.getElementById('sum-home')?.addEventListener('click', goHome);
  }

  function renderSettings(view) {
    const t = T(), st = API.state;
    view.innerHTML = `<div class="page-pad" style="display:flex;flex-direction:column;gap:18px">
      <div><div class="eyebrow">${esc(t.settings.toUpperCase())}</div><h1 style="margin:4px 0 0">${esc(t.settings)}</h1></div>

      <div class="card-panel">
        <div class="eyebrow">${esc(t.langSection)}</div>
        <div class="chips wrap">
          <button class="chip ${st.lang==='es'?'active':''}" data-lang="es">Español</button>
          <button class="chip ${st.lang==='en'?'active':''}" data-lang="en">English</button>
        </div>
      </div>

      <div class="card-panel">
        <div class="eyebrow">${esc(t.accountSection)}</div>
        <div><strong>${esc(st.serverName || 'Jellyfin')}</strong> · <span style="color:var(--text-sec)">${esc(st.serverUrl)}</span></div>
        <div style="color:var(--text-sec)">Usuario: <strong style="color:var(--text)">${esc(st.username)}</strong></div>
        ${st.profiles.length > 1 ? `<div class="chips wrap">${st.profiles.map((p,i) => `<button class="chip ${p.userId===st.userId?'active':''}" data-sw="${i}">${esc(p.username)}</button>`).join('')}</div>` : ''}
        <div class="hero-actions">
          <button class="btn" id="st-add">${esc(t.addUser)}</button>
          <button class="btn" id="st-out">${esc(t.signOut)}</button>
        </div>
      </div>

      <div class="card-panel">
        <div class="eyebrow">${esc(t.playbackSection)}</div>
        <div class="setting-group"><h4>Streaming</h4><div class="chips wrap">
          <button class="chip ${st.preferDirectPlay?'active':''}" data-dp="1">Direct Play</button>
          <button class="chip ${!st.preferDirectPlay?'active':''}" data-dp="0">Transcode HLS</button>
        </div></div>
        <div class="setting-group"><h4>Bitrate máximo HLS</h4><div class="chips wrap">
          ${[8,15,25,40,80].map(m => `<button class="chip ${st.maxBitrateMbps===m?'active':''}" data-br="${m}">${m} Mbps</button>`).join('')}
        </div></div>
        <div class="setting-group"><h4>${esc(t.creditsCountdown)}</h4><div class="chips wrap">
          ${[0,15,30,45,60,90].map(sec => `<button class="chip ${(st.creditsCountdownSeconds??30)===sec?'active':''}" data-cc="${sec}">${sec===0?'Off':`${sec}s`}</button>`).join('')}
        </div></div>
        <div class="setting-group"><h4>${API.state.lang==='en'?'Default search engine':'Buscador por defecto'}</h4><div class="chips wrap">
          <button class="chip ${(st.defaultSearchSource||'jellyfin')==='jellyfin'?'active':''}" data-def-srch="jellyfin">Jellyfin</button>
          <button class="chip ${st.defaultSearchSource==='elementum'?'active':''}" data-def-srch="elementum">Elementum</button>
          <button class="chip ${st.defaultSearchSource==='both'?'active':''}" data-def-srch="both">${API.state.lang==='en'?'Both':'Ambos'}</button>
        </div></div>
        <div class="setting-group"><h4>${API.state.lang==='en'?'Dynamic accent color from poster':'Color de acento según el póster'}</h4><div class="chips wrap">
          <button class="chip ${!st.dynamicAccent?'active':''}" data-dyn-acc="0">${API.state.lang==='en'?'Gold (default)':'Dorado (por defecto)'}</button>
          <button class="chip ${st.dynamicAccent?'active':''}" data-dyn-acc="1">${API.state.lang==='en'?'Adaptive':'Adaptativo'}</button>
        </div></div>
        <div class="setting-group"><h4>${API.state.lang==='en'?'Interface font size':'Tamaño de letra de la interfaz'}</h4><div class="chips wrap">
          ${[[0.9, API.state.lang==='en'?'Small':'Pequeño'], [1, 'Normal'], [1.15, API.state.lang==='en'?'Large':'Grande'], [1.3, API.state.lang==='en'?'Extra large':'Muy grande']].map(([val, lbl]) => `<button class="chip ${(Number(st.uiFontScale)||1)===val?'active':''}" data-ui-fs="${val}">${lbl}</button>`).join('')}
        </div></div>
      </div>

      <div class="card-panel">
        <div class="eyebrow">${esc(t.ssSection)}</div>
        <div class="hero-actions">
          <button class="btn" id="st-sync">👥 ${API.state.lang==='en'?'Watch together (SyncPlay)':'Ver en grupo (SyncPlay)'}</button>
          <button class="btn" id="st-ss">${esc(t.activateSs)}</button>
          <button class="btn" id="st-sum">${esc(t.yearSummary)}</button>
          <button class="btn" id="st-upd">${API.state.lang==='en'?'Check updates':'Buscar actualizaciones'}</button>
        </div>
        <div id="st-upd-msg" style="font-size:12px;color:var(--text-sec)"></div>
      </div>

      <div class="card-panel">
        <div class="eyebrow">${esc(t.licenseSection)}</div>
        <div>GNU General Public License v3.0 (GPL-3.0)</div>
        <div style="font-size:13px;color:var(--text-sec)">Cinefin Web v1.9.0 · Código fuente: <a href="https://github.com/bjlv00/cinefin-web" target="_blank" rel="noopener">github.com/bjlv00/cinefin-web</a></div>
        <div style="font-size:12px;color:var(--text-muted)">Incluye hls.js (Apache 2.0). Cliente independiente no afiliado con Jellyfin.</div>
      </div>

      ${(() => {
        const elConfigured = !!(st.elementumEnabled && st.elementumUrl && st.elementumUrl.trim());
        const showElBody = !elConfigured || elSettingsExpanded;
        return `<div class="card-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
            <div>
              <div class="eyebrow">${API.state.lang==='en'?'ELEMENTUM (OPTIONAL)':'ELEMENTUM (OPCIONAL)'}</div>
              ${elConfigured && !elSettingsExpanded ? `<div style="font-size:12.5px;color:var(--accent-focus);margin-top:4px">✓ ${API.state.lang==='en'?'Configured':'Configurado'}: ${esc(st.elementumUrl)}</div>` : ''}
            </div>
            ${elConfigured ? `<button class="btn" id="el-toggle-exp">${elSettingsExpanded ? (API.state.lang==='en'?'Hide':'Ocultar') : (API.state.lang==='en'?'Configure':'Configurar')}</button>` : ''}
          </div>
          ${showElBody ? `
            <div style="font-size:13px;color:var(--text-sec)">${API.state.lang==='en'?'Separate tab from Jellyfin. Menu icon only appears when enabled with your own server URL. No indexers are bundled.':'Sección separada de Jellyfin. El icono del menú solo aparece si está activado y configurado con la URL de tu servidor. No incluye indexadores.'}</div>
            <div class="chips wrap">
              <button class="chip ${!st.elementumEnabled?'active':''}" data-el-en="0">${API.state.lang==='en'?'Disabled':'Desactivado'}</button>
              <button class="chip ${st.elementumEnabled?'active':''}" data-el-en="1">${API.state.lang==='en'?'Enabled':'Activado'}</button>
            </div>
            ${st.elementumEnabled ? `
              <div class="field"><label>URL (ej. http://192.168.1.10:65220)</label><input id="el-url" class="input" value="${esc(st.elementumUrl||'')}"></div>
              <div style="display:flex;gap:10px;flex-wrap:wrap">
                <div class="field" style="flex:1;min-width:140px"><label>${API.state.lang==='en'?'User (opt.)':'Usuario (opc.)'}</label><input id="el-user" class="input" value="${esc(st.elementumUser||'')}"></div>
                <div class="field" style="flex:1;min-width:140px"><label>${API.state.lang==='en'?'Password (opt.)':'Contraseña (opc.)'}</label><input id="el-pass" type="password" class="input" value="${esc(st.elementumPass||'')}"></div>
              </div>
              <div class="hero-actions">
                <button class="btn primary" id="el-save">${API.state.lang==='en'?'Save':'Guardar'}</button>
                <button class="btn" id="el-test">${API.state.lang==='en'?'Test connection':'Probar conexión'}</button>
              </div>
              <div id="el-status" style="font-size:12px;color:var(--accent-focus)"></div>
            ` : ''}
          ` : ''}
        </div>`;
      })()}
    </div>`;

    view.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { API.updateSettings({ lang: b.dataset.lang }); render(); });
    view.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => { API.clearInsightsCache(); lastCatalogState = null; lastSearchState = { query: '', source: null, key: '', html: '', elPool: [] }; API.switchProfile(st.profiles[Number(b.dataset.sw)]); goHome(); });
    view.querySelectorAll('[data-dp]').forEach(b => b.onclick = () => { API.updateSettings({ preferDirectPlay: b.dataset.dp === '1' }); renderSettings(view); });
    view.querySelectorAll('[data-br]').forEach(b => b.onclick = () => { API.updateSettings({ maxBitrateMbps: Number(b.dataset.br) }); renderSettings(view); });
    view.querySelectorAll('[data-cc]').forEach(b => b.onclick = () => { API.updateSettings({ creditsCountdownSeconds: Number(b.dataset.cc) }); renderSettings(view); });
    view.querySelectorAll('[data-def-srch]').forEach(b => b.onclick = () => { API.updateSettings({ defaultSearchSource: b.dataset.defSrch }); renderSettings(view); });
    view.querySelectorAll('[data-dyn-acc]').forEach(b => b.onclick = () => { API.updateSettings({ dynamicAccent: b.dataset.dynAcc === '1' }); renderSettings(view); });
    view.querySelectorAll('[data-ui-fs]').forEach(b => b.onclick = () => { const sc = applyUiFontScale(Number(b.dataset.uiFs)); API.updateSettings({ uiFontScale: sc }); renderSettings(view); });
    document.getElementById('st-sync')?.addEventListener('click', openSyncPlayModal);
    document.getElementById('el-toggle-exp')?.addEventListener('click', () => { elSettingsExpanded = !elSettingsExpanded; renderSettings(view); });
    view.querySelectorAll('[data-el-en]').forEach(b => b.onclick = () => { API.updateSettings({ elementumEnabled: b.dataset.elEn === '1' }); render(); });
    document.getElementById('el-save')?.addEventListener('click', () => {
      API.updateSettings({
        elementumEnabled: true,
        elementumUrl: document.getElementById('el-url').value.trim(),
        elementumUser: document.getElementById('el-user').value.trim(),
        elementumPass: document.getElementById('el-pass').value
      });
      render();
      toast('Elementum guardado');
    });
    document.getElementById('el-test')?.addEventListener('click', async () => {
      const msg = document.getElementById('el-status');
      API.updateSettings({
        elementumEnabled: true,
        elementumUrl: document.getElementById('el-url').value.trim(),
        elementumUser: document.getElementById('el-user').value.trim(),
        elementumPass: document.getElementById('el-pass').value
      });
      try {
        const info = await API.elTest();
        msg.textContent = `OK · Elementum v${info.version} (${info.auth_required ? 'auth' : 'sin auth'})`;
      } catch (e) { msg.textContent = 'Error: ' + e.message; }
    });
    document.getElementById('st-upd')?.addEventListener('click', async () => {
      const msg = document.getElementById('st-upd-msg');
      msg.textContent = API.state.lang==='en'?'Checking…':'Comprobando…';
      try {
        const r = await fetch('https://api.github.com/repos/bjlv00/cinefin-web/releases/latest').then(x => x.json());
        const tag = r.tag_name || 'v1.2.0';
        msg.innerHTML = `${API.state.lang==='en'?'Latest release':'Última versión'}: <strong>${esc(tag)}</strong> · <a href="${esc(r.html_url || 'https://github.com/bjlv00/cinefin-web/releases')}" target="_blank" rel="noopener">GitHub Releases</a>`;
      } catch { msg.textContent = 'Error consultando GitHub'; }
    });
    document.getElementById('st-add').onclick = () => { lastCatalogState = null; lastSearchState = { query: '', source: null, key: '', html: '', elPool: [] }; API.logout(false); render(); };
    document.getElementById('st-out').onclick = () => { lastCatalogState = null; lastSearchState = { query: '', source: null, key: '', html: '', elPool: [] }; API.logout(true); render(); };
    document.getElementById('st-ss').onclick = openScreensaver;
    document.getElementById('st-sum').onclick = () => go('summary');
  }

  // ---- Random Picker Modal ----
  async function openRandomPicker() {
    const t = T();
    const genres = await API.getGenres(null, 'Movie').catch(() => []);
    let unwatched = true, maxMin = 0, minRat = 0, dec = '', genre = '', country = '', picked = null, pool = [], searching = false;

    const draw = () => {
      modalRoot.innerHTML = `<div class="overlay" id="rp-ov"><div class="modal" onclick="event.stopPropagation()">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div><div class="eyebrow">RULETA DE CINE</div><h2 style="margin:4px 0 0">${esc(t.pickerTitle)}</h2></div>
          <button class="btn" id="rp-close">✕ ${esc(t.close)}</button>
        </div>
        <div class="chips wrap">
          <button class="chip ${unwatched?'active':''}" id="rp-uw">${esc(unwatched ? t.unwatchedOnly : t.includeWatched)}</button>
          ${[[0,'Sin límite'],[90,'≤ 90 min'],[105,'≤ 105 min'],[120,'≤ 120 min'],[150,'≤ 150 min']].map(([v,l]) => `<button class="chip ${maxMin===v?'active':''}" data-mm="${v}">${l}</button>`).join('')}
        </div>
        <div class="chips wrap">${[[0,t.anyRating],[6.5,'IMDb ≥ 6.5'],[7,'IMDb ≥ 7.0'],[7.5,'IMDb ≥ 7.5'],[8,'IMDb ≥ 8.0']].map(([v,l]) => `<button class="chip ${minRat===v?'active':''}" data-mr="${v}">${l}</button>`).join('')}</div>
        <div class="chips"><button class="chip ${!dec?'active':''}" data-dc="">${esc(t.anyDecade)}</button>${['2020','2010','2000','1990','1980','1970','1960','1950'].map(d => `<button class="chip ${dec===d?'active':''}" data-dc="${d}">${d}s</button>`).join('')}</div>
        <div class="chips"><button class="chip ${!genre?'active':''}" data-gn="">${esc(t.anyGenre)}</button>${(genres.length ? genres : ['Drama','Comedia','Thriller','Crimen','Terror','Ciencia ficción','Romance']).map(g => `<button class="chip ${genre===g?'active':''}" data-gn="${esc(g)}">${esc(g)}</button>`).join('')}</div>
        <div class="chips"><button class="chip ${!country?'active':''}" data-ct="">${esc(t.anyCountry)}</button>${['España','Francia','Italia','Japón','EE. UU.','Reino Unido','Alemania','Corea del Sur','URSS'].map(c => `<button class="chip ${country===c?'active':''}" data-ct="${esc(c)}">${esc(c)}</button>`).join('')}</div>
        <div><button class="btn primary" id="rp-go" ${searching?'disabled':''}>${searching ? `⏳ ${API.state.lang==='en'?'Searching…':'Buscando película…'}` : `🎲 ${esc(picked ? t.pickerAnother : t.pickerPick)}`}</button></div>
        ${searching ? `<div style="display:flex;align-items:center;gap:12px;padding:12px 0;color:var(--accent-focus);font-weight:600">${reelSvg(28)}<span>${API.state.lang==='en'?'Finding a matching movie…':'Buscando una película con tus filtros…'}</span></div>` : ''}
        ${picked ? `<div class="picker-result">
          ${API.primaryImg(picked, 300) ? `<img src="${esc(API.primaryImg(picked, 300))}">` : ''}
          <div style="flex:1;display:flex;flex-direction:column;gap:8px">
            <h3 style="margin:0">${esc(picked.Name)}</h3>
            <div style="font-size:13px;color:var(--text-sec)">${esc([picked.People?.find(p=>p.Type==='Director')?.Name, picked.ProductionYear, API.countryEs(picked.ProductionLocations?.[0]), API.fmtRuntime(picked.RunTimeTicks)].filter(Boolean).join(' · '))} ${picked.CommunityRating ? `★ ${picked.CommunityRating.toFixed(1)}` : ''}</div>
            ${picked.RunTimeTicks ? `<div style="font-size:12px;color:var(--accent)">${esc(t.endsAt)} ${API.fmtEndsAt(Math.floor(picked.RunTimeTicks/600000000))}</div>` : ''}
            <div class="hero-actions">
              <button class="btn primary" id="rp-play">▶ ${esc(t.playEs)}</button>
              <button class="btn" id="rp-sub">${esc(t.playSub)}</button>
              <button class="btn" id="rp-dt">${esc(t.details)}</button>
            </div>
          </div>
        </div>` : ''}
      </div></div>`;

      document.getElementById('rp-ov').onclick = () => modalRoot.innerHTML = '';
      document.getElementById('rp-close').onclick = () => modalRoot.innerHTML = '';
      document.getElementById('rp-uw').onclick = () => { unwatched = !unwatched; pool = []; draw(); };
      modalRoot.querySelectorAll('[data-mm]').forEach(b => b.onclick = () => { maxMin = Number(b.dataset.mm); draw(); });
      modalRoot.querySelectorAll('[data-mr]').forEach(b => b.onclick = () => { minRat = Number(b.dataset.mr); draw(); });
      modalRoot.querySelectorAll('[data-dc]').forEach(b => b.onclick = () => { dec = b.dataset.dc; pool = []; draw(); });
      modalRoot.querySelectorAll('[data-gn]').forEach(b => b.onclick = () => { genre = b.dataset.gn; pool = []; draw(); });
      modalRoot.querySelectorAll('[data-ct]').forEach(b => b.onclick = () => { country = b.dataset.ct; draw(); });
      document.getElementById('rp-go').onclick = async () => {
        if (searching) return;
        searching = true; draw();
        try {
          if (!pool.length) {
            const years = dec ? Array.from({ length: 10 }, (_, i) => Number(dec) + i).join(',') : undefined;
            pool = (await API.getItems({ IncludeItemTypes: 'Movie', SortBy: 'Random', Filters: unwatched ? 'IsUnplayed' : undefined, Years: years, Genres: genre || undefined, Limit: 180 })).Items || [];
          }
          const matches = pool.filter(m =>
            (!maxMin || (m.RunTimeTicks || 9e12) / 600000000 <= maxMin) &&
            (!minRat || (m.CommunityRating || 0) >= minRat) &&
            (!country || (m.ProductionLocations || []).some(l => API.countryEs(l) === country))
          );
          if (!matches.length) toast('Sin resultados con esos filtros');
          else picked = matches[Math.floor(Math.random() * matches.length)];
        } catch (e) { toast('Error: ' + e.message); }
        searching = false;
        draw();
      };
      if (picked) {
        document.getElementById('rp-play').onclick = () => { modalRoot.innerHTML = ''; openPlayer(picked); };
        document.getElementById('rp-sub').onclick = () => { modalRoot.innerHTML = ''; openPlayer(picked, null, true); };
        document.getElementById('rp-dt').onclick = () => { modalRoot.innerHTML = ''; go('detail', { id: picked.Id }); };
      }
    };
    draw();
  }

  // ---- Player Overlay (HTML5 + hls.js) ----
  async function openPlayer(item, mediaSourceId = null, preferSubs = false, fromStart = false) {
    const t = T();
    const startSec = fromStart ? 0 : Math.floor(((item.UserData?.PlaybackPositionTicks || 0) / 10000000));
    const savedPref = (!fromStart && !preferSubs) ? API.getItemTrackPref(item.Id, item.SeriesId) : null;
    let selectedAudioIdx = savedPref?.audioIdx ?? null;
    let activeSubIdx = -1;
    let forceTranscode = false, hudVis = true, showDiag = false, openPanel = null, hudTimeout = null;
    let sleepTimer = null, sleepEnd = false, sleepLabel = 'Off', aspectMode = 'contain';
    let volOsdTimer = null, nextEp = null, nextEpDismissed = false, nextEpAutoTimer = null;
    let selectedMediaSourceId = mediaSourceId || item.MediaSources?.[0]?.Id || null;
    let subSize = applyCueSize(API.state.subtitleSize || 22, API.state.subtitleBottomPct || 0);
    let subBottomPct = API.state.subtitleBottomPct || 0;
    let subDelaySec = 0;
    let remoteSubResults = null;
    let remoteSubLoading = false;
    let remoteSubLang = API.state.lang === 'en' ? 'eng' : 'spa';
    const cueOrigTimes = new WeakMap();
    const applySubDelay = () => {
      if (!vid?.textTracks) return;
      for (let i = 0; i < vid.textTracks.length; i++) {
        const cues = vid.textTracks[i].cues;
        if (!cues) continue;
        for (let j = 0; j < cues.length; j++) {
          const c = cues[j];
          if (!cueOrigTimes.has(c)) cueOrigTimes.set(c, [c.startTime, c.endTime]);
          const [os, oe] = cueOrigTimes.get(c);
          try { c.startTime = Math.max(0, os + subDelaySec); c.endTime = Math.max(0.1, oe + subDelaySec); } catch {}
        }
      }
    };
    let plan = null;
    const speeds = [0.75, 1, 1.25, 1.5];
    const chapters = (item.Chapters || []).filter(c => typeof c.StartPositionTicks === 'number');
    const creditsSec = API.state.creditsCountdownSeconds ?? 30;
    const pauseCast = [
      ...(item.People || []).filter(p => p.Type === 'Director').slice(0, 1).map(p => ({ id: p.Id, name: p.Name, tag: p.PrimaryImageTag, role: 'Dir.' })),
      ...(item.People || []).filter(p => p.Type === 'Actor').slice(0, 5).map(p => ({ id: p.Id, name: p.Name, tag: p.PrimaryImageTag, role: p.Role || '' }))
    ];
    // Preload watched movies in background for #6 "Seen in" chips on pause card
    let seenByPerson = new Map();
    API.getLibraryMoviesForInsights().then(lib => {
      const map = new Map();
      const targetIds = new Set(pauseCast.map(p => p.id).filter(Boolean));
      lib.forEach(m => {
        if (!m.UserData?.Played || m.Id === item.Id) return;
        (m.People || []).forEach(p => {
          if (p.Id && targetIds.has(p.Id)) {
            if (!map.has(p.Id)) map.set(p.Id, []);
            const arr = map.get(p.Id);
            if (arr.length < 2) arr.push({ id: m.Id, name: m.Name, year: m.ProductionYear });
          }
        });
      });
      seenByPerson = map;
    }).catch(() => {});

    // Prefetch next episode if playing a series episode (#7)
    if (item.SeriesId) {
      API.getEpisodes(item.SeriesId, null).then(eps => {
        const sorted = eps.sort((a, b) => (a.ParentIndexNumber || 0) - (b.ParentIndexNumber || 0) || (a.IndexNumber || 0) - (b.IndexNumber || 0));
        const idx = sorted.findIndex(e => e.Id === item.Id);
        if (idx >= 0 && idx + 1 < sorted.length) nextEp = sorted[idx + 1];
      }).catch(() => {});
    }

    clearInterval(globalSsTimer); globalSsTimer = null;
    modalRoot.innerHTML = `<div class="player-overlay" id="pl-root">
      <video id="pl-vid" playsinline crossorigin="anonymous"></video>
      <div id="pl-loader" style="position:fixed;inset:0;display:grid;place-items:center;pointer-events:none;z-index:202">${reelSvg(58)}</div>
      <div class="player-hud" id="pl-hud">
        <div class="player-top">
          <button class="btn" id="pl-exit">← ${esc(t.exit)}</button>
          <div style="flex:1;min-width:0"><div style="font-weight:700;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(item.Name)}</div></div>
          ${item.SeriesId ? `<button class="btn" id="pl-series">📺 ${esc(API.state.lang==='en'?'Series':'Ver serie')}</button>` : ''}
          ${syncGroup ? `<span class="syncplay-pill">👥 ${esc(syncGroup.name)}</span>` : ''}
          <button class="btn" id="pl-cast" title="Chromecast / Emitir">Cast</button>
          ${(item.MediaSources?.length || 0) > 1 ? `<button class="btn" id="pl-ver">${esc(API.state.lang==='en'?'Version':'Versión')}</button>` : ''}
          <button class="btn" id="pl-info">${esc(t.info)}</button>
          <button class="btn" id="pl-mode">HLS</button>
        </div>
        <div class="player-bottom">
          <div class="seek-wrap">
            <div id="pl-trickplay" class="trickplay-preview" style="display:none"><div class="trickplay-tile" id="pl-tp-tile"></div><div class="trickplay-time" id="pl-tp-time">00:00</div></div>
            <input id="pl-seek" class="seek-input" type="range" min="0" max="100" value="0">
          </div>
          <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-sec)"><span id="pl-cur">00:00</span><span id="pl-rem"></span></div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <button class="btn primary" id="pl-pp">❚❚ ${esc(t.pause)}</button>
            <button class="btn" id="pl-rw">-15s</button>
            <button class="btn" id="pl-ff">+30s</button>
            <button class="btn" id="pl-mute" title="Mute (M)">🔊</button>
            <button class="btn" id="pl-audio">${esc(t.audio)}</button>
            <button class="btn" id="pl-subs">${esc(t.subtitles)}</button>
            ${chapters.length ? `<button class="btn" id="pl-chap">${esc(t.chapters)}</button>` : ''}
            <button class="btn" id="pl-speed">1x</button>
            <button class="btn" id="pl-aspect">Fit</button>
            <button class="btn" id="pl-sleep">${esc(t.sleep)}: Off</button>
            <button class="btn" id="pl-fs">⛶</button>
          </div>
        </div>
      </div>
      <div id="pl-vol-slot"></div>
      <div id="pl-panel-slot"></div>
      <div id="pl-diag-slot"></div>
      <div id="pl-pause-slot"></div>
      <div id="pl-next-slot"></div>
    </div>`;

    const vid = document.getElementById('pl-vid');
    const hud = document.getElementById('pl-hud');
    const loader = document.getElementById('pl-loader');
    const showVolOsd = () => {
      const slot = document.getElementById('pl-vol-slot');
      if (!slot) return;
      const pct = vid.muted ? 0 : Math.round((vid.volume || 0) * 100);
      slot.innerHTML = `<div class="vol-osd">${vid.muted || pct === 0 ? '🔇 Silencio' : `🔊 ${pct}%`}</div>`;
      const mb = document.getElementById('pl-mute');
      if (mb) mb.textContent = vid.muted || pct === 0 ? '🔇' : '🔊';
      clearTimeout(volOsdTimer);
      volOsdTimer = setTimeout(() => { if (slot) slot.innerHTML = ''; }, 1300);
    };
    const bump = () => {
      hudVis = true; hud.classList.remove('hidden');
      clearTimeout(hudTimeout);
      if (!vid.paused && !openPanel) hudTimeout = setTimeout(() => { hudVis = false; hud.classList.add('hidden'); }, 4000);
    };

    const drawPanel = () => {
      const slot = document.getElementById('pl-panel-slot');
      if (!openPanel) { slot.innerHTML = ''; return; }
      let html = '';
      if (openPanel === 'audio') {
        const tracks = plan?.audios || [];
        html = `<div class="player-diag" style="top:auto;bottom:130px;max-height:58vh;display:flex;flex-direction:column;gap:8px"><div class="eyebrow">${esc(t.audio.toUpperCase())}${tracks.length ? ` (${tracks.length})` : ''}</div>
          <div style="display:flex;flex-direction:column;gap:6px;overflow-y:auto;max-height:42vh;padding-right:4px">
            ${tracks.map(a => `<button class="btn ${plan.selectedAudioIndex===a.index?'primary':''}" data-aud-idx="${a.index}">${esc(a.label)}</button>`).join('') || '<div>Sin pistas alternativas</div>'}
          </div>
        </div>`;
      } else if (openPanel === 'subs') {
        const tracks = plan?.subs || [];
        const delayLabel = `${subDelaySec > 0 ? '+' : ''}${subDelaySec.toFixed(1)}s`;
        const remoteHtml = remoteSubLoading
          ? `<div style="font-size:12px;color:var(--text-sec)">${API.state.lang==='en'?'Searching…':'Buscando en Jellyfin…'}</div>`
          : (Array.isArray(remoteSubResults)
              ? (remoteSubResults.length
                  ? remoteSubResults.slice(0, 12).map((rs, idx) => `<button class="btn" data-dl-rsub="${esc(rs.Id || '')}" style="text-align:left;font-size:12px;justify-content:space-between"><span>${esc((rs.Name || rs.Format || 'Sub').slice(0, 48))}</span><span style="color:var(--accent)">${esc((rs.ThreeLetterISOLanguageName || remoteSubLang).toUpperCase())}</span></button>`).join('')
                  : `<div style="font-size:12px;color:var(--text-sec)">${API.state.lang==='en'?'No remote subtitles found':'Sin resultados remotos'}</div>`)
              : '');
        html = `<div class="player-diag" style="top:auto;bottom:130px;max-height:66vh;min-width:290px;display:flex;flex-direction:column;gap:8px"><div class="eyebrow">${esc(t.subtitles.toUpperCase())}${tracks.length ? ` (${tracks.length})` : ''}</div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            <button class="btn" id="pl-sub-dec">A-</button>
            <span id="pl-sub-val" style="min-width:44px;text-align:center;color:var(--accent-focus);font-weight:700">${subSize}px</span>
            <button class="btn" id="pl-sub-inc">A+</button>
            <button class="btn" id="pl-sub-pos-dn" title="Bajar">↓</button>
            <span id="pl-sub-pos-val" style="min-width:34px;text-align:center;font-size:12px;color:var(--text-sec)">${subBottomPct}%</span>
            <button class="btn" id="pl-sub-pos-up" title="Subir">↑</button>
          </div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            <span style="font-size:11px;color:var(--text-sec)">${API.state.lang==='en'?'Delay':'Desfase'}:</span>
            <button class="btn" id="pl-sub-dly-m">-0.5s</button>
            <button class="btn" id="pl-sub-dly-0">${esc(delayLabel)}</button>
            <button class="btn" id="pl-sub-dly-p">+0.5s</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;overflow-y:auto;max-height:38vh;padding-right:4px">
            <button class="btn ${activeSubIdx===-1?'primary':''}" data-sub-idx="-1">Off</button>
            ${tracks.map((s, i) => `<button class="btn ${activeSubIdx===i?'primary':''}" data-sub-idx="${i}">${esc(s.label)}</button>`).join('')}
            <div class="eyebrow" style="margin-top:8px">${API.state.lang==='en'?'REMOTE SUBTITLES':'SUBTÍTULOS REMOTOS'}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button class="chip ${remoteSubLang==='spa'?'active':''}" data-rsub-lang="spa">ES</button>
              <button class="chip ${remoteSubLang==='eng'?'active':''}" data-rsub-lang="eng">EN</button>
              <button class="btn" id="pl-rsub-search">⌕ ${API.state.lang==='en'?'Search':'Buscar'}</button>
            </div>
            ${remoteHtml}
          </div>
        </div>`;
      } else if (openPanel === 'version') {
        const srcs = item.MediaSources || [];
        html = `<div class="player-diag" style="top:auto;bottom:130px;max-height:50vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px"><div class="eyebrow">${esc((API.state.lang==='en'?'VERSION / EDITION':'VERSIÓN / EDICIÓN'))}</div>
          ${srcs.map(s => `<button class="btn ${selectedMediaSourceId===s.Id?'primary':''}" data-pl-src="${esc(s.Id)}">${esc(mediaSourceLabel(s))}</button>`).join('')}
        </div>`;
      } else if (openPanel === 'chap') {
        html = `<div class="player-diag" style="top:auto;bottom:130px;max-height:50vh;overflow-y:auto"><div class="eyebrow">${esc(t.chapters.toUpperCase())}</div>
          ${chapters.map(c => `<button class="btn" data-chap-sec="${Math.floor(c.StartPositionTicks / 10000000)}" style="justify-content:space-between"><span>${esc(c.Name || 'Cap.')}</span><span style="color:var(--accent)">${API.fmtDurSec(c.StartPositionTicks / 10000000)}</span></button>`).join('')}
        </div>`;
      } else if (openPanel === 'sleep') {
        html = `<div class="player-diag" style="top:auto;bottom:130px"><div class="eyebrow">${esc(t.sleep.toUpperCase())}</div>
          ${[['Off', 0], ['30 min', 30], ['60 min', 60], ['90 min', 90], [API.state.lang==='en'?'End of video':'Al terminar', -1]].map(([lbl, m]) => `<button class="btn" data-sleep="${m}">${esc(lbl)}</button>`).join('')}
        </div>`;
      }
      slot.innerHTML = html;
      slot.querySelectorAll('[data-aud-idx]').forEach(b => b.onclick = () => {
        selectedAudioIdx = Number(b.dataset.audIdx);
        const curPos = Math.floor(vid.currentTime || startSec);
        API.saveItemTrackPref(item.Id, item.SeriesId, { audioIdx: selectedAudioIdx });
        openPanel = null; drawPanel();
        loadStream(curPos);
      });
      slot.querySelector('#pl-sub-dec')?.addEventListener('click', () => {
        subSize = applyCueSize(subSize - 2, subBottomPct); API.updateSettings({ subtitleSize: subSize });
        const v = document.getElementById('pl-sub-val'); if (v) v.textContent = `${subSize}px`; bump();
      });
      slot.querySelector('#pl-sub-inc')?.addEventListener('click', () => {
        subSize = applyCueSize(subSize + 2, subBottomPct); API.updateSettings({ subtitleSize: subSize });
        const v = document.getElementById('pl-sub-val'); if (v) v.textContent = `${subSize}px`; bump();
      });
      slot.querySelector('#pl-sub-pos-up')?.addEventListener('click', () => {
        subBottomPct = Math.min(24, subBottomPct + 4);
        API.updateSettings({ subtitleBottomPct: subBottomPct });
        applyCueSize(subSize, subBottomPct);
        const v = document.getElementById('pl-sub-pos-val'); if (v) v.textContent = `${subBottomPct}%`; bump();
      });
      slot.querySelector('#pl-sub-pos-dn')?.addEventListener('click', () => {
        subBottomPct = Math.max(0, subBottomPct - 4);
        API.updateSettings({ subtitleBottomPct: subBottomPct });
        applyCueSize(subSize, subBottomPct);
        const v = document.getElementById('pl-sub-pos-val'); if (v) v.textContent = `${subBottomPct}%`; bump();
      });
      slot.querySelector('#pl-sub-dly-m')?.addEventListener('click', () => {
        subDelaySec = Math.round((subDelaySec - 0.5) * 10) / 10; applySubDelay(); drawPanel(); bump();
      });
      slot.querySelector('#pl-sub-dly-p')?.addEventListener('click', () => {
        subDelaySec = Math.round((subDelaySec + 0.5) * 10) / 10; applySubDelay(); drawPanel(); bump();
      });
      slot.querySelector('#pl-sub-dly-0')?.addEventListener('click', () => {
        subDelaySec = 0; applySubDelay(); drawPanel(); bump();
      });
      slot.querySelectorAll('[data-rsub-lang]').forEach(b => b.onclick = () => {
        remoteSubLang = b.dataset.rsubLang; drawPanel(); bump();
      });
      slot.querySelector('#pl-rsub-search')?.addEventListener('click', async () => {
        remoteSubLoading = true; drawPanel();
        remoteSubResults = await API.searchRemoteSubtitles(item.Id, remoteSubLang);
        remoteSubLoading = false; drawPanel(); bump();
      });
      slot.querySelectorAll('[data-dl-rsub]').forEach(b => b.onclick = async () => {
        const sid = b.dataset.dlRsub;
        if (!sid) return;
        const curPos = Math.floor(vid.currentTime || startSec);
        toast(API.state.lang==='en'?'Downloading subtitle…':'Descargando subtítulo…');
        try {
          await API.downloadRemoteSubtitle(item.Id, sid);
          openPanel = null; drawPanel();
          toast(API.state.lang==='en'?'Subtitle added, reloading…':'Subtítulo añadido, recargando…');
          setTimeout(() => loadStream(curPos), 900);
        } catch (e) { toast('Error: ' + e.message); }
      });
      slot.querySelectorAll('[data-pl-src]').forEach(b => b.onclick = () => {
        selectedMediaSourceId = b.dataset.plSrc;
        const curPos = Math.floor(vid.currentTime || startSec);
        openPanel = null; drawPanel();
        loadStream(curPos);
      });
      slot.querySelectorAll('[data-sub-idx]').forEach(b => b.onclick = () => {
        const idx = Number(b.dataset.subIdx);
        activeSubIdx = idx;
        for (let i = 0; i < vid.textTracks.length; i++) vid.textTracks[i].mode = (i === idx ? 'showing' : 'disabled');
        const chosen = idx >= 0 ? plan?.subs?.[idx] : null;
        API.saveItemTrackPref(item.Id, item.SeriesId, {
          subDisabled: idx < 0,
          subStreamIdx: chosen?.index ?? -1,
          subLang: chosen?.lang || ''
        });
        openPanel = null; drawPanel(); bump();
      });
      slot.querySelectorAll('[data-chap-sec]').forEach(b => b.onclick = () => {
        vid.currentTime = Number(b.dataset.chapSec); openPanel = null; drawPanel(); bump();
      });
      slot.querySelectorAll('[data-sleep]').forEach(b => b.onclick = () => {
        const m = Number(b.dataset.sleep);
        clearTimeout(sleepTimer); sleepEnd = false;
        if (m === 0) sleepLabel = 'Off';
        else if (m === -1) { sleepEnd = true; sleepLabel = API.state.lang==='en'?'End':'Fin'; }
        else { sleepLabel = `${m}m`; sleepTimer = setTimeout(() => { vid.pause(); toast(API.state.lang==='en'?'Sleep timer ended':'Temporizador de apagado finalizado'); }, m * 60000); }
        document.getElementById('pl-sleep').textContent = `${t.sleep}: ${sleepLabel}`;
        openPanel = null; drawPanel(); bump();
      });
    };

    const cleanup = () => {
      clearInterval(activeProgressTimer);
      clearTimeout(hudTimeout);
      clearTimeout(sleepTimer);
      clearTimeout(volOsdTimer);
      clearTimeout(nextEpAutoTimer);
      activeSyncHandler = null;
      document.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('pagehide', onPageHide);
      if (plan) {
        API.saveItemTrackPref(item.Id, item.SeriesId, {
          audioIdx: selectedAudioIdx ?? plan.selectedAudioIndex ?? null,
          subDisabled: activeSubIdx < 0,
          subStreamIdx: activeSubIdx >= 0 ? (plan.subs?.[activeSubIdx]?.index ?? -1) : -1,
          subLang: activeSubIdx >= 0 ? (plan.subs?.[activeSubIdx]?.lang || '') : ''
        });
        API.reportStopped(item.Id, plan, Math.floor((vid.currentTime || 0) * 10000000));
      }
      if (activeHls) { activeHls.destroy(); activeHls = null; }
      window.removeEventListener('keydown', onKey);
      document.getElementById('pl-root')?.removeEventListener('wheel', onWheel);
      modalRoot.innerHTML = '';
      // Ensure closing playback returns to the title's detail page (or keeps parent Series if launched from it)
      const onThisItem = route.name === 'detail' && route.id === item?.Id;
      const onParentSeries = item?.Type === 'Episode' && item?.SeriesId && route.name === 'detail' && route.id === item.SeriesId;
      if (!document.hidden && item?.Id && !onThisItem && !onParentSeries) {
        go('detail', { id: item.Id });
      }
    };
    const onVisChange = () => { if (document.hidden && !vid.paused) cleanup(); };
    const onPageHide = () => cleanup();
    document.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('pagehide', onPageHide);
    // SyncPlay real-time command handler (Ver en grupo)
    activeSyncHandler = (data) => {
      if (!data || !vid) return;
      syncApplyingRemote = true;
      const cmd = data.Command;
      if (cmd === 'Pause') vid.pause();
      else if (cmd === 'Unpause' || cmd === 'Play') vid.play().catch(() => {});
      else if (cmd === 'Seek' && typeof data.PositionTicks === 'number') {
        const target = data.PositionTicks / 10000000;
        if (Math.abs((vid.currentTime || 0) - target) > 1.8) vid.currentTime = target;
      } else if (cmd === 'Stop') cleanup();
      setTimeout(() => { syncApplyingRemote = false; }, 350);
    };
    vid.addEventListener('play', () => { if (syncGroup && !syncApplyingRemote) API.syncPlayUnpause(); });
    vid.addEventListener('pause', () => { if (syncGroup && !syncApplyingRemote) API.syncPlayPause(); });
    vid.addEventListener('seeked', () => { if (syncGroup && !syncApplyingRemote) API.syncPlaySeek((vid.currentTime || 0) * 10000000); });

    const onWheel = (e) => {
      if (openPanel) return;
      e.preventDefault();
      vid.muted = false;
      vid.volume = Math.max(0, Math.min(1, (vid.volume ?? 1) + (e.deltaY < 0 ? 0.05 : -0.05)));
      showVolOsd();
    };
    document.getElementById('pl-root')?.addEventListener('wheel', onWheel, { passive: false });

    const onKey = (e) => {
      const seekEl = document.getElementById('pl-seek');
      const onSeek = document.activeElement === seekEl;
      if (e.key === 'Escape') {
        if (openPanel) { openPanel = null; drawPanel(); return; }
        if (showDiag) { showDiag = false; drawDiag(); return; }
        if (hudVis) { hudVis = false; hud.classList.add('hidden'); document.getElementById('pl-pause-slot').innerHTML = ''; return; }
        cleanup();
      } else if (e.key === ' ') { e.preventDefault(); vid.paused ? vid.play() : vid.pause(); bump(); }
      else if (e.key.toLowerCase() === 'm') { vid.muted = !vid.muted; showVolOsd(); }
      else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const step = e.repeat ? 30 : 15;
        vid.currentTime = Math.min(vid.duration || vid.currentTime + step, vid.currentTime + step);
        if (seekEl && vid.duration > 0) seekEl.value = (vid.currentTime / vid.duration) * 100;
        bump();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const step = e.repeat ? 30 : 15;
        vid.currentTime = Math.max(0, vid.currentTime - step);
        if (seekEl && vid.duration > 0) seekEl.value = (vid.currentTime / vid.duration) * 100;
        bump();
      } else if (e.key === 'ArrowUp' && !openPanel) {
        if (hudVis && seekEl && !onSeek) { e.preventDefault(); seekEl.focus(); bump(); }
        else { e.preventDefault(); vid.muted = false; vid.volume = Math.min(1, (vid.volume ?? 1) + 0.05); showVolOsd(); }
      } else if (e.key === 'ArrowDown' && !openPanel) {
        if (onSeek) { e.preventDefault(); document.getElementById('pl-pp')?.focus(); bump(); }
        else { e.preventDefault(); vid.muted = false; vid.volume = Math.max(0, (vid.volume ?? 1) - 0.05); showVolOsd(); }
      } else if (e.key.toLowerCase() === 'f') { document.fullscreenElement ? document.exitFullscreen() : document.getElementById('pl-root')?.requestFullscreen?.(); }
    };
    window.addEventListener('keydown', onKey);

    const drawDiag = () => {
      const slot = document.getElementById('pl-diag-slot');
      if (!showDiag || !plan) { slot.innerHTML = ''; return; }
      slot.innerHTML = `<div class="player-diag">
        <div class="eyebrow">DIAGNÓSTICO</div>
        <div>Modo: <strong>${esc(plan.method)}</strong></div>
        <div>Contenedor: ${esc(plan.source.Container?.toUpperCase() || '—')}</div>
        <div>Bitrate: ${plan.source.Bitrate ? (plan.source.Bitrate/1e6).toFixed(1) + ' Mbps' : '—'}</div>
        <div>Tamaño: ${plan.source.Size ? (plan.source.Size/1073741824).toFixed(1) + ' GB' : '—'}</div>
      </div>`;
    };

    const loadStream = async (overrideStartSec = startSec) => {
      if (activeHls) { activeHls.destroy(); activeHls = null; }
      loader.style.display = 'grid';
      try {
        plan = await API.getPlaybackPlan(item.Id, overrideStartSec * 10000000, forceTranscode, selectedMediaSourceId, selectedAudioIdx);
        document.getElementById('pl-mode').textContent = plan.method === 'Direct Play' ? 'Direct Play' : 'HLS';
        let defaultSubIdx = -1;
        if (preferSubs && plan.subs.length) {
          const isEs = (s) => /^(es|spa|esp)/i.test(s.lang || '') || /español|espanol|spanish|castellano|latino/i.test(s.label || '');
          defaultSubIdx = plan.subs.findIndex(s => !s.isForced && isEs(s));
          if (defaultSubIdx < 0) defaultSubIdx = plan.subs.findIndex(s => !s.isForced);
          if (defaultSubIdx < 0) defaultSubIdx = 0;
        } else if (savedPref && !savedPref.subDisabled && plan.subs.length) {
          defaultSubIdx = plan.subs.findIndex(s => s.index === savedPref.subStreamIdx);
          if (defaultSubIdx < 0 && savedPref.subLang) {
            defaultSubIdx = plan.subs.findIndex(s => !s.isForced && (s.lang || '').toLowerCase().startsWith(savedPref.subLang.toLowerCase().slice(0, 2)));
          }
        }
        activeSubIdx = defaultSubIdx;
        vid.innerHTML = plan.subs.map((s, i) => `<track kind="subtitles" srclang="${esc(s.lang)}" label="${esc(s.label)}" src="${esc(s.url)}" ${i === defaultSubIdx ? 'default' : ''}>`).join('');
        if (plan.isHls && window.Hls && Hls.isSupported()) {
          activeHls = new Hls();
          activeHls.loadSource(plan.url);
          activeHls.attachMedia(vid);
        } else {
          vid.src = plan.url;
        }
        if (!plan.isHls && overrideStartSec > 5) vid.currentTime = overrideStartSec;
        vid.play().catch(() => {});
        API.reportStart(item.Id, plan, overrideStartSec * 10000000);
        clearInterval(activeProgressTimer);
        activeProgressTimer = setInterval(() => {
          if (plan) API.reportProgress(item.Id, plan, Math.floor((vid.currentTime || 0) * 10000000), vid.paused);
        }, 15000);
      } catch (e) { loader.style.display = 'none'; toast('Error reproducción: ' + e.message); }
    };

    vid.onwaiting = () => { loader.style.display = 'grid'; };
    vid.oncanplay = () => { loader.style.display = 'none'; };
    vid.onplaying = () => { loader.style.display = 'none'; };
    vid.onended = () => {
      if (sleepEnd) { toast(API.state.lang==='en'?'Sleep timer ended':'Temporizador de apagado finalizado'); cleanup(); return; }
      if (nextEp && !nextEpDismissed && creditsSec > 0) { const n = nextEp; cleanup(); openPlayer(n, null, false); return; }
      cleanup();
    };
    vid.onclick = () => {
      if (openPanel) { openPanel = null; drawPanel(); return; }
      hudVis = !hudVis;
      hud.classList.toggle('hidden', !hudVis);
      if (hudVis) bump(); else { clearTimeout(hudTimeout); document.getElementById('pl-pause-slot').innerHTML = ''; }
    };
    vid.ontimeupdate = () => {
      const dur = vid.duration || 0, cur = vid.currentTime || 0;
      document.getElementById('pl-cur').textContent = API.fmtDurSec(cur);
      if (dur > 0) {
        document.getElementById('pl-seek').value = (cur / dur) * 100;
        const rem = dur - cur;
        const remM = Math.max(1, Math.floor(rem / 60));
        document.getElementById('pl-rem').textContent = `-${API.fmtDurSec(rem)} · ${t.endsAt} ${API.fmtEndsAt(remM)}`;
        const nextSlot = document.getElementById('pl-next-slot');
        if (nextSlot && nextEp && !nextEpDismissed && creditsSec > 0 && rem <= creditsSec && rem > 1) {
          if (!nextSlot.innerHTML) {
            nextSlot.innerHTML = `<div class="next-ep-overlay">
              <div class="eyebrow">${esc(t.nextEpisode.toUpperCase())}</div>
              <div style="font-weight:700;font-size:14px">T${nextEp.ParentIndexNumber||1}·E${nextEp.IndexNumber||1} — ${esc(nextEp.Name)}</div>
              <div style="display:flex;gap:8px">
                <button class="btn primary" id="pl-next-go">▶ ${esc(t.play)}</button>
                <button class="btn" id="pl-next-x">${esc(t.close)}</button>
              </div>
            </div>`;
            document.getElementById('pl-next-go')?.addEventListener('click', () => { const n = nextEp; cleanup(); openPlayer(n, null, false); });
            document.getElementById('pl-next-x')?.addEventListener('click', () => { nextEpDismissed = true; nextSlot.innerHTML = ''; });
          }
        }
      }
    };
    vid.onplay = () => { document.getElementById('pl-pp').textContent = '❚❚ ' + t.pause; document.getElementById('pl-pause-slot').innerHTML = ''; bump(); };
    vid.onpause = () => {
      document.getElementById('pl-pp').textContent = '▶ ' + t.play;
      const dur = vid.duration || 0, cur = vid.currentTime || 0;
      const remM = Math.max(1, Math.floor((dur - cur) / 60));
      const castHtml = pauseCast.length ? `<div class="pause-cast-row">${pauseCast.map(p => {
        const img = API.personImg(p.id, p.tag);
        const alsoSeen = (seenByPerson.get(p.id) || [])[0];
        return `<div class="pause-cast-item" data-pause-person="${esc(p.id)}" data-pause-name="${esc(p.name)}">${img ? `<img src="${esc(img)}">` : '<span class="pause-cast-ph">●</span>'}<span class="pause-cast-name">${esc(p.name)}</span>${alsoSeen ? `<span class="pause-seen-chip" title="${esc(alsoSeen.name)}">${esc(API.state.lang==='en'?'Also: ':'También: ')}${esc(alsoSeen.name)}${alsoSeen.year ? ` (${alsoSeen.year})` : ''}</span>` : ''}</div>`;
      }).join('')}</div>` : '';
      const slot = document.getElementById('pl-pause-slot');
      slot.innerHTML = hudVis ? `<div class="player-pause-card">
        <div class="eyebrow">${esc(t.paused)}</div>
        <h3 style="margin:6px 0">${esc(item.Name)}</h3>
        <div style="font-size:12px;color:var(--accent-focus);margin-bottom:6px">${esc([item.ProductionYear, API.countryEs(item.ProductionLocations?.[0]), dur ? `${remM} min rest. · ${t.endsAt} ${API.fmtEndsAt(remM)}` : ''].filter(Boolean).join(' · '))}</div>
        <div style="font-size:13px;color:var(--text-sec)">${esc((item.Taglines?.[0] || item.Overview || '').slice(0, 180))}</div>
        ${castHtml}
      </div>` : '';
      slot.querySelectorAll('[data-pause-person]').forEach(el => el.onclick = () => {
        const pid = el.dataset.pausePerson, pname = el.dataset.pauseName;
        cleanup();
        go('person', { id: pid, personName: pname });
      });
    };
    vid.onerror = () => { if (!forceTranscode) { forceTranscode = true; toast('Reintentando en modo HLS…'); loadStream(); } };

    document.getElementById('pl-root').onmousemove = bump;
    document.getElementById('pl-exit').onclick = cleanup;
    document.getElementById('pl-series')?.addEventListener('click', () => { const sid = item.SeriesId; cleanup(); if (sid) go('detail', { id: sid }); });
    document.getElementById('pl-pp').onclick = () => { vid.paused ? vid.play() : vid.pause(); bump(); };
    document.getElementById('pl-rw').onclick = () => { vid.currentTime = Math.max(0, vid.currentTime - 15); bump(); };
    document.getElementById('pl-ff').onclick = () => { vid.currentTime += 30; bump(); };
    document.getElementById('pl-mute')?.addEventListener('click', () => { vid.muted = !vid.muted; showVolOsd(); bump(); });
    document.getElementById('pl-audio')?.addEventListener('click', () => { openPanel = openPanel === 'audio' ? null : 'audio'; drawPanel(); bump(); });
    document.getElementById('pl-subs').onclick = () => { openPanel = openPanel === 'subs' ? null : 'subs'; drawPanel(); bump(); };
    document.getElementById('pl-chap')?.addEventListener('click', () => { openPanel = openPanel === 'chap' ? null : 'chap'; drawPanel(); bump(); });
    document.getElementById('pl-sleep').onclick = () => { openPanel = openPanel === 'sleep' ? null : 'sleep'; drawPanel(); bump(); };
    document.getElementById('pl-speed').onclick = () => {
      const i = (speeds.indexOf(vid.playbackRate) + 1) % speeds.length;
      vid.playbackRate = speeds[i];
      document.getElementById('pl-speed').textContent = `${speeds[i]}x`;
      bump();
    };
    document.getElementById('pl-aspect').onclick = () => {
      aspectMode = aspectMode === 'contain' ? 'fill' : aspectMode === 'fill' ? 'cover' : 'contain';
      vid.style.objectFit = aspectMode;
      document.getElementById('pl-aspect').textContent = aspectMode === 'contain' ? 'Fit' : aspectMode === 'fill' ? 'Fill' : 'Zoom';
      bump();
    };
    document.getElementById('pl-fs').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.getElementById('pl-root')?.requestFullscreen?.();
    document.getElementById('pl-info').onclick = () => { showDiag = !showDiag; drawDiag(); bump(); };
    document.getElementById('pl-ver')?.addEventListener('click', () => { openPanel = openPanel === 'version' ? null : 'version'; drawPanel(); bump(); });
    document.getElementById('pl-cast')?.addEventListener('click', () => {
      if (vid.remote && typeof vid.remote.prompt === 'function') {
        vid.remote.prompt().catch(() => {
          toast(API.state.lang === 'en'
            ? 'No Cast device found (same Wi-Fi required)'
            : 'No se encontró ningún Chromecast en esta red Wi-Fi');
        });
      } else {
        toast(API.state.lang === 'en'
          ? 'Open in Chrome/Edge to cast to Chromecast'
          : 'Usa Chrome/Edge para emitir por Chromecast');
      }
      bump();
    });
    document.getElementById('pl-mode').onclick = () => { forceTranscode = !forceTranscode; loadStream(); };
    const getTrickplayMeta = () => {
      const tpRoot = item.Trickplay || plan?.source?.Trickplay;
      if (!tpRoot) return null;
      const msKey = (selectedMediaSourceId && tpRoot[selectedMediaSourceId]) ? selectedMediaSourceId : Object.keys(tpRoot)[0];
      const byWidth = msKey ? tpRoot[msKey] : null;
      if (!byWidth) return null;
      const widths = Object.keys(byWidth).map(Number).filter(n => !isNaN(n)).sort((a, b) => a - b);
      const w = widths.find(x => x >= 240) || widths[widths.length - 1];
      return w ? { width: w, info: byWidth[w] || byWidth[String(w)], msId: msKey } : null;
    };
    const updateTrickplayPreview = (pct) => {
      const box = document.getElementById('pl-trickplay');
      const tile = document.getElementById('pl-tp-tile');
      const tm = document.getElementById('pl-tp-time');
      if (!box || !tile || !tm || !vid.duration) return;
      const sec = Math.max(0, Math.min(vid.duration, (pct / 100) * vid.duration));
      tm.textContent = API.fmtDurSec(sec);
      const clampedLeft = Math.max(10, Math.min(90, pct));
      box.style.left = `${clampedLeft}%`;
      const meta = getTrickplayMeta();
      if (!meta?.info?.Interval) { tile.style.display = 'none'; box.style.display = 'flex'; return; }
      const { Width, Height, TileWidth, TileHeight, Interval } = meta.info;
      const tw = TileWidth || 10, th = TileHeight || 10;
      const frameIdx = Math.max(0, Math.floor((sec * 1000) / Interval));
      const perSheet = tw * th;
      const sheetIdx = Math.floor(frameIdx / perSheet);
      const inSheet = frameIdx % perSheet;
      const col = inSheet % tw, row = Math.floor(inSheet / tw);
      const scale = Math.min(1, 200 / (Width || 320));
      const dw = Math.round((Width || 320) * scale), dh = Math.round((Height || 180) * scale);
      tile.style.display = 'block';
      tile.style.width = `${dw}px`;
      tile.style.height = `${dh}px`;
      tile.style.backgroundImage = `url("${API.trickplayTileUrl(item.Id, meta.width, sheetIdx, meta.msId)}")`;
      tile.style.backgroundSize = `${dw * tw}px ${dh * th}px`;
      tile.style.backgroundPosition = `-${col * dw}px -${row * dh}px`;
      box.style.display = 'flex';
    };
    const seekEl = document.getElementById('pl-seek');
    let tpHideTimer = null;
    seekEl.oninput = (e) => {
      const pct = Number(e.target.value);
      if (vid.duration) vid.currentTime = (pct / 100) * vid.duration;
      updateTrickplayPreview(pct);
      clearTimeout(tpHideTimer);
      tpHideTimer = setTimeout(() => { const b = document.getElementById('pl-trickplay'); if (b) b.style.display = 'none'; }, 1200);
      bump();
    };
    seekEl.onmousemove = (e) => {
      const r = seekEl.getBoundingClientRect();
      if (!r.width || !vid.duration) return;
      const pct = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
      updateTrickplayPreview(pct);
    };
    seekEl.onmouseleave = () => { const b = document.getElementById('pl-trickplay'); if (b) b.style.display = 'none'; };
    vid.addEventListener('loadedmetadata', () => { applyCueSize(subSize, subBottomPct); });
    loadStream();
    bump();
  }

  // ---- Screensaver ----
  async function openScreensaver() {
    if (document.getElementById('pl-root')) return;
    const items = ((await API.getItems({ IncludeItemTypes: 'Movie', SortBy: 'Random', Limit: 40 })).Items || []).filter(m => m.BackdropImageTags?.length);
    if (!items.length) return toast('No hay fondos disponibles');
    let idx = 0;
    const draw = () => {
      const m = items[idx % items.length];
      modalRoot.innerHTML = `<div class="screensaver" id="ss-ov">
        <img src="${esc(API.backdropImg(m, 1920))}" alt="${esc(m.Name)}">
        <div class="screensaver-scrim"></div>
        <div class="screensaver-meta">
          <h1>${esc(m.Name)}</h1>
          <div style="color:var(--text-sec);font-size:15px">${esc([m.People?.find(p=>p.Type==='Director')?.Name, m.ProductionYear, API.countryEs(m.ProductionLocations?.[0])].filter(Boolean).join(' · '))} ${m.CommunityRating ? `<span class="rating-star">★ ${m.CommunityRating.toFixed(1)}</span>` : ''}</div>
        </div>
      </div>`;
      document.getElementById('ss-ov').onclick = () => { clearInterval(globalSsTimer); globalSsTimer = null; modalRoot.innerHTML = ''; };
    };
    clearInterval(globalSsTimer);
    globalSsTimer = setInterval(() => { idx = (idx + 1) % items.length; draw(); }, 12000);
    draw();
  }

  // ---- Optional standalone Elementum section (separate from Jellyfin) ----
  function renderElementum(view) {
    const lang = API.state.lang === 'en' ? 'en' : 'es';
    let tab = 'discover', filter = 'movies_popular', searchType = 'movie', query = '';
    let listItems = [], queueTimer = null, scrollObserver = null;
    let curPage = 1, totalPages = 0, hasMore = false, loadingMore = false, reqGen = 0;

    const disconnectScroll = () => {
      if (scrollObserver) { scrollObserver.disconnect(); scrollObserver = null; }
    };

    const appendCards = (gridEl, newItems) => {
      if (!gridEl || !newItems.length) return;
      const frag = document.createDocumentFragment();
      newItems.forEach(item => {
        const tmp = document.createElement('div');
        tmp.innerHTML = cardHtml(item);
        const card = tmp.firstElementChild;
        if (card) {
          card.onclick = () => openElDetail(listItems[Number(card.dataset.elIdx)]);
          frag.appendChild(card);
        }
      });
      gridEl.appendChild(frag);
    };

    const bindInfiniteScroll = (gridId, sentinelId, fetchNextPage) => {
      disconnectScroll();
      const sentinel = document.getElementById(sentinelId);
      const gridEl = document.getElementById(gridId);
      if (!sentinel || !gridEl) return;

      const updateFooter = () => {
        if (!document.body.contains(sentinel)) { disconnectScroll(); return; }
        if (loadingMore) {
          sentinel.innerHTML = loaderHtml(lang === 'en' ? `Loading page ${curPage + 1}…` : `Cargando página ${curPage + 1}…`);
        } else if (hasMore) {
          sentinel.innerHTML = `<button class="btn" id="${sentinelId}-more">${lang === 'en' ? 'Load more' : 'Cargar más'}</button>`;
          const btn = document.getElementById(`${sentinelId}-more`);
          if (btn) btn.onclick = () => loadNext();
        } else if (totalPages > 1 && listItems.length) {
          sentinel.innerHTML = `<span style="font-size:12px;color:var(--text-muted)">${lang === 'en' ? `Page ${curPage} of ${totalPages} · ${listItems.length} titles` : `Página ${curPage} de ${totalPages} · ${listItems.length} títulos`}</span>`;
        } else {
          sentinel.innerHTML = '';
        }
      };

      const loadNext = async () => {
        if (!hasMore || loadingMore || route.name !== 'elementum') return;
        const gen = reqGen;
        loadingMore = true;
        updateFooter();
        try {
          const res = await fetchNextPage(curPage + 1);
          if (gen !== reqGen || !document.body.contains(gridEl)) return;
          const existing = new Set(listItems.map(x => `${x.type}-${x.tmdbId}`));
          const added = res.items.filter(x => {
            const k = `${x.type}-${x.tmdbId}`;
            if (existing.has(k)) return false;
            existing.add(k);
            return true;
          }).map(x => {
            const obj = Object.assign({}, x, { _i: listItems.length });
            listItems.push(obj);
            return obj;
          });
          curPage = res.page;
          totalPages = res.totalPages;
          hasMore = res.hasMore && added.length > 0;
          appendCards(gridEl, added);
        } catch (_) {
          if (gen === reqGen) hasMore = false;
        } finally {
          if (gen === reqGen) {
            loadingMore = false;
            updateFooter();
          }
        }
      };

      updateFooter();
      if ('IntersectionObserver' in window && hasMore) {
        scrollObserver = new IntersectionObserver((entries) => {
          if (entries.some(e => e.isIntersecting)) loadNext();
        }, { rootMargin: '420px 0px' });
        scrollObserver.observe(sentinel);
      }
    };

    const cardHtml = (m) => `<div class="poster-card" data-el-idx="${esc(m._i)}">
      <div class="poster-frame">
        ${m.posterUrl ? `<img loading="lazy" src="${esc(m.posterUrl)}" alt="${esc(m.title)}">` : `<div class="poster-placeholder">${esc(m.title)}</div>`}
      </div>
      <div class="card-title">${esc(m.title)}</div>
      <div class="card-meta"><span>${m.year || ''}</span>${m.rating ? `<span class="rating-star">★ ${m.rating.toFixed(1)}</span>` : ''}</div>
    </div>`;

    const openElDetail = async (item) => {
      let seasons = [], episodes = [], curS = 1, curE = 1;
      const drawModal = (streams = null, loading = false, err = '') => {
        const isFav = API.isElementumFavorite(item.type, item.tmdbId);
        modalRoot.innerHTML = `<div class="overlay" id="el-ov"><div class="modal" onclick="event.stopPropagation()">
          <div style="display:flex;gap:16px;align-items:flex-start">
            ${item.posterUrl ? `<img src="${esc(item.posterUrl)}" style="width:88px;aspect-ratio:2/3;object-fit:cover;border-radius:6px">` : ''}
            <div style="flex:1;min-width:0">
              <h2 style="margin:0">${esc(item.title)}</h2>
              <div style="font-size:13px;color:var(--text-sec);margin:4px 0">${[item.year, item.rating ? '★ ' + item.rating.toFixed(1) : ''].filter(Boolean).join(' · ')}</div>
              <div style="font-size:13px;color:var(--text-sec)">${esc((item.overview || '').slice(0, 260))}</div>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px">
              <button class="btn" id="el-close">✕</button>
              <button class="btn ${isFav?'primary':''}" id="el-fav">${isFav ? '♥ Favorito' : '♡ Favorito'}</button>
            </div>
          </div>
          ${seasons.length ? `<div class="chips">${seasons.map(sn => `<button class="chip ${sn===curS?'active':''}" data-es="${sn}">T${sn}</button>`).join('')}</div>` : ''}
          ${episodes.length ? `<div class="chips">${episodes.map(ep => `<button class="chip ${ep.episode===curE?'active':''}" data-ee="${ep.episode}">E${ep.episode} · ${esc(ep.title.slice(0,18))}</button>`).join('')}</div>` : ''}
          <div class="eyebrow">${lang==='en'?'AVAILABLE STREAMS':'FUENTES DISPONIBLES'}</div>
          ${loading ? loaderHtml(lang==='en'?'Querying Elementum…':'Consultando Elementum…') : err ? `<div class="error-text">${esc(err)}</div>` : !streams?.length ? `<div style="color:var(--text-sec)">${lang==='en'?'No streams returned.':'Sin fuentes.'}</div>` : `<div style="display:flex;flex-direction:column;gap:8px">${streams.map((st, idx) => `<button class="btn" data-st="${idx}" style="justify-content:space-between;text-align:left;white-space:normal">
            <span style="flex:1;min-width:0"><strong>${esc(st.name || 'Stream')}</strong><br><small style="color:var(--accent)">${esc([st.resolution, st.rip, st.codec, st.audio, st.language, st.provider].filter(Boolean).join(' · '))}</small></span>
            <span style="font-size:12px;color:var(--text-sec)">${st.size_bytes ? (st.size_bytes/1073741824).toFixed(2)+' GB' : ''}<br>S:${st.seeds||0} P:${st.peers||0}</span>
          </button>`).join('')}</div>`}
        </div></div>`;
        document.getElementById('el-ov').onclick = () => modalRoot.innerHTML = '';
        document.getElementById('el-close').onclick = () => modalRoot.innerHTML = '';
        document.getElementById('el-fav').onclick = () => { API.toggleElementumFavorite(item); drawModal(streams, loading, err); if (tab === 'favorites') paint(); };
        modalRoot.querySelectorAll('[data-es]').forEach(b => b.onclick = async () => {
          curS = Number(b.dataset.es);
          episodes = await API.elSeasonEpisodes(item.tmdbId, curS, lang).catch(() => []);
          curE = episodes[0]?.episode || 1;
          fetchStreams();
        });
        modalRoot.querySelectorAll('[data-ee]').forEach(b => b.onclick = () => { curE = Number(b.dataset.ee); fetchStreams(); });
        modalRoot.querySelectorAll('[data-st]').forEach(b => b.onclick = () => {
          const st = streams[Number(b.dataset.st)];
          if (st?.uri) openElementumPlayer(item, st.uri, curS, curE);
        });
      };
      const fetchStreams = async () => {
        drawModal(null, true);
        try {
          const streams = await API.elStreams(item.type, item.tmdbId, curS, curE);
          drawModal(streams, false);
        } catch (e) { drawModal([], false, e.message); }
      };
      if (item.type === 'show') {
        drawModal(null, true);
        seasons = await API.elShowSeasons(item.tmdbId, lang).catch(() => [1]);
        curS = seasons[0] || 1;
        episodes = await API.elSeasonEpisodes(item.tmdbId, curS, lang).catch(() => []);
        curE = episodes[0]?.episode || 1;
      }
      fetchStreams();
    };

    const paint = async (bodyHtml = null) => {
      clearInterval(queueTimer);
      disconnectScroll();
      view.innerHTML = `<div class="page-pad" style="display:flex;flex-direction:column;gap:14px">
        <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:14px;flex-wrap:wrap">
          <div><div class="eyebrow">${lang==='en'?'EXTERNAL SERVER':'SERVIDOR EXTERNO'}</div><h1 style="margin:4px 0 0">Elementum</h1></div>
          <div class="chips wrap">
            <button class="chip ${tab==='discover'?'active':''}" data-etab="discover">${lang==='en'?'Discover':'Descubrir'}</button>
            <button class="chip ${tab==='search'?'active':''}" data-etab="search">${lang==='en'?'Search':'Buscar'}</button>
            <button class="chip ${tab==='favorites'?'active':''}" data-etab="favorites">${lang==='en'?'Favorites':'Favoritos'}</button>
            <button class="chip ${tab==='queue'?'active':''}" data-etab="queue">${lang==='en'?'Queue':'Cola'}</button>
          </div>
        </div>
        <div id="el-body">${bodyHtml ?? loaderHtml()}</div>
      </div>`;
      view.querySelectorAll('[data-etab]').forEach(b => b.onclick = () => { tab = b.dataset.etab; loadTab(); });

      const body = document.getElementById('el-body');
      if (tab === 'discover' && bodyHtml === null) {
        const filters = [['movies_popular','Películas populares'],['movies_trending','Tendencias'],['movies_top','Mejor valoradas'],['movies_docs','Documentales'],['shows_popular','Series populares'],['shows_on_air','En emisión'],['shows_docs','Docuseries']];
        const [media, list, genre] = filter === 'movies_trending' ? ['movies','trending',null] : filter === 'movies_top' ? ['movies','top_rated',null] : filter === 'movies_docs' ? ['movies','by_genre',99] : filter === 'shows_popular' ? ['shows','popular',null] : filter === 'shows_on_air' ? ['shows','on_the_air',null] : filter === 'shows_docs' ? ['shows','by_genre',99] : ['movies','popular',null];
        const gen = ++reqGen;
        curPage = 1; totalPages = 0; hasMore = false; loadingMore = false;
        try {
          const pageRes = await API.elListPage(media, list, lang, 1, 28, genre);
          if (gen !== reqGen || route.name !== 'elementum') return;
          listItems = pageRes.items.map((x, i) => Object.assign({}, x, { _i: i }));
          curPage = pageRes.page; totalPages = pageRes.totalPages; hasMore = pageRes.hasMore;
          body.innerHTML = `<div class="chips wrap" style="margin-bottom:12px">${filters.map(([k,l]) => `<button class="chip ${filter===k?'active':''}" data-ef="${k}">${l}</button>`).join('')}</div><div id="el-grid" class="grid" style="padding:0">${listItems.map(cardHtml).join('')}</div><div id="el-sentinel" style="display:flex;justify-content:center;padding:24px 0"></div>`;
          body.querySelectorAll('[data-ef]').forEach(b => b.onclick = () => { filter = b.dataset.ef; paint(); });
          body.querySelectorAll('[data-el-idx]').forEach(el => el.onclick = () => openElDetail(listItems[Number(el.dataset.elIdx)]));
          bindInfiniteScroll('el-grid', 'el-sentinel', (p) => API.elListPage(media, list, lang, p, 28, genre));
        } catch (e) { if (gen === reqGen) body.innerHTML = `<div class="error-text">${esc(e.message)}</div>`; }
      } else if (tab === 'search') {
        body.innerHTML = `<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px">
          <input id="el-q" class="input" style="flex:1;min-width:200px" value="${esc(query)}" placeholder="${lang==='en'?'Search title…':'Buscar título…'}">
          <button class="chip ${searchType==='movie'?'active':''}" data-et="movie">Películas</button>
          <button class="chip ${searchType==='show'?'active':''}" data-et="show">Series</button>
          <button class="btn primary" id="el-go">${lang==='en'?'Search':'Buscar'}</button>
        </div><div id="el-res" class="grid" style="padding:0">${listItems.map(cardHtml).join('')}</div><div id="el-s-sentinel" style="display:flex;justify-content:center;padding:24px 0"></div>`;
        const doS = async () => {
          query = document.getElementById('el-q').value.trim();
          if (query.length < 2) return;
          const gen = ++reqGen;
          curPage = 1; totalPages = 0; hasMore = false; loadingMore = false;
          disconnectScroll();
          document.getElementById('el-res').innerHTML = loaderHtml();
          document.getElementById('el-s-sentinel').innerHTML = '';
          try {
            const pageRes = await API.elSearchPage(query, searchType, lang, 1);
            if (gen !== reqGen || route.name !== 'elementum') return;
            listItems = pageRes.items.map((x, i) => Object.assign({}, x, { _i: i }));
            curPage = pageRes.page; totalPages = pageRes.totalPages; hasMore = pageRes.hasMore;
            document.getElementById('el-res').innerHTML = listItems.map(cardHtml).join('');
            document.getElementById('el-res').querySelectorAll('[data-el-idx]').forEach(el => el.onclick = () => openElDetail(listItems[Number(el.dataset.elIdx)]));
            bindInfiniteScroll('el-res', 'el-s-sentinel', (p) => API.elSearchPage(query, searchType, lang, p));
          } catch (e) { if (gen === reqGen) document.getElementById('el-res').innerHTML = `<div class="error-text">${esc(e.message)}</div>`; }
        };
        document.getElementById('el-go').onclick = doS;
        document.getElementById('el-q').onkeydown = e => { if (e.key === 'Enter') doS(); };
        body.querySelectorAll('[data-et]').forEach(b => b.onclick = () => { searchType = b.dataset.et; paint(''); doS(); });
        document.getElementById('el-res').querySelectorAll('[data-el-idx]').forEach(el => el.onclick = () => openElDetail(listItems[Number(el.dataset.elIdx)]));
        if (hasMore && query.length >= 2) bindInfiniteScroll('el-res', 'el-s-sentinel', (p) => API.elSearchPage(query, searchType, lang, p));
      } else if (tab === 'favorites') {
        listItems = (API.state.elementumFavorites || []).map((x, i) => Object.assign({}, x, { _i: i }));
        body.innerHTML = listItems.length ? `<div class="grid" style="padding:0">${listItems.map(cardHtml).join('')}</div>` : `<div style="color:var(--text-sec)">${lang==='en'?'No Elementum favorites yet.':'Aún no tienes favoritos en Elementum.'}</div>`;
        body.querySelectorAll('[data-el-idx]').forEach(el => el.onclick = () => openElDetail(listItems[Number(el.dataset.elIdx)]));
      } else if (tab === 'queue') {
        const loadQ = async () => {
          try {
            const list = await API.elTorrents();
            body.innerHTML = list.length ? `<div style="display:flex;flex-direction:column;gap:10px">${list.map(t => {
              const p = t.progress <= 1 && t.progress > 0 ? t.progress * 100 : (t.progress || 0);
              const h = t.info_hash || t.id;
              const paused = /pause/i.test(t.status || t.state || '');
              return `<div class="card-panel" style="max-width:none"><div style="display:flex;justify-content:space-between"><strong>${esc(t.name)}</strong><span style="color:var(--accent)">${p.toFixed(1)}%</span></div>
                <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100,p)}%"></div></div>
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:12px;color:var(--text-sec)">
                  <span>S:${t.seeds||0} P:${t.peers||0}</span>
                  <div style="display:flex;gap:8px"><button class="btn" data-tp="${esc(h)}" data-act="${paused?'resume':'pause'}">${paused?'Reanudar':'Pausar'}</button><button class="btn" data-tp="${esc(h)}" data-act="del">Eliminar</button></div>
                </div></div>`;
            }).join('')}</div>` : `<div style="color:var(--text-sec)">Cola vacía.</div>`;
            body.querySelectorAll('[data-tp]').forEach(b => b.onclick = async () => {
              const h = b.dataset.tp, a = b.dataset.act;
              if (a === 'pause') await API.elPauseTorrent(h).catch(()=>{});
              else if (a === 'resume') await API.elResumeTorrent(h).catch(()=>{});
              else await API.elDeleteTorrent(h).catch(()=>{});
              loadQ();
            });
          } catch (e) { body.innerHTML = `<div class="error-text">${esc(e.message)}</div>`; }
        };
        loadQ();
        clearInterval(globalElQueueTimer);
        queueTimer = setInterval(() => { if (route.name === 'elementum' && tab === 'queue') loadQ(); else { clearInterval(queueTimer); clearInterval(globalElQueueTimer); } }, 4000);
        globalElQueueTimer = queueTimer;
      }
    };
    const loadTab = () => { if (tab === 'search') paint(''); else paint(null); };
    loadTab();
    if (pendingElItem) {
      const target = pendingElItem;
      pendingElItem = null;
      setTimeout(() => { try { openElDetail(target); } catch {} }, 40);
    }
  }

  async function openElementumPlayer(item, uri, season, episode) {
    let sid = null, pollTimer = null, progTimer = null, subSize = applyCueSize(API.state.subtitleSize || 22), aspectMode = 'contain';
    modalRoot.innerHTML = `<div class="player-overlay" id="elp-root">
      <video id="elp-vid" playsinline controls style="display:none;width:100%;height:100%"></video>
      <div id="elp-load" class="loader-wrap" style="position:fixed;inset:0;z-index:205">${reelSvg(56)}<div id="elp-msg">Resolviendo metadatos…</div><button class="btn" id="elp-cancel">← Salir</button></div>
      <div id="elp-bar" style="position:fixed;top:14px;right:14px;z-index:215;display:none;gap:8px;align-items:center">
        <button class="btn" id="elp-sub-dec">A-</button><button class="btn" id="elp-sub-inc">A+</button>
        <button class="btn" id="elp-asp">Fit</button>
        <button class="btn" id="elp-exit">← Salir</button>
      </div>
    </div>`;
    const vid = document.getElementById('elp-vid');
    const cleanup = () => {
      clearInterval(pollTimer); clearInterval(progTimer);
      window.removeEventListener('pagehide', cleanup);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('keydown', onK);
      if (sid) API.elStopPlayback(sid);
      modalRoot.innerHTML = '';
    };
    const onVis = () => { if (document.hidden) cleanup(); };
    const onK = (e) => {
      if (e.key === 'Escape') cleanup();
      else if (e.key === ' ') { e.preventDefault(); vid.paused ? vid.play() : vid.pause(); }
      else if (e.key.toLowerCase() === 'm') { vid.muted = !vid.muted; toast(vid.muted ? '🔇 Silencio' : `🔊 ${Math.round(vid.volume*100)}%`); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); const step = e.repeat ? 30 : 15; vid.currentTime = Math.min(vid.duration || vid.currentTime + step, vid.currentTime + step); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); const step = e.repeat ? 30 : 15; vid.currentTime = Math.max(0, vid.currentTime - step); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); vid.muted = false; vid.volume = Math.min(1, (vid.volume ?? 1) + 0.05); toast(`🔊 ${Math.round(vid.volume*100)}%`); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); vid.muted = false; vid.volume = Math.max(0, (vid.volume ?? 1) - 0.05); toast(`🔊 ${Math.round(vid.volume*100)}%`); }
    };
    window.addEventListener('pagehide', cleanup);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('keydown', onK);
    document.getElementById('elp-cancel').onclick = cleanup;
    document.getElementById('elp-exit').onclick = cleanup;
    document.getElementById('elp-sub-dec').onclick = () => { subSize = applyCueSize(subSize - 2); API.updateSettings({ subtitleSize: subSize }); };
    document.getElementById('elp-sub-inc').onclick = () => { subSize = applyCueSize(subSize + 2); API.updateSettings({ subtitleSize: subSize }); };
    document.getElementById('elp-asp').onclick = () => {
      aspectMode = aspectMode === 'contain' ? 'fill' : aspectMode === 'fill' ? 'cover' : 'contain';
      vid.style.objectFit = aspectMode;
      document.getElementById('elp-asp').textContent = aspectMode === 'contain' ? 'Fit' : aspectMode === 'fill' ? 'Fill' : 'Zoom';
    };

    try {
      const s = await API.elStartPlayback({ uri, type: item.type === 'show' ? 'episode' : 'movie', tmdb_id: item.tmdbId, season, episode });
      sid = s.id;
      const poll = async () => {
        try {
          const cur = await API.elPollPlayback(sid);
          const msg = document.getElementById('elp-msg');
          if (cur.state === 'buffering' && msg) msg.textContent = `Buffer ${Math.round(cur.buffer_progress||0)}% · S:${cur.seeds||0} P:${cur.peers||0}`;
          else if (cur.state === 'ready' && cur.stream_url) {
            clearInterval(pollTimer);
            const url = /^https?:\/\//.test(cur.stream_url) ? cur.stream_url : API.elementumBase() + cur.stream_url;
            document.getElementById('elp-load').style.display = 'none';
            document.getElementById('elp-bar').style.display = 'flex';
            vid.style.display = 'block';
            vid.src = url;
            if (cur.resume_s > 5) vid.currentTime = cur.resume_s;
            vid.play().catch(()=>{});
            progTimer = setInterval(() => {
              if (sid) API.elProgressPlayback(sid, vid.currentTime || 0, vid.duration || 0, vid.paused).catch(()=>{});
            }, 10000);
          } else if (cur.state === 'error') { clearInterval(pollTimer); if (msg) msg.textContent = cur.error || 'Error'; }
        } catch {}
      };
      pollTimer = setInterval(poll, 1000);
      poll();
    } catch (e) { document.getElementById('elp-msg').textContent = e.message; }
  }

  render();
})();
