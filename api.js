(function () {
  const STORE_KEY = 'cinefin_web_state_v1';
  const DEFAULT_FIELDS = 'Overview,Genres,ProductionLocations,CommunityRating,CriticRating,OfficialRating,DateCreated,PremiereDate,PrimaryImageAspectRatio,People,OriginalTitle,MediaSources';
  const DETAIL_FIELDS = DEFAULT_FIELDS + ',Taglines,Studios,Tags,MediaStreams,RecursiveItemCount,ChildCount,ProviderIds,RemoteTrailers,Chapters,Trickplay';

  const COUNTRY_ES = {
    'united states of america': 'EE. UU.', 'united states': 'EE. UU.', 'usa': 'EE. UU.',
    'united kingdom': 'Reino Unido', 'great britain': 'Reino Unido', 'uk': 'Reino Unido', 'england': 'Reino Unido',
    'spain': 'España', 'españa': 'España', 'france': 'Francia', 'italy': 'Italia',
    'germany': 'Alemania', 'west germany': 'RFA', 'east germany': 'RDA',
    'japan': 'Japón', 'south korea': 'Corea del Sur', 'korea': 'Corea del Sur',
    'soviet union': 'URSS', 'ussr': 'URSS', 'russia': 'Rusia', 'russian federation': 'Rusia',
    'sweden': 'Suecia', 'denmark': 'Dinamarca', 'norway': 'Noruega', 'finland': 'Finlandia',
    'belgium': 'Bélgica', 'netherlands': 'Países Bajos', 'switzerland': 'Suiza', 'austria': 'Austria',
    'poland': 'Polonia', 'hungary': 'Hungría', 'czechoslovakia': 'Checoslovaquia',
    'czech republic': 'Chequia', 'romania': 'Rumanía', 'greece': 'Grecia', 'portugal': 'Portugal',
    'ireland': 'Irlanda', 'iran': 'Irán', 'mexico': 'México', 'argentina': 'Argentina',
    'brazil': 'Brasil', 'canada': 'Canadá', 'australia': 'Australia', 'china': 'China',
    'hong kong': 'Hong Kong', 'taiwan': 'Taiwán', 'india': 'India', 'turkey': 'Turquía'
  };

  function defaultState() {
    return {
      serverUrl: '', accessToken: '', userId: '', username: '', serverName: '',
      deviceId: 'cinefin-web-' + Math.random().toString(36).slice(2, 10),
      profiles: [], watchlist: [],
      lang: 'es',
      preferDirectPlay: true,
      maxBitrateMbps: 25,
      preferredAudioLang: 'spa',
      subtitleMode: 'smart',
      preferredSubtitleLang: 'spa',
      subtitleSize: 22,
      subtitleBottomPct: 0,
      uiFontScale: 1,
      dynamicAccent: false,
      creditsCountdownSeconds: 30,
      defaultSearchSource: 'jellyfin', // 'jellyfin' | 'elementum' | 'both'
      itemTrackPrefs: {},
      elementumEnabled: false,
      elementumUrl: '',
      elementumUser: '',
      elementumPass: '',
      elementumFavorites: []
    };
  }

  let state = (() => {
    try { return Object.assign(defaultState(), JSON.parse(localStorage.getItem(STORE_KEY) || '{}')); }
    catch { return defaultState(); }
  })();

  function save() { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
  function normalizeUrl(u) {
    let url = (u || '').trim().replace(/\/+$/, '');
    if (url && !/^https?:\/\//i.test(url)) url = 'http://' + url;
    return url;
  }

  function authHeader() {
    let h = `MediaBrowser Client="Cinefin Web", Device="Browser", DeviceId="${state.deviceId}", Version="1.0.2"`;
    if (state.accessToken) h += `, Token="${state.accessToken}"`;
    return h;
  }

  async function req(path, opts = {}, baseOverride = null) {
    const base = normalizeUrl(baseOverride || state.serverUrl);
    if (!base) throw new Error('Servidor no configurado');
    const headers = Object.assign({ 'Authorization': authHeader(), 'Accept': 'application/json' }, opts.headers || {});
    if (opts.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    const res = await fetch(base + path, Object.assign({}, opts, { headers }));
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    if (res.status === 204) return null;
    const ct = res.headers.get('content-type') || '';
    return ct.includes('json') ? res.json() : res.text();
  }

  function qs(obj) {
    const p = new URLSearchParams();
    Object.entries(obj).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') p.set(k, v); });
    return p.toString();
  }

  function countryEs(raw) {
    if (!raw) return '';
    return COUNTRY_ES[raw.trim().toLowerCase()] || raw.trim();
  }

  function fmtRuntime(ticks) {
    if (!ticks) return '';
    const mins = Math.floor(ticks / 600000000);
    if (mins <= 0) return '';
    const h = Math.floor(mins / 60), m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m} min`;
  }

  function fmtRemaining(item) {
    const totalMs = (item.RunTimeTicks || 0) / 10000;
    const posMs = (item.UserData?.PlaybackPositionTicks || 0) / 10000;
    const mins = Math.floor(Math.max(0, totalMs - posMs) / 60000);
    return mins > 0 ? `${mins} min rest.` : '';
  }

  function fmtEndsAt(mins) {
    const d = new Date(Date.now() + Math.max(1, mins) * 60000);
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function fmtDurSec(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h > 0 ? `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}` : `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }

  function imgUrl(itemId, type, tag, maxW = 420) {
    if (!tag || !state.serverUrl) return null;
    return `${normalizeUrl(state.serverUrl)}/Items/${itemId}/Images/${type}?tag=${encodeURIComponent(tag)}&maxWidth=${maxW}&quality=88`;
  }

  function primaryImg(item, w = 380) { return imgUrl(item.Id, 'Primary', item.ImageTags?.Primary, w); }
  function backdropImg(item, w = 1600) {
    if (item.BackdropImageTags?.length) return imgUrl(item.Id, 'Backdrop', item.BackdropImageTags[0], w);
    if (item.ParentBackdropItemId && item.ParentBackdropImageTags?.length) return imgUrl(item.ParentBackdropItemId, 'Backdrop', item.ParentBackdropImageTags[0], w);
    if (item.ImageTags?.Thumb) return imgUrl(item.Id, 'Thumb', item.ImageTags.Thumb, w);
    return primaryImg(item, w);
  }
  function thumbImg(item, w = 640) {
    if (item.ImageTags?.Thumb) return imgUrl(item.Id, 'Thumb', item.ImageTags.Thumb, w);
    if (item.ParentThumbItemId && item.ParentThumbImageTag) return imgUrl(item.ParentThumbItemId, 'Thumb', item.ParentThumbImageTag, w);
    return backdropImg(item, w);
  }
  function logoImg(item, w = 520) {
    if (item.ImageTags?.Logo) return imgUrl(item.Id, 'Logo', item.ImageTags.Logo, w);
    if (item.ParentLogoItemId && item.ParentLogoImageTag) return imgUrl(item.ParentLogoItemId, 'Logo', item.ParentLogoImageTag, w);
    return null;
  }

  let lastFestivalIdx = -1;

  window.CinefinAPI = {
    get state() { return state; },
    isAuth: () => !!(state.serverUrl && state.accessToken && state.userId),
    updateSettings(patch) { Object.assign(state, patch); save(); },
    toggleWatchlist(id) {
      const i = state.watchlist.indexOf(id);
      if (i >= 0) state.watchlist.splice(i, 1); else state.watchlist.unshift(id);
      save();
      return i < 0;
    },
    inWatchlist: (id) => state.watchlist.includes(id),
    getItemTrackPref(itemId, seriesId) {
      const map = state.itemTrackPrefs || {};
      return map[itemId] || (seriesId ? map['series-' + seriesId] : null) || null;
    },
    saveItemTrackPref(itemId, seriesId, patch) {
      const map = Object.assign({}, state.itemTrackPrefs || {});
      const prev = map[itemId] || {};
      map[itemId] = Object.assign({}, prev, patch, { updatedAt: Date.now() });
      if (seriesId) {
        const sp = map['series-' + seriesId] || {};
        map['series-' + seriesId] = Object.assign({}, sp, patch, { updatedAt: Date.now() });
      }
      state.itemTrackPrefs = map;
      save();
    },
    downloadUrl(itemId, mediaSourceId) {
      const base = normalizeUrl(state.serverUrl);
      const tok = encodeURIComponent(state.accessToken);
      const ms = mediaSourceId ? `&MediaSourceId=${encodeURIComponent(mediaSourceId)}` : '';
      return `${base}/Videos/${itemId}/stream?static=true${ms}&api_key=${tok}`;
    },
    hasAward(item) {
      const hay = `${(item.Tags||[]).join(' ')} ${(item.Taglines||[]).join(' ')} ${item.Overview||''}`.toLowerCase();
      if (!hay.trim()) return false;
      return /palma de oro|palme d'or|le[oó]n de oro|golden lion|oso de oro|golden bear|concha de oro|golden shell|premio oscar|premios oscar|óscar|academy award|premio goya|premios goya|globo de oro|golden globe|bafta|premio c[eé]sar|festival de cannes|cannes|venecia|venice film festival|san sebasti[aá]n|donostia|berlinale|sundance/.test(hay);
    },
    countryEs, fmtRuntime, fmtRemaining, fmtEndsAt, fmtDurSec,
    primaryImg, backdropImg, thumbImg, logoImg,
    personImg: (id, tag) => imgUrl(id, 'Primary', tag, 260),

    async testServer(rawUrl) {
      const url = normalizeUrl(rawUrl);
      const info = await req('/System/Info/Public', {}, url);
      let qc = false;
      try { qc = !!(await req('/QuickConnect/Enabled', {}, url)); } catch {}
      state.serverUrl = url; save();
      return { url, info, quickConnectEnabled: qc };
    },
    async login(rawUrl, username, password) {
      const url = normalizeUrl(rawUrl);
      const info = await req('/System/Info/Public', {}, url).catch(() => ({ ServerName: 'Jellyfin' }));
      const auth = await req('/Users/AuthenticateByName', {
        method: 'POST', body: JSON.stringify({ Username: username.trim(), Pw: password })
      }, url);
      this.saveSession(url, auth.AccessToken, auth.User.Id, auth.User.Name, info.ServerName || 'Jellyfin');
      return auth;
    },
    saveSession(serverUrl, accessToken, userId, username, serverName) {
      const p = { serverUrl, accessToken, userId, username, serverName };
      state.profiles = state.profiles.filter(x => !(x.userId === userId && x.serverUrl === serverUrl)).concat([p]);
      Object.assign(state, p);
      save();
    },
    switchProfile(p) { Object.assign(state, p); save(); },
    logout(removeFromSaved = false) {
      if (removeFromSaved) state.profiles = state.profiles.filter(x => !(x.userId === state.userId && x.serverUrl === state.serverUrl));
      state.accessToken = ''; state.userId = ''; state.username = '';
      save();
    },
    initQuickConnect: (url) => req('/QuickConnect/Initiate', { method: 'POST' }, url),
    checkQuickConnect: (url, secret) => req('/QuickConnect/Connect?' + qs({ secret }), {}, url),
    async finishQuickConnect(url, secret, serverName) {
      const auth = await req('/Users/AuthenticateWithQuickConnect', { method: 'POST', body: JSON.stringify({ Secret: secret }) }, url);
      this.saveSession(normalizeUrl(url), auth.AccessToken, auth.User.Id, auth.User.Name, serverName);
      return auth;
    },

    getLibraries: () => req(`/Users/${state.userId}/Views`).then(r => (r.Items || []).filter(i => !['playlists', 'livetv'].includes((i.CollectionType || '').toLowerCase()))),
    getItems: (params) => req(`/Users/${state.userId}/Items?` + qs(Object.assign({ Recursive: true, Fields: DEFAULT_FIELDS, EnableImageTypes: 'Primary,Backdrop,Thumb,Logo' }, params))),
    getItemDetail: (id) => req(`/Users/${state.userId}/Items/${id}?Fields=${DETAIL_FIELDS}`),
    getSimilar: (id) => req(`/Items/${id}/Similar?` + qs({ UserId: state.userId, Limit: 16, Fields: DEFAULT_FIELDS })).then(r => r.Items || []),
    getSeasons: (id) => req(`/Shows/${id}/Seasons?UserId=${state.userId}&Fields=Overview,PrimaryImageTag`).then(r => r.Items || []),
    getEpisodes: (id, sid) => req(`/Shows/${id}/Episodes?` + qs({ UserId: state.userId, SeasonId: sid || undefined, Fields: 'Overview,PrimaryImageTag,RunTimeTicks,DateCreated,PremiereDate' })).then(r => r.Items || []),
    getPersons: (term, type, limit = 30) => req('/Persons?' + qs({ UserId: state.userId, SearchTerm: term, PersonTypes: type, Limit: limit, Fields: 'PrimaryImageTag' })).then(r => r.Items || []),
    getPersonDetail: (id) => req(`/Users/${state.userId}/Items/${id}?Fields=Overview,PremiereDate,EndDate,ProductionLocations,PrimaryImageTag`).catch(() => null),
    // Jellyfin SyncPlay (Ver en grupo)
    syncPlayList: () => req('/SyncPlay/List').then(r => Array.isArray(r) ? r : (r?.Items || [])).catch(() => []),
    syncPlayNew: (groupName) => req('/SyncPlay/New', { method: 'POST', body: JSON.stringify({ GroupName: groupName || 'Cinefin' }) }),
    syncPlayJoin: (groupId) => req('/SyncPlay/Join', { method: 'POST', body: JSON.stringify({ GroupId: groupId }) }),
    syncPlayLeave: () => req('/SyncPlay/Leave', { method: 'POST' }).catch(() => {}),
    syncPlayPause: () => req('/SyncPlay/Pause', { method: 'POST' }).catch(() => {}),
    syncPlayUnpause: () => req('/SyncPlay/Unpause', { method: 'POST' }).catch(() => {}),
    syncPlaySeek: (positionTicks) => req('/SyncPlay/Seek', { method: 'POST', body: JSON.stringify({ PositionTicks: Math.max(0, Math.floor(positionTicks)) }) }).catch(() => {}),
    syncPlayStop: () => req('/SyncPlay/Stop', { method: 'POST' }).catch(() => {}),
    syncPlaySocketUrl() {
      const base = normalizeUrl(state.serverUrl).replace(/^http/i, 'ws');
      return `${base}/socket?api_key=${encodeURIComponent(state.accessToken)}&deviceId=${encodeURIComponent(state.deviceId)}`;
    },
    async searchAll(query) {
      const q = (query || '').trim();
      if (q.length < 2) return { movies: [], series: [], cols: [], people: [] };
      const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const nq = norm(q);
      const [movies, series, cols, people] = await Promise.all([
        this.getItems({ IncludeItemTypes: 'Movie', SearchTerm: q, SortBy: 'CommunityRating,SortName', SortOrder: 'Descending', Limit: 60 }).then(r => r.Items || []).catch(() => []),
        this.getItems({ IncludeItemTypes: 'Series', SearchTerm: q, SortBy: 'SortName', SortOrder: 'Ascending', Limit: 30 }).then(r => r.Items || []).catch(() => []),
        this.getItems({ IncludeItemTypes: 'BoxSet', SearchTerm: q, SortBy: 'SortName', SortOrder: 'Ascending', Limit: 24 }).then(r => r.Items || []).catch(() => []),
        this.getPersons(q, undefined, 30).catch(() => [])
      ]);
      const matched = people.filter(p => norm(p.Name).includes(nq));
      const topPeople = (matched.length ? matched : people).slice(0, 6);
      const personItems = topPeople.length ? (await Promise.all(
        topPeople.map(p => this.getItems({ IncludeItemTypes: 'Movie,Series', PersonIds: p.Id, SortBy: 'ProductionYear,SortName', SortOrder: 'Descending', Limit: 200 }).then(r => r.Items || []).catch(() => []))
      )).flat() : [];
      const uniq = (arr) => [...new Map(arr.map(x => [x.Id, x])).values()];
      const mergedMovies = uniq([...movies, ...personItems.filter(x => x.Type === 'Movie')]).sort((a, b) => {
        const am = norm(a.Name).includes(nq) ? 1 : 0;
        const bm = norm(b.Name).includes(nq) ? 1 : 0;
        if (bm !== am) return bm - am;
        return (b.ProductionYear || 0) - (a.ProductionYear || 0) || (b.CommunityRating || 0) - (a.CommunityRating || 0);
      });
      const mergedSeries = uniq([...series, ...personItems.filter(x => x.Type === 'Series')]);
      return { movies: mergedMovies, series: mergedSeries, cols, people };
    },
    getGenres: async (parentId, includeTypes) => {
      const r = await req('/Genres?' + qs({ UserId: state.userId, ParentId: parentId, Recursive: true, IncludeItemTypes: includeTypes, SortBy: 'SortName', SortOrder: 'Ascending' })).catch(() => ({ Items: [] }));
      return (r.Items || []).map(x => x.Name).filter(Boolean);
    },
    getCollectionsForItem: (id) => req(`/Users/${state.userId}/Items?` + qs({ IncludeItemTypes: 'BoxSet', Recursive: true, ListItemIds: id, Fields: DEFAULT_FIELDS, Limit: 30 })).then(r => r.Items || []).catch(() => []),
    getSpecialFeatures: (id) => req(`/Users/${state.userId}/Items/${id}/SpecialFeatures?` + qs({ Fields: DEFAULT_FIELDS })).then(r => Array.isArray(r) ? r : (r?.Items || [])).catch(() => []),
    searchRemoteSubtitles: (itemId, lang = 'spa') => req(`/Items/${itemId}/RemoteSearch/Subtitles/${encodeURIComponent(lang)}`).then(r => Array.isArray(r) ? r : []).catch(() => []),
    downloadRemoteSubtitle: (itemId, subtitleId) => req(`/Items/${itemId}/RemoteSubtitles/${encodeURIComponent(subtitleId)}`, { method: 'POST' }),
    trickplayTileUrl(itemId, width, index, mediaSourceId) {
      const base = normalizeUrl(state.serverUrl);
      const tok = encodeURIComponent(state.accessToken);
      const ms = mediaSourceId ? `&MediaSourceId=${encodeURIComponent(mediaSourceId)}` : '';
      return `${base}/Videos/${itemId}/Trickplay/${width}/${index}.jpg?api_key=${tok}${ms}`;
    },
    toggleFav: (id, cur) => req(`/Users/${state.userId}/FavoriteItems/${id}`, { method: cur ? 'DELETE' : 'POST' }),
    togglePlayed: (id, cur) => req(`/Users/${state.userId}/PlayedItems/${id}`, { method: cur ? 'DELETE' : 'POST' }),
    removeFromResume: (id) => req(`/Users/${state.userId}/Items/${id}/UserData`, { method: 'POST', body: JSON.stringify({ PlaybackPositionTicks: 0 }) }),

    async getHomeFeed() {
      const uid = state.userId;
      const [resume, nextUp, latestMovies, latestSeries, collections, pool, playedMovies] = await Promise.all([
        req(`/Users/${uid}/Items/Resume?` + qs({ Limit: 16, Recursive: true, MediaTypes: 'Video', Fields: DEFAULT_FIELDS })).then(r => r.Items || []).catch(() => []),
        req('/Shows/NextUp?' + qs({ UserId: uid, Limit: 12, Fields: DEFAULT_FIELDS })).then(r => r.Items || []).catch(() => []),
        this.getItems({ IncludeItemTypes: 'Movie', SortBy: 'DateCreated,SortName', SortOrder: 'Descending', Limit: 40 }).then(r => r.Items || []).catch(() => []),
        req(`/Users/${uid}/Items/Latest?` + qs({ IncludeItemTypes: 'Series', Limit: 16, Fields: DEFAULT_FIELDS })).catch(() => []),
        this.getItems({ IncludeItemTypes: 'BoxSet', SortBy: 'Random', Limit: 24 }).then(r => r.Items || []).catch(() => []),
        this.getItems({ IncludeItemTypes: 'Movie', SortBy: 'Random', Limit: 320 }).then(r => r.Items || []).catch(() => []),
        this.getItems({ IncludeItemTypes: 'Movie', Filters: 'IsPlayed', SortBy: 'DatePlayed', SortOrder: 'Descending', Limit: 80 }).then(r => r.Items || []).catch(() => [])
      ]);

      const discovery = [...new Map([...pool, ...latestMovies].map(m => [m.Id, m])).values()];
      const now = new Date();
      // Deterministic daily rotation seeded by YYYYMMDD keeping high-IMDb quality criteria
      const daySeed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
      const seededRand = (s) => { let x = Math.sin(s) * 10000; return x - Math.floor(x); };
      const recentCurated = latestMovies.filter(m => m.BackdropImageTags?.length && (m.CommunityRating || 0) >= 6.8)
        .sort((a, b) => (b.CommunityRating || 0) - (a.CommunityRating || 0)).slice(0, 20);
      const acclaimedPool = discovery.filter(m => m.BackdropImageTags?.length && (m.CommunityRating || 0) >= 7.5)
        .sort((a, b) => (b.CommunityRating || 0) - (a.CommunityRating || 0)).slice(0, 30);
      const heroCandidates = [...new Map([...recentCurated, ...acclaimedPool].map(m => [m.Id, m])).values()];
      const heroPool = [...heroCandidates].sort((a, b) => {
        const ha = seededRand(daySeed + [...a.Id].reduce((acc, c) => acc + c.charCodeAt(0), 0));
        const hb = seededRand(daySeed + [...b.Id].reduce((acc, c) => acc + c.charCodeAt(0), 0));
        return ha - hb;
      }).slice(0, 6);

      const hiddenGems = discovery.filter(m => !m.UserData?.Played && (m.CommunityRating || 0) >= 7.7)
        .sort((a, b) => (b.CommunityRating || 0) - (a.CommunityRating || 0)).slice(0, 16);

      // Personalized daily picks based on actual watch history (genres, decades, directors)
      const gW = {}, dW = {}, dirW = {};
      playedMovies.forEach(pm => {
        (pm.Genres || []).forEach(g => { gW[g] = (gW[g] || 0) + 1; });
        if (pm.ProductionYear) { const dec = Math.floor(pm.ProductionYear / 10) * 10; dW[dec] = (dW[dec] || 0) + 1; }
        (pm.People || []).forEach(p => { if (p.Type === 'Director' && p.Id) dirW[p.Id] = (dirW[p.Id] || 0) + 2; });
      });
      const unwatched = discovery.filter(m => !m.UserData?.Played);
      const recommendedItems = playedMovies.length >= 2
        ? unwatched.map(m => {
            let sc = 0;
            (m.Genres || []).forEach(g => { sc += (gW[g] || 0) * 1.4; });
            if (m.ProductionYear) sc += (dW[Math.floor(m.ProductionYear / 10) * 10] || 0) * 0.9;
            (m.People || []).forEach(p => { if (p.Type === 'Director' && p.Id) sc += (dirW[p.Id] || 0) * 3.0; });
            sc += (m.CommunityRating || 0) * 0.45;
            const idSum = [...(m.Id || '')].reduce((acc, c) => acc + c.charCodeAt(0), 0);
            sc += seededRand(daySeed + idSum * 7) * 3.2;
            return { m, sc };
          }).sort((a, b) => b.sc - a.sc).slice(0, 16).map(x => x.m)
        : [];

      const mmdd = `-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
      const anniversaries = discovery.filter(m => (m.PremiereDate || '').includes(mmdd)).slice(0, 14);

      const month = now.getMonth() + 1;
      let seasonalTitle = null, seasonalItems = [];
      if (month === 12) {
        const kw = ['navidad','christmas','xmas','noel','nochebuena','santa','plácido','invierno','scrooge'];
        seasonalItems = discovery.filter(m => kw.some(k => `${m.Name} ${m.OriginalTitle||''} ${m.Overview||''}`.toLowerCase().includes(k))).slice(0, 16);
        if (seasonalItems.length) seasonalTitle = state.lang === 'en' ? 'Christmas Special' : 'Especial Navidad';
      } else if (month === 10) {
        seasonalItems = discovery.filter(m => (m.Genres||[]).some(g => /horror|terror/i.test(g))).slice(0, 16);
        if (seasonalItems.length) seasonalTitle = state.lang === 'en' ? 'Halloween Night' : 'Noche de Halloween';
      }

      const currentYear = now.getFullYear();
      const recentAwardPool = discovery.filter(m => (m.ProductionYear || 0) >= currentYear - 1);
      let awardsTitle = null, awardsEyebrow = state.lang === 'en' ? 'AWARDS SEASON' : 'TEMPORADA DE PREMIOS', awardsItems = [];
      if (month === 1) {
        awardsTitle = state.lang === 'en' ? `Goya Awards ${currentYear}` : `Premios Goya ${currentYear}`;
        const esPool = recentAwardPool.filter(m => (m.ProductionLocations||[]).some(l => countryEs(l) === 'España') || (m.Overview||'').toLowerCase().includes('goya'));
        awardsItems = (esPool.length ? esPool : discovery.filter(m => (m.Overview||'').toLowerCase().includes('goya'))).sort((a,b) => (b.CommunityRating||0) - (a.CommunityRating||0)).slice(0, 16);
      } else if (month === 2) {
        awardsTitle = state.lang === 'en' ? `Goya & Oscars ${currentYear}` : `Goya y Oscar ${currentYear}`;
        awardsItems = recentAwardPool.filter(m => (m.CommunityRating||0) >= 6.5).sort((a,b) => (b.CommunityRating||0) - (a.CommunityRating||0)).slice(0, 16);
      } else if (month === 3) {
        awardsTitle = state.lang === 'en' ? `Road to the Oscars ${currentYear}` : `Camino a los Oscar ${currentYear}`;
        awardsItems = [...recentAwardPool].sort((a,b) => ((b.CriticRating||0)+(b.CommunityRating||0)*10) - ((a.CriticRating||0)+(a.CommunityRating||0)*10)).slice(0, 16);
      } else if (month === 5) {
        awardsTitle = state.lang === 'en' ? `Cannes ${currentYear} · Selection` : `Cannes ${currentYear} · Selección`;
        awardsItems = discovery.filter(m => /cannes|palma de oro|palme d'or/i.test(`${m.Name} ${m.Overview||''}`)).sort((a,b) => (b.CommunityRating||0) - (a.CommunityRating||0)).slice(0, 16);
      } else if (month === 9) {
        awardsTitle = state.lang === 'en' ? `Venice & San Sebastián ${currentYear}` : `Venecia y San Sebastián ${currentYear}`;
        awardsItems = discovery.filter(m => /venecia|venice|san sebastián|donostia|león de oro|concha de oro/i.test(`${m.Name} ${m.Overview||''}`)).sort((a,b) => (b.CommunityRating||0) - (a.CommunityRating||0)).slice(0, 16);
      }

      const festivals = [
        { t: 'Festival de Cannes', s: 'PALMA DE ORO', c: ['Francia','Italia','Japón','Irán','Corea del Sur'] },
        { t: 'Mostra de Venecia', s: 'LEÓN DE ORO', c: ['Italia','Francia','Reino Unido','EE. UU.'] },
        { t: 'Berlinale', s: 'OSO DE ORO', c: ['Alemania','RFA','Austria','Polonia','Irán'] },
        { t: 'Festival de San Sebastián', s: 'CONCHA DE ORO', c: ['España','Argentina','México','Francia'] },
        { t: 'Festival de Busan', s: 'CINE ASIÁTICO', c: ['Corea del Sur','Japón','Hong Kong','Taiwán','China'] },
        { t: 'Karlovy Vary', s: 'EUROPA DEL ESTE', c: ['URSS','Rusia','Polonia','Checoslovaquia','Hungría','Rumanía'] }
      ];
      const opts = festivals.map((_, i) => i).filter(i => i !== lastFestivalIdx);
      lastFestivalIdx = opts[Math.floor(Math.random() * opts.length)];
      const fest = festivals[lastFestivalIdx];
      const festItems = discovery.filter(m => (m.ProductionLocations||[]).some(l => fest.c.includes(countryEs(l))) && (m.CommunityRating||0) >= 6.8)
        .sort((a,b) => (b.CommunityRating||0) - (a.CommunityRating||0)).slice(0, 16);

      const watchlistItems = (await Promise.all(state.watchlist.slice(0, 20).map(id => this.getItemDetail(id).catch(() => null)))).filter(Boolean);

      const previewCols = collections.filter(c => c.ImageTags?.Primary).slice(0, 3);
      const colRows = (await Promise.all(previewCols.map(async c => {
        const items = await this.getItems({ ParentId: c.Id, Recursive: false, SortBy: 'ProductionYear,SortName', SortOrder: 'Descending', Limit: 16 }).then(r => r.Items || []).catch(() => []);
        return [c, items];
      }))).filter(([, items]) => items.length > 0);

      return { heroItems: heroPool.length ? heroPool : latestMovies.slice(0,5), resume, nextUp, watchlistItems, recommendedItems, hiddenGems, anniversaries, seasonalTitle, seasonalItems, awardsTitle, awardsEyebrow, awardsItems, fest, festItems, collections, latestMovies: latestMovies.slice(0,20), colRows, latestSeries };
    },

    async getPlaybackPlan(itemId, startTicks = 0, forceTranscode = false, mediaSourceId = null, audioStreamIndex = null) {
      const maxBr = (state.maxBitrateMbps || 25) * 1000000;
      const dp = state.preferDirectPlay && !forceTranscode && audioStreamIndex == null;
      const reqBody = {
        UserId: state.userId,
        MaxStreamingBitrate: maxBr,
        StartTimeTicks: startTicks,
        MediaSourceId: mediaSourceId,
        EnableDirectPlay: dp,
        EnableDirectStream: dp,
        EnableTranscoding: true,
        DeviceProfile: {
          Name: 'Cinefin Web',
          MaxStreamingBitrate: maxBr,
          DirectPlayProfiles: [{ Container: 'mp4,webm,mov,m4v', Type: 'Video', VideoCodec: 'h264,vp9,vp8,av1', AudioCodec: 'aac,mp3,opus,flac,vorbis' }],
          TranscodingProfiles: [{ Container: 'ts', Type: 'Video', VideoCodec: 'h264', AudioCodec: 'aac,mp3', Protocol: 'hls', Context: 'Streaming', MaxAudioChannels: '2' }],
          SubtitleProfiles: [{ Format: 'vtt', Method: 'External' }, { Format: 'srt', Method: 'External' }]
        }
      };
      if (audioStreamIndex != null) reqBody.AudioStreamIndex = audioStreamIndex;
      const info = await req(`/Items/${itemId}/PlaybackInfo?UserId=${state.userId}`, {
        method: 'POST',
        body: JSON.stringify(reqBody)
      });
      const src = (mediaSourceId && info.MediaSources.find(s => s.Id === mediaSourceId)) || info.MediaSources[0];
      if (!src) throw new Error('Sin fuente de vídeo');
      const base = normalizeUrl(state.serverUrl);
      const tok = encodeURIComponent(state.accessToken);
      const transcode = forceTranscode || !dp || (!src.SupportsDirectPlay && src.TranscodingUrl);
      const url = (transcode && src.TranscodingUrl)
        ? (src.TranscodingUrl.startsWith('http') ? src.TranscodingUrl : base + src.TranscodingUrl)
        : `${base}/Videos/${itemId}/stream?static=true&MediaSourceId=${encodeURIComponent(src.Id)}&api_key=${tok}`;
      const isHls = url.includes('.m3u8');
      const audios = (src.MediaStreams || []).filter(s => s.Type === 'Audio').map(s => ({
        index: s.Index,
        lang: s.Language || '',
        label: s.DisplayTitle || s.Language?.toUpperCase() || `Audio ${s.Index}`
      }));
      const subs = (src.MediaStreams || []).filter(s => s.Type === 'Subtitle' && (s.IsTextSubtitleStream || s.IsExternal)).map(s => ({
        index: s.Index, label: s.DisplayTitle || s.Language?.toUpperCase() || `Sub ${s.Index}`,
        lang: s.Language || 'es',
        isForced: Boolean(s.IsForced) || /forced|forzad|\bforz\b|signs|songs|carteles|letreros/i.test(s.DisplayTitle || ''),
        url: `${base}/Videos/${itemId}/${src.Id}/Subtitles/${s.Index}/0/Stream.vtt?api_key=${tok}`
      }));
      return { url, isHls, method: transcode && src.TranscodingUrl ? 'Transcode HLS' : 'Direct Play', source: src, playSessionId: info.PlaySessionId, audios, subs, selectedAudioIndex: audioStreamIndex ?? src.DefaultAudioStreamIndex ?? audios[0]?.index ?? null };
    },
    reportStart: (itemId, plan, ticks) => req('/Sessions/Playing', { method: 'POST', body: JSON.stringify({ ItemId: itemId, MediaSourceId: plan.source.Id, PlaySessionId: plan.playSessionId, PositionTicks: ticks }) }).catch(() => {}),
    reportProgress: (itemId, plan, ticks, paused) => req('/Sessions/Playing/Progress', { method: 'POST', body: JSON.stringify({ ItemId: itemId, MediaSourceId: plan.source.Id, PlaySessionId: plan.playSessionId, PositionTicks: ticks, IsPaused: paused }) }).catch(() => {}),
    reportStopped: (itemId, plan, ticks) => req('/Sessions/Playing/Stopped', { method: 'POST', body: JSON.stringify({ ItemId: itemId, MediaSourceId: plan.source.Id, PlaySessionId: plan.playSessionId, PositionTicks: ticks }) }).catch(() => {}),

    // Cached full movie library for cinephile insights (Six Degrees, Atlas, DNA, Film History, Pause "Seen In")
    _insightsCache: null,
    _insightsKey: '',
    clearInsightsCache() { this._insightsCache = null; this._insightsKey = ''; },
    async getLibraryMoviesForInsights() {
      const key = `${state.serverUrl}|${state.userId}`;
      if (this._insightsCache && this._insightsKey === key) return this._insightsCache;
      const res = await this.getItems({
        IncludeItemTypes: 'Movie',
        SortBy: 'ProductionYear,SortName',
        SortOrder: 'Ascending',
        Limit: 1200
      });
      const items = res.Items || [];
      this._insightsCache = items;
      this._insightsKey = key;
      return items;
    },

    // Local Home cache for instant startup
    loadHomeCache() {
      try {
        const raw = localStorage.getItem('cinefin_home_cache_' + (state.userId || 'anon'));
        return raw ? JSON.parse(raw) : null;
      } catch { return null; }
    },
    saveHomeCache(feed) {
      try { localStorage.setItem('cinefin_home_cache_' + (state.userId || 'anon'), JSON.stringify(feed)); } catch {}
    },

    // Local Elementum Favorites
    isElementumFavorite: (type, tmdbId) => (state.elementumFavorites || []).some(f => f.type === type && f.tmdbId === tmdbId),
    toggleElementumFavorite(item) {
      const list = Array.isArray(state.elementumFavorites) ? [...state.elementumFavorites] : [];
      const idx = list.findIndex(f => f.type === item.type && f.tmdbId === item.tmdbId);
      let added;
      if (idx >= 0) { list.splice(idx, 1); added = false; }
      else { list.unshift(item); added = true; }
      state.elementumFavorites = list; save();
      return added;
    },

    // Optional standalone Elementum JSON API (0.1.120+, generic BYO-server, no bundled indexers)
    elementumBase() { return normalizeUrl(state.elementumUrl); },
    async elReq(path, opts = {}) {
      const base = this.elementumBase();
      if (!base) throw new Error('Elementum no configurado');
      const headers = Object.assign({ Accept: 'application/json' }, opts.headers || {});
      if (state.elementumUser || state.elementumPass) {
        headers['Authorization'] = 'Basic ' + btoa(`${state.elementumUser}:${state.elementumPass}`);
      }
      if (opts.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
      const res = await fetch(base + '/api' + path, Object.assign({}, opts, { headers }));
      if (!res.ok) {
        let msg = `HTTP ${res.status}`;
        try { const j = await res.json(); msg = j?.error?.message || j?.error?.code || msg; } catch {}
        throw new Error(msg);
      }
      if (res.status === 204) return null;
      return res.json();
    },
    elParseItem(j, fallbackType) {
      const id = j.tmdb_id || j.id;
      const title = (j.title || j.name || '').trim();
      if (!id || !title) return null;
      const rawYear = j.year || (j.release_date || j.first_air_date || '').slice(0, 4);
      const rawPoster = j.poster || j.poster_url || j.images?.poster || (j.poster_path ? (j.poster_path.startsWith('http') ? j.poster_path : 'https://image.tmdb.org/t/p/w342' + j.poster_path) : '');
      const poster = rawPoster ? rawPoster.replace(/image\.tmdb\.org\/t\/p\/(original|w\d+)/, 'image.tmdb.org/t/p/w342') : '';
      return {
        tmdbId: id,
        type: /show|tv/i.test(j.type || fallbackType) ? 'show' : 'movie',
        title,
        year: rawYear ? Number(rawYear) : null,
        overview: j.overview || '',
        rating: Number(j.rating || j.vote_average || 0) || null,
        posterUrl: poster
      };
    },
    elItems(data) { return Array.isArray(data) ? data : (data?.items || data?.results || data?.streams || []); },
    elTest() { return this.elReq('/system/info'); },
    async elListPage(media, list, lang = 'es', page = 1, limit = 28, genre = null, year = null) {
      const fb = media === 'shows' ? 'show' : 'movie';
      const genreParam = genre ? `&genre=${genre}` : '';
      const yearParam = year ? `&year=${year}` : '';
      const data = await this.elReq(`/${media}/lists/${list}?page=${page}&limit=${limit}&lang=${lang}${genreParam}${yearParam}`);
      const raw = this.elItems(data);
      const seen = new Set();
      const items = raw.map(j => this.elParseItem(j, fb)).filter(x => x && !seen.has(`${x.type}-${x.tmdbId}`) && seen.add(`${x.type}-${x.tmdbId}`));
      const resPage = Number(data?.page) || page;
      const totalPages = Number(data?.total_pages) || 0;
      const totalResults = Number(data?.total_results) || 0;
      const hasMore = totalPages > 0 ? resPage < totalPages : (items.length > 0 && raw.length >= Math.floor(limit / 2));
      return { items, page: resPage, totalPages, totalResults, hasMore };
    },
    async elList(media, list, lang = 'es', page = 1) {
      return (await this.elListPage(media, list, lang, page)).items;
    },
    async elSearchPage(query, type, lang = 'es', page = 1, limit = 30) {
      const data = await this.elReq(`/search?query=${encodeURIComponent(query)}&type=${type}&page=${page}&limit=${limit}&lang=${lang}`);
      const raw = this.elItems(data);
      const seen = new Set();
      const items = raw.map(j => this.elParseItem(j, type)).filter(x => x && !seen.has(`${x.type}-${x.tmdbId}`) && seen.add(`${x.type}-${x.tmdbId}`));
      const resPage = Number(data?.page) || page;
      const totalPages = Number(data?.total_pages) || 0;
      const totalResults = Number(data?.total_results) || 0;
      const hasMore = totalPages > 0 ? resPage < totalPages : (items.length > 0 && raw.length >= Math.floor(limit / 2));
      return { items, page: resPage, totalPages, totalResults, hasMore };
    },
    async elSearch(query, type, lang = 'es', page = 1) {
      return (await this.elSearchPage(query, type, lang, page)).items;
    },
    async elGenres(media, lang = 'es') {
      const d = await this.elReq(`/${media}/genres?lang=${lang}`);
      return Array.isArray(d) ? d : (d?.genres || []);
    },
    async elDetail(media, tmdbId, lang = 'es') {
      return this.elReq(`/${media}/${tmdbId}?lang=${lang}`);
    },
    async elPersonCredits(personId, lang = 'es') {
      const d = await this.elReq(`/people/${personId}/credits?lang=${lang}`);
      return {
        movies: (d?.movies || []).map(j => this.elParseItem(j, 'movie')).filter(Boolean),
        shows: (d?.shows || []).map(j => this.elParseItem(j, 'show')).filter(Boolean)
      };
    },
    async elShowSeasons(tmdbId, lang = 'es') {
      const d = await this.elReq(`/shows/${tmdbId}?lang=${lang}`);
      const nums = (d?.seasons || []).map(s => s.season_number || s.number).filter(n => n > 0);
      return nums.length ? [...new Set(nums)].sort((a, b) => a - b) : [1];
    },
    async elSeasonEpisodes(tmdbId, season, lang = 'es') {
      const d = await this.elReq(`/shows/${tmdbId}/seasons/${season}?lang=${lang}`);
      return (d?.episodes || this.elItems(d)).map(e => ({ season, episode: e.episode_number || e.episode || e.number, title: e.title || e.name || `Ep. ${e.episode_number || ''}` })).filter(e => e.episode > 0);
    },
    async elStreams(type, tmdbId, season, episode) {
      const path = type === 'show' ? `/shows/${tmdbId}/seasons/${season}/episodes/${episode}/streams` : `/movies/${tmdbId}/streams`;
      return this.elItems(await this.elReq(path));
    },
    elStartPlayback: (payload) => API_EL_POST('/playback', payload),
    elPollPlayback: function(id) { return this.elReq(`/playback/${id}`); },
    elProgressPlayback: function(id, pos, dur, paused) { return this.elReq(`/playback/${id}/progress`, { method: 'POST', body: JSON.stringify({ position_s: pos, duration_s: dur, paused }) }); },
    elStopPlayback: function(id) { return this.elReq(`/playback/${id}`, { method: 'DELETE' }).catch(() => {}); },
    elTorrents: function() { return this.elReq('/torrents').then(d => this.elItems(d)); },
    elPauseTorrent: function(hash) { return this.elReq(`/torrents/${hash}/pause`, { method: 'POST' }); },
    elResumeTorrent: function(hash) { return this.elReq(`/torrents/${hash}/resume`, { method: 'POST' }); },
    elDeleteTorrent: function(hash) { return this.elReq(`/torrents/${hash}?delete_files=false`, { method: 'DELETE' }); }
  };
  function API_EL_POST(path, payload) { return window.CinefinAPI.elReq(path, { method: 'POST', body: JSON.stringify(payload) }); }
})();
