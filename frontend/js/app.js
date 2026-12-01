(() => {
  'use strict';
  const root = document.getElementById('app');
  const D = window.MG_DATA;
  const T = window.MG_I18N;
  const M = window.MG_MEDIA;
  const cfg = window.MG_CONFIG || {};
  const q = new URLSearchParams(location.search);
  const eventCode = (q.get('event') || cfg.eventCode || 'HP2026').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16) || 'HP2026';
  const connected = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
  const baseUrl = cfg.publicSiteUrl ? new URL(cfg.publicSiteUrl, location.href) : new URL(location.href);
  const isPublicSite = (baseUrl.protocol === 'https:' && !['localhost', '127.0.0.1', '0.0.0.0'].includes(baseUrl.hostname) && !baseUrl.hostname.endsWith('.local'));
  const shareReady = isPublicSite && connected;
  const now = new Date();
  const initialDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const savedLang = (() => { try { return localStorage.getItem('mg-lang-v5') || localStorage.getItem('mg-lang-v4'); } catch { return null; } })();
  const state = {
    lang: savedLang === 'en' ? 'en' : 'vi',
    page: q.get('view') === 'host' ? 'host' : 'home',
    nickname: '', site: 'estuary', species: 'ban', date: initialDate,
    round: 0, choice: null, health: 70, score: 0, correct: 0, answers: [],
    saved: false, saveKey: null, playerId: null,
    hostRows: [], hostStatus: '', hostLoading: false,
    stagePreview: null, autoLife: false,
    soil: 'mud', tide: 'medium', salinityOverride: null, analysisShown: false
  };
  const localKey = `mg_v5_${eventCode}`;
  const pendingKey = `mg_v5_pending_${eventCode}`;
  const $ = selector => root.querySelector(selector);
  const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tr = k => T[state.lang][k] || k;
  const localized = entry => entry[state.lang];
  const find = (items, id) => items.find(x => x.id === id) || items[0];
  const site = () => find(D.sites, state.site);
  const species = () => find(D.species, state.species);

  /* Crisp geometric SVG icon set */
  const SVG_PATHS = {
    brand: '<path d="M12 3C7.8 3 4.5 6 4.5 9.8c0 2.1 1.1 3.9 2.8 5h9.4c1.7-1.1 2.8-2.9 2.8-5C19.5 6 16.2 3 12 3z"/><path d="M12 14.8v4.7m0-3.2-4.2 3.7m4.2-3.7 4.2 3.7"/><path d="M4 21.2c2.5-.9 5.3-.9 8 0s5.5.9 8 0"/>',
    sprout: '<path d="M12 20v-8"/><path d="M12 12c0-4.2 3-7 7-7 0 4.2-2.8 7-7 7z"/><path d="M12 14c0-3.6-2.5-6-6-6 0 3.6 2.4 6 6 6z"/><path d="M5 20h14"/>',
    forestGrid: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
    arrowUpRight: '<path d="M7 17L17 7"/><path d="M8 7h9v9"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    smartphone: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18h3"/>',
    compass: '<circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.4 13.4 8.5 15.5 10.6 10.6 15.5 8.5"/>',
    mapPin: '<path d="M12 21s-6.5-5.7-6.5-11a6.5 6.5 0 1 1 13 0c0 5.3-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    sitePin: '<path d="M12 15.5s-4.5-4.1-4.5-7.8a4.5 4.5 0 1 1 9 0c0 3.7-4.5 7.8-4.5 7.8z"/><circle cx="12" cy="7.7" r="1.5"/><path d="M3.5 19.5c2.2-1 4.4-1 6.5 0s4.3 1 6.5 0 2.8-.6 4 0"/>',
    shieldLeaf: '<path d="M12 3 4.5 6v5.5c0 4.8 3.2 8.8 7.5 10 4.3-1.2 7.5-5.2 7.5-10V6L12 3z"/><path d="M9.5 14.5c2.8 0 5-2.2 5-5-2.8 0-5 2.2-5 5z"/><path d="M9.5 14.5 8 16"/>',
    wavesWind: '<path d="M3 8h11a2.5 2.5 0 1 0-2.4-3"/><path d="M3 12h15a2.2 2.2 0 1 1-2.1 2.7"/><path d="M3 18.5c2-1.2 4-1.2 6 0s4 1.2 6 0 4-1.2 6 0"/>',
    heartPulse: '<path d="M12 20s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 12 6.8a4.3 4.3 0 0 1 7.5 3C19.5 15.3 12 20 12 20z"/><path d="M8.5 11.5h2l1.2-2.2 1.4 3.8 1-1.6h1.4"/>',
    award: '<circle cx="12" cy="9" r="5.5"/><path d="M9.2 13.8 8 21l4-2 4 2-1.2-7.2"/>',
    check: '<path d="M5 12.5 9.5 17 19 7.5"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4.5"/><circle cx="12" cy="16" r=".8" fill="currentColor" stroke="none"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".8" fill="currentColor" stroke="none"/>',
    neutral: '<circle cx="12" cy="12" r="8"/><path d="M9 12h6"/>',
    refresh: '<path d="M3.5 12a8.5 8.5 0 0 1 14.8-5.7L20.5 8.5"/><path d="M20.5 3.5v5h-5"/><path d="M20.5 12a8.5 8.5 0 0 1-14.8 5.7L3.5 15.5"/><path d="M3.5 20.5v-5h5"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><path d="M14 14h3v3h-3zM19 14h2v3M14 19h7v2"/>',
    external: '<path d="M14 4h6v6"/><path d="M10 14 20 4"/><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>'
  };
  const icon = (name, size = 18, cls = '') =>
    `<svg class="mg-icon${cls ? ' ' + cls : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG_PATHS[name] || ''}</svg>`;

  const quizBank = () => {
    const bank = window.MG_SPECIES_QUIZ?.[state.species];
    return bank && Array.isArray(bank.events) && bank.events.length === 5 ? bank : null;
  };
  const events = () => quizBank()?.events || D.events;

  function quizPreview() {
    const bank = quizBank(), name = localized(species()).title;
    const title = state.lang === 'vi'
      ? `${events().length} thử thách${bank ? ' riêng' : ''} cho ${name}`
      : `${events().length}${bank ? ' species-specific' : ''} challenges for ${name}`;
    const detail = state.lang === 'vi'
      ? (bank?.summary || 'Chọn cách chăm sóc và theo dõi cây trong các tình huống khác nhau.')
      : 'Recognize environmental stress and choose ways to prevent or respond to changing water levels, inundation, salinity, waves, and erosion.';
    const labels = state.lang === 'vi' && Array.isArray(bank?.roundLabels)
      ? bank.roundLabels
      : events().map(e => localized(e).tag);
    return `<div class="species-quiz-preview"><strong>${icon('sprout', 18)} ${esc(title)}</strong><p>${esc(detail)}</p><div class="species-quiz-topics">${labels.map((label, i) => `<span>${i + 1}. ${esc(label)}</span>`).join('')}</div></div>`;
  }

  function quizSources(event) {
    const refs = (event.sources || []).map(id => window.MG_QUIZ_SOURCES?.[id]).filter(Boolean);
    if (!refs.length) return '';
    return `<details class="species-question-sources"><summary>${state.lang === 'vi' ? 'Nguồn tham khảo' : 'References'}</summary>${refs.map(ref => ref.url ? `<p><a href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer">${esc(ref.label)} ${icon('external', 13)}</a></p>` : `<p>${esc(ref.label)}</p>`).join('')}</details>`;
  }

  const playUrl = (() => { const u = new URL(baseUrl.href); u.search = ''; u.hash = ''; u.searchParams.set('event', eventCode); return u.href; })();

  const E = window.MG_ENV;
  const ev = k => E.text[state.lang][k] || k;
  const selectedMonth = () => { const m = Number(String(state.date).split('-')[1]); return m >= 1 && m <= 12 ? m : 1; };
  const referenceSalinity = () => E.sites[state.site].salinity[selectedMonth() - 1];
  const salinity = () => state.salinityOverride === null ? referenceSalinity() : Number(state.salinityOverride);

  function assessment(speciesId = state.species) {
    const val = salinity(), out = { points: 60, checks: [], reasons: [] };
    const range = E.referenceRanges[speciesId];
    if (range) {
      const matches = val >= range[0] && val <= range[1];
      out.points += matches ? 15 : -10;
      out.checks.push({ good: matches, label: matches ? ev('salinityInRange') : ev('salinityOutRange') });
      out.reasons.push(matches ? ev('rangeMatch') : ev('rangeDifferent'));
    } else {
      out.checks.push({ good: null, label: ev('noSpeciesThreshold') });
      out.reasons.push(ev('noSuClaim'));
    }
    if (speciesId === 'su') {
      if (state.soil === 'firm') {
        out.points += 11; out.checks.push({ good: true, label: ev('suSoilGood') });
      } else {
        out.points += state.soil === 'sand' ? -11 : -7;
        out.checks.push({ good: false, label: ev('suSoilCheck') });
      }
      if (state.tide === 'low' || state.tide === 'medium') {
        out.points += 10; out.checks.push({ good: true, label: ev('suTideGood') });
      } else {
        out.points -= 11; out.checks.push({ good: false, label: ev('suTideRisk') });
      }
    } else {
      if (state.soil === 'mud') { out.points += 11; out.checks.push({ good: true, label: ev('mudHelpful') }); }
      if (state.soil === 'firm') { out.points += 3; out.checks.push({ good: null, label: ev('otherSoilFirm') }); }
      if (state.soil === 'mixed') { out.points += 2; out.checks.push({ good: null, label: ev('mixedNeedsCheck') }); }
      if (state.soil === 'sand') { out.points -= 11; out.checks.push({ good: false, label: ev('sandNeedsCheck') }); }
      if (state.tide === 'medium') { out.points += 10; out.checks.push({ good: true, label: ev('tideMedium') }); }
      if (state.tide === 'low') { out.points -= 7; out.checks.push({ good: false, label: ev('tideLow') }); }
      if (state.tide === 'high') { out.points -= 11; out.checks.push({ good: false, label: ev('tideHigh') }); }
    }
    if (state.site === 'exposed') { out.points -= 22; out.checks.push({ good: false, label: ev('waveExposed') }); }
    out.points = Math.min(95, Math.max(5, out.points));
    out.label = out.points >= 80 ? ev('highScreen') : out.points >= 60 ? ev('reviewScreen') : ev('poorScreen');
    out.level = out.points >= 80 ? 'good' : out.points >= 60 ? 'warn' : 'risk';
    return out;
  }

  function salinityChart() {
    const vals = E.sites[state.site].salinity, w = 760, h = 160, pad = 28;
    const pos = (v, i) => [pad + i * (w - pad * 2) / 11, h - 24 - v * 2.65];
    const points = vals.map((v, i) => pos(v, i).join(',')).join(' ');
    const months = vals.map((v, i) => {
      const [x, y] = pos(v, i); const active = (i + 1) === selectedMonth();
      return `<g><circle cx="${x}" cy="${y}" r="${active ? 7 : 4}" fill="${active ? '#cef46f' : '#2f9d81'}" stroke="#104236" stroke-width="${active ? 3 : 0}"/><text x="${x}" y="${h - 4}" text-anchor="middle" class="chart-month">${i + 1}</text>${active ? `<text x="${x}" y="${Math.max(18, y - 14)}" text-anchor="middle" class="chart-value">${v}‰</text>` : ''}</g>`;
    }).join('');
    return `<svg class="salinity-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(ev('chartAlt'))}"><line x1="${pad}" y1="${h - 24}" x2="${w - pad}" y2="${h - 24}" stroke="#c2d6cb" stroke-width="1"/><line x1="${pad}" y1="${h - 24 - 20 * 2.65}" x2="${w - pad}" y2="${h - 24 - 20 * 2.65}" stroke="#d9e8e0" stroke-dasharray="6 7" stroke-width="1"/><polyline points="${points}" fill="none" stroke="#1b836b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>${months}</svg>`;
  }

  function envPanel() {
    const a = assessment(); const val = salinity(); const range = E.referenceRanges[state.species];
    const options = (values, current) => values.map(([key, label]) => `<option value="${key}" ${current === key ? 'selected' : ''}>${esc(ev(label))}</option>`).join('');
    return `<section class="env-panel">
      <div class="env-title"><div><span class="env-overline">${esc(ev('labEyebrow'))}</span><h2>${esc(ev('labTitle'))}</h2><p>${esc(ev('labSubtitle'))}</p></div></div>
      <div class="env-metrics">
        <div class="env-main-metric">
          <small>${esc(ev('waterSalinity'))}</small>
          <strong>${val}<span>‰</span></strong>
          <div class="env-range"><input aria-label="${esc(ev('waterSalinity'))}" type="range" id="env-salinity" min="0" max="40" step="1" value="${val}"><div class="env-range-label"><span>0‰</span><span>20‰</span><span>40‰</span></div></div>
          <small>${esc(ev('sliderHint'))}</small>
        </div>
        <div class="env-selects">
          <label>${esc(ev('substrate'))}<select id="env-soil">${options([['mud', 'soilMud'], ['firm', 'soilFirm'], ['mixed', 'soilMixed'], ['sand', 'soilSand']], state.soil)}</select></label>
          <label>${esc(ev('tide'))}<select id="env-tide">${options([['low', 'tideLowChoice'], ['medium', 'tideMediumChoice'], ['high', 'tideHighChoice']], state.tide)}</select></label>
        </div>
      </div>
      <div class="env-chart-header"><strong>${esc(ev('monthlyProfile'))} — ${esc(localized(site()).title)}</strong><small>${esc(ev('monthSelected'))} ${selectedMonth()}</small></div>
      ${salinityChart()}
      <p class="env-chart-caption">${esc(ev('sampleNotice'))}</p>
      <div class="env-action">
        <div><strong>${esc(ev('speciesGuide'))}</strong><p>${range ? `${esc(localized(species()).title)}: ${range[0]}–${range[1]}‰ (${ev('indicativeOnly')})` : esc(ev('suMissing'))}</p></div>
        <button class="button button-dark" type="button" data-act="assess">${esc(ev('assessButton'))} ${icon('arrowUpRight', 16)}</button>
      </div>
      ${state.analysisShown ? `<div class="env-assessment">
        <div class="env-assessment-head">
          <div><span class="env-overline">${esc(ev('assessmentTitle'))}</span><h3>${esc(localized(species()).title)} — ${esc(a.label)}</h3></div>
          <div class="assessment-orb ${a.level}"><strong>${a.points === null ? '—' : a.points}</strong><small>/100</small></div>
        </div>
        <div class="env-checks">${a.checks.map(c => `<div class="env-check ${c.good === null ? 'neutral' : c.good ? 'positive' : 'negative'}">${icon(c.good === null ? 'neutral' : c.good ? 'check' : 'alert', 17)}<span>${esc(c.label)}</span></div>`).join('')}</div>
        <div class="env-compare"><strong>${esc(ev('compare'))}</strong><div class="env-compare-grid">${D.species.map(sp => { const x = assessment(sp.id); return `<div class="env-compare-card ${sp.id === state.species ? 'focused' : ''}"><span>${esc(localized(sp).title)}</span><strong>${x.points === null ? '—' : x.points}<small>/100</small></strong></div>`; }).join('')}</div></div>
      </div>` : ''}
      <div class="env-sources"><strong>${esc(ev('readSources'))}</strong><a href="https://phapcheonline.vn/wp-content/uploads/2021/08/tieu-chuan-quoc-gia-tcvn-8761-3-2020-khao-nghiem-gia-tri-canh-tac-va-gia-tri-su-dung-cay-ngap-man.pdf#page=8" target="_blank" rel="noopener noreferrer">TCVN 8761-3:2020 ${icon('external', 12)}</a><a href="https://media.afocosec.org/2020/07/AFoCO-3.-Plantation-guideline-EN.pdf" target="_blank" rel="noopener noreferrer">AFoCO Guide ${icon('external', 12)}</a><a href="https://vafs.gov.vn/vn/wp-content/uploads/sites/2/2022/10/Bai-10.-Le-Van-Thanh.pdf" target="_blank" rel="noopener noreferrer">VAFS Study ${icon('external', 12)}</a><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC4805295/" target="_blank" rel="noopener noreferrer">PLOS ONE ${icon('external', 12)}</a></div>
    </section>`;
  }

  function envSummary() {
    return `<div class="environment-summary"><strong>${esc(ev('fieldSnapshot'))}</strong><span>${esc(ev('waterSalinity'))}: <b>${salinity()}‰</b></span><span>${esc(ev('substrate'))}: <b>${esc(ev(({ mud: 'soilMud', firm: 'soilFirm', mixed: 'soilMixed', sand: 'soilSand' })[state.soil]))}</b></span><span>${esc(ev('tide'))}: <b>${esc(ev(({ low: 'tideLowChoice', medium: 'tideMediumChoice', high: 'tideHighChoice' })[state.tide]))}</b></span></div>`;
  }

  let poller = null;
  function viewportTop() { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {} }
  let lifeTicker = null;
  const stageWords = {
    vi: {
      real: 'Ảnh tư liệu loài',
      researchTip: 'Xem tài liệu nghiên cứu',
      missing: 'Đang cập nhật ảnh',
      source: 'Nguồn ảnh',
      guide: 'Xem hướng dẫn',
      imageError: 'Không tải được ảnh',
      research: 'Nguồn nghiên cứu'
    },
    en: {
      real: 'Species reference photo',
      researchTip: 'View research source',
      missing: 'Photo unavailable',
      source: 'Photo credit',
      guide: 'Read source guide',
      imageError: 'Image unavailable',
      research: 'Research source'
    }
  };
  const wt = key => stageWords[state.lang][key];
  const mediaFor = key => M.species[key] || M.species.ban;
  const referenceTreePhoto = key => mediaFor(key).frames[3]?.src || mediaFor(key).card;
  const photo = (url, alt, cls = '') => url
    ? `<img class="${cls}" src="${esc(url)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer">`
    : `<span class="photo-unavailable" role="img" aria-label="${esc(wt('missing'))}">${esc(wt('missing'))}</span>`;

  function scene(phase = 2, storm = false, dead = false) {
    const selected = mediaFor(state.species);
    const index = state.stagePreview === null ? Math.max(0, Math.min(3, phase - 1)) : state.stagePreview;
    const shot = selected.frames[index];
    const label = phase === 4 ? localized(species()).title : (state.lang === 'vi' ? shot.vi : shot.en);
    const note = phase === 4
      ? (state.lang === 'vi' ? 'Ảnh tư liệu loài trong môi trường tự nhiên.' : 'Reference photograph in natural mangrove habitat.')
      : (state.lang === 'vi' ? shot.noteVi : shot.noteEn);
    const credit = shot.author === '—' ? wt('guide') : `${shot.author} (${shot.license})`;
    return `<div class="forest-scene photo-forest ${storm ? 'has-storm' : ''} ${dead ? 'has-dead-tree' : ''}">
      <div class="real-photo-stage">
        ${shot.src ? photo(shot.src, `${find(D.species, state.species).latin}: ${label}`, 'real-photo') : ''}
      </div>
      <div class="real-stage-glass"><span class="real-chip">${esc(wt('real'))}</span><h3>${esc(label)}</h3><p>${esc(note)}</p>${shot.source ? `<a class="photo-source" href="${esc(shot.source)}" target="_blank" rel="noopener noreferrer">${esc(wt('source'))}: ${esc(credit)} ${icon('external', 12)}</a>` : ''}${(state.species === 'ban' || state.species === 'su') && (index === 1 || index === 2) ? `<a class="research-stage-link" href="${esc((state.species === 'su' && index === 1) ? 'https://env.gov.lk/web/images/downloads/biodiversity_division/publications/National_Guidelines_for_the_Restoration_of_Mangrove_Ecosystems_of_Sri_Lanka.pdf#page=127' : selected.guide)}" target="_blank" rel="noopener noreferrer">${esc(wt('researchTip'))} ${icon('external', 12)}</a>` : ''}</div>
      ${storm ? `<div class="storm-ribbon">${esc(tr('stormLabel'))}</div>` : ''}
      ${dead ? `<div class="dead-ribbon">${esc(tr('dead'))}</div>` : ''}
    </div>`;
  }

  function shell(inner) {
    return `<div class="app-bg"><div class="layout">
      <header class="topbar">
        <button class="identity" type="button" data-act="home" aria-label="Home">
          <span class="brand-symbol">${icon('brand', 26)}</span>
          <span class="brand-lines"><strong>MANGROVE <span>GUARDIAN</span></strong><small>${esc(tr('edition'))}</small></span>
        </button>
        <div class="top-actions">
          <div class="language-switch" role="group" aria-label="Language">
            <button type="button" data-lang="vi" aria-pressed="${state.lang === 'vi'}" class="${state.lang === 'vi' ? 'active' : ''}">VI</button>
            <button type="button" data-lang="en" aria-pressed="${state.lang === 'en'}" class="${state.lang === 'en' ? 'active' : ''}">EN</button>
          </div>
          <button class="nav-host" data-act="${state.page === 'host' ? 'home' : 'host'}" type="button">
            ${icon(state.page === 'host' ? 'arrowLeft' : 'forestGrid', 16)}
            <span>${esc(state.page === 'host' ? tr('navGame') : tr('navHost'))}</span>
          </button>
        </div>
      </header>
      <main>${inner}</main>
    </div></div>`;
  }

  function home() {
    return shell(`<section class="hero">
      <div class="hero-photo"></div>
      <div class="hero-shade"></div>
      <div class="hero-inner">
        <div class="hero-content">
          <div class="eyebrow">${esc(tr('heroLabel'))}</div>
          <h1>${esc(tr('heroTitle1'))}<br><em>${esc(tr('heroTitle2'))}</em></h1>
          <p class="hero-description">${esc(tr('heroBody'))}</p>
          <div class="hero-buttons">
            <button data-act="setup" type="button" class="button button-lime button-large">${icon('sprout', 18)} <span>${esc(tr('start'))}</span> ${icon('arrowUpRight', 16)}</button>
            <button data-act="host" type="button" class="button button-glass button-large">${icon('forestGrid', 17)} <span>${esc(tr('explore'))}</span> ${icon('arrowUpRight', 16)}</button>
          </div>
          <div class="hero-meta">
            <span>${icon('clock', 16)} ${esc(tr('duration'))}</span>
            <i></i>
            <span>${icon('smartphone', 16)} ${esc(tr('phone'))}</span>
            <i></i>
            <span>${icon('compass', 16)} ${esc(tr('five'))}</span>
          </div>
        </div>
        <div class="hero-info">
          <span class="info-title">${esc(tr('missionTitle'))}</span>
          <p>${esc(tr('missionBody'))}</p>
          <span class="info-line"></span>
          <small>${esc(tr('loopTag'))}</small>
        </div>
      </div>
      <div class="hero-bottom">
        <span>${icon('sprout', 15)} ${esc(tr('tagline'))}</span>
        <span>${icon('mapPin', 15)} ${esc(tr('locationLabel'))}</span>
      </div>
    </section>
    <section class="feature-section">
      <div class="section-top">
        <span class="eyebrow dark">${esc(tr('science'))}</span>
        <h2>${esc(tr('missionTitle'))}</h2>
      </div>
      <div class="features">
        ${[
          ['01', 'sitePin', 'fact1Title', 'fact1'],
          ['02', 'shieldLeaf', 'fact2Title', 'fact2'],
          ['03', 'wavesWind', 'fact3Title', 'fact3']
        ].map(([n, ic, title, body]) => `<article class="feature"><span class="feature-no">${n}</span><div class="feature-glyph">${icon(ic, 24)}</div><h3>${esc(tr(title))}</h3><p>${esc(tr(body))}</p></article>`).join('')}
      </div>
    </section>`);
  }

  function setup() {
    const chosenSite = site(), chosenSpecies = species();
    return shell(`<div class="page-header">
        <button class="plain-back" data-act="home" type="button">${icon('arrowLeft', 16)} ${esc(tr('back'))}</button>
        <span class="eyebrow dark">${esc(tr('design'))}</span>
        <h1>${esc(tr('setupTitle'))}</h1>
        <p>${esc(tr('setupSubtitle'))}</p>
      </div>
      <div class="setup-layout">
        <section class="panel setup-form">
          <div class="field-group">
            <label class="field-label" for="nickname">${esc(tr('nickname'))}<small>${esc(tr('nicknameHint'))}</small></label>
            <input type="text" id="nickname" maxlength="28" placeholder="${esc(tr('nicknamePlaceholder'))}" autocomplete="off" value="${esc(state.nickname)}">
          </div>
          <div class="field-group">
            <div class="field-head-row">
              <div class="field-label">${esc(tr('site'))}</div>
              <details class="site-photo-credits"><summary>${esc(tr('sourceSite'))}</summary>${D.sites.map(s => { const item = M.siteInfo[s.id]; return `<a href="${esc(item.source)}" target="_blank" rel="noopener noreferrer">${esc(localized(s).title)}: ${esc(item.author)} (${esc(item.license)}) — ${esc(state.lang === 'vi' ? item.placeVi : item.placeEn)}</a>`; }).join('')}</details>
            </div>
            <div class="choice-grid site-grid">${D.sites.map(s => `<button class="select-card ${state.site === s.id ? 'selected' : ''}" type="button" data-site="${s.id}" aria-pressed="${state.site === s.id}"><span class="choice-photo">${photo(M.sites[s.id], localized(s).title)}</span><span class="select-card-text"><strong>${esc(localized(s).title)}</strong><small>${esc(localized(s).short)}</small></span></button>`).join('')}</div>
          </div>
          <div class="field-group">
            <div class="field-label">${esc(tr('species'))}</div>
            <div class="choice-grid">${D.species.map(s => `<button class="select-card ${state.species === s.id ? 'selected' : ''}" type="button" data-species="${s.id}" aria-pressed="${state.species === s.id}"><span class="choice-photo">${photo(referenceTreePhoto(s.id), localized(s).title)}</span><span class="select-card-text"><strong>${esc(localized(s).title)}</strong><small><i>${esc(s.latin)}</i></small></span></button>`).join('')}</div>
          </div>
          ${quizPreview()}
          <div class="field-group">
            <label class="field-label" for="plant-date">${esc(tr('date'))}</label>
            <input type="date" id="plant-date" value="${esc(state.date)}">
            <small class="helper">${esc(tr('dateHint'))}</small>
          </div>
          ${envPanel()}
          <div class="tip"><strong>${icon('mapPin', 16)} ${esc(tr('siteInfo'))}: ${esc(localized(chosenSite).title)}</strong><p>${esc(localized(chosenSite).hint)}</p></div>
          <button class="button button-dark button-large full" type="button" data-act="start"><span>${esc(tr('startTree'))}</span> ${icon('arrowUpRight', 18)}</button>
        </section>
        <aside class="setup-visual">
          <div class="setup-photo">${scene(4, false, false, localized(chosenSpecies).title)}</div>
          <div class="mini-science"><h3>${esc(tr('setupLessonTitle'))}</h3><p>${esc(tr('setupLesson'))}</p></div>
        </aside>
      </div>`);
  }

  function play() {
    const e = events()[state.round], txt = localized(e), done = state.choice !== null, good = state.choice === e.correct;
    const dead = state.health === 0;
    return shell(`<div class="game-progress">
        <span>${esc(tr('challenge'))} ${state.round + 1} ${esc(tr('of'))} ${events().length}</span>
        <div class="steps">${events().map((_, i) => `<i class="${i <= state.round ? 'filled' : ''}"></i>`).join('')}</div>
        <span>${esc(tr('environmentFocus'))}</span>
      </div>
      <div class="game-layout">
        <section class="game-main panel">
          <div class="game-heading">
            <span class="game-tag">${esc(tr('environmentFocus'))}</span>
            <span class="muted-label">${esc(localized(species()).title)} — ${esc(localized(site()).title)}</span>
          </div>
          ${scene(4, !!e.storm, dead)}
          ${envSummary()}
          <div class="health-row">
            <div class="health-item"><div class="health-label"><span>${icon('heartPulse', 16)} ${esc(tr('health'))}</span><strong>${state.health}%</strong></div><div class="meter"><span style="width:${state.health}%;background:${state.health < 36 ? 'linear-gradient(90deg,#dd955d,#b74c45)' : 'linear-gradient(90deg,#87d28d,#2f875e)'}"></span></div></div>
            <div class="health-item"><div class="health-label"><span>${icon('award', 16)} ${esc(tr('knowledge'))}</span><strong>${state.score}/100</strong></div><div class="meter"><span style="width:${state.score}%"></span></div></div>
          </div>
        </section>
        <section class="quiz-panel panel">
          <div class="quiz-kicker">
            <span class="eyebrow dark">${esc(tr('challenge'))} ${String(state.round + 1).padStart(2, '0')}</span>
            <span class="quiz-tag-pill">${esc(txt.tag)}</span>
          </div>
          <p class="species-quiz-label">${esc(localized(species()).title)}</p>
          <h2>${esc(txt.title)}</h2>
          <p class="quiz-description">${esc(txt.desc)}</p>
          <div class="answers">${txt.answers.map((answer, i) => `<button type="button" class="answer ${done && i === e.correct ? 'correct' : ''} ${done && i === state.choice && i !== e.correct ? 'incorrect' : ''}" data-answer="${i}" ${done ? 'disabled' : ''}><span class="answer-id">${'ABC'[i]}</span><span>${esc(answer)}</span><span class="answer-icon">${icon('arrowUpRight', 15)}</span></button>`).join('')}</div>
          ${done ? `<div class="feedback ${good ? 'positive' : 'negative'}"><strong>${icon(good ? 'check' : 'info', 18)} ${esc(good ? tr('right') : tr('wrong'))}</strong><p>${esc(txt.explain)}</p>${quizSources(e)}<button class="button button-dark full" type="button" data-act="next"><span>${esc(state.health === 0 || state.round === events().length - 1 ? tr('seeResults') : tr('next'))}</span> ${icon('arrowRight', 17)}</button></div>` : `<p class="quiz-note">${esc(tr('questionNote'))}</p>`}
        </section>
      </div>`);
  }

  function result() {
    const alive = state.health > 0;
    const percent = state.answers.length ? Math.round(100 * state.correct / state.answers.length) : 0;
    return shell(`<div class="result-panel panel">
      <div class="result-top-photo">${scene(4, false, !alive)}</div>
      <div class="result-body">
        <span class="eyebrow dark">${esc(tr('resultEyebrow'))}</span>
        <h1>${esc(alive ? tr('resultAlive') : tr('resultDead'))}</h1>
        <p>${esc(alive ? tr('resultAliveBody') : tr('resultDeadBody'))}</p>
        ${envSummary()}
        <div class="result-numbers">
          <div><strong>${state.score}</strong><small>${esc(tr('score'))}</small></div>
          <div><strong>${percent}%</strong><small>${esc(tr('accuracy'))}</small></div>
          <div><strong>${state.health}%</strong><small>${esc(tr('lastHealth'))}</small></div>
        </div>
        <div class="result-lesson"><strong>${icon('sprout', 17)} ${esc(tr('lessonTitle'))}</strong><p>${esc(tr('lessonBody'))}</p></div>
        <div class="result-actions">
          <button class="button button-dark" type="button" data-act="host">${icon('forestGrid', 16)} <span>${esc(tr('viewForest'))}</span> ${icon('arrowUpRight', 16)}</button>
          <button class="button button-outline" type="button" data-act="restart">${icon('refresh', 16)} <span>${esc(tr('playAgain'))}</span></button>
        </div>
        ${connected && state.saveKey && state.saveKey !== 'saveLocal' ? `<p class="save-status">${esc(tr(state.saveKey))}</p>` : ''}
      </div>
    </div>`);
  }

  function uid() {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.floor(Math.random() * 16); return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  }
  function activitiesLocal() { try { return JSON.parse(localStorage.getItem(localKey) || '[]'); } catch { return []; } }
  function saveActivityLocal(row) {
    const items = activitiesLocal().filter(x => !(x.player_id === row.player_id && x.stage === row.stage));
    items.push(row); try { localStorage.setItem(localKey, JSON.stringify(items.slice(-1500))); } catch {}
  }
  function pendingGet() { try { return JSON.parse(localStorage.getItem(pendingKey) || '[]'); } catch { return []; } }
  function pendingSet(items) { try { localStorage.setItem(pendingKey, JSON.stringify(items)); } catch {} }
  function enqueueActivity(row) {
    const pending = pendingGet();
    if (!pending.some(x => x.player_id === row.player_id && x.stage === row.stage)) pending.push(row);
    pendingSet(pending);
  }
  function aggregateActivities(items) {
    const groups = new Map();
    [...items].sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || ''))).forEach(a => {
      if (!a || !['plant', 'finish'].includes(a.stage) || !['ban', 'trang', 'su'].includes(a.species) || !['estuary', 'sheltered', 'exposed'].includes(a.site)) return;
      const prior = groups.get(a.player_id);
      if (!prior || a.stage === 'finish' || prior.stage !== 'finish') groups.set(a.player_id, a);
    });
    return [...groups.values()].sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
  }
  let sending = Promise.resolve(true);
  async function flushPending() {
    if (!connected) return false;
    sending = sending.catch(() => false).then(async () => {
      let ok = true;
      for (const row of pendingGet()) {
        try {
          await api('mg_activity?on_conflict=event_code,player_id,stage', {
            method: 'POST', headers: { 'Content-Type': 'application/json', 'Prefer': 'resolution=ignore-duplicates,return=minimal' },
            body: JSON.stringify(row)
          });
          pendingSet(pendingGet().filter(x => !(x.player_id === row.player_id && x.stage === row.stage)));
        } catch (err) { console.warn('Mangrove sync:', err); ok = false; break; }
      }
      return ok;
    });
    return sending;
  }
  async function recordActivity(stage) {
    const row = {
      event_code: eventCode, player_id: state.playerId, stage,
      nickname: state.nickname, site: state.site, species: state.species, plant_date: state.date,
      health: state.health, score: state.score, correct: state.correct,
      total: stage === 'plant' ? 0 : state.answers.length,
      survived: stage === 'plant' ? null : state.health > 0,
      created_at: new Date().toISOString()
    };
    saveActivityLocal(row);
    if (connected) enqueueActivity(row);
    return connected ? flushPending() : false;
  }
  function switchRoom() {
    const input = $('#room-input');
    const code = String(input?.value || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!/^[A-Z0-9]{4,16}$/.test(code)) { toast(tr('roomInvalid')); return; }
    const u = new URL(location.href); u.search = ''; u.searchParams.set('event', code); u.searchParams.set('view', 'host');
    location.assign(u.href);
  }
  function createRoom() {
    const code = 'HP' + Math.random().toString(36).slice(2, 8).toUpperCase().replace(/[^A-Z0-9]/g, '').padEnd(6, '7');
    const u = new URL(location.href); u.search = ''; u.searchParams.set('event', code); u.searchParams.set('view', 'host');
    location.assign(u.href);
  }

  function host() {
    const rows = state.hostRows;
    const count = rows.length;
    const finished = rows.filter(r => r.stage === 'finish');
    const growing = rows.filter(r => r.stage === 'plant');
    const alive = finished.filter(r => r.survived).length;
    const survived = finished.length ? Math.round(100 * alive / finished.length) : 0;
    const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=10&data=${encodeURIComponent(playUrl)}`;
    const slots = Math.max(60, Math.min(120, Math.ceil(count / 10) * 10));
    return shell(`<div class="host-heading">
        <div>
          <span class="eyebrow dark">${esc(tr('forestEyebrow'))}</span>
          <h1>${esc(tr('forestTitle'))}</h1>
          <p>${esc(tr('forestSub'))}</p>
          <div class="host-controls">
            <button class="button button-outline" type="button" data-act="copy">${icon('copy', 15)} <span>${esc(tr('copy'))}</span></button>
            <button class="button button-outline" type="button" data-act="refresh">${icon('refresh', 15)} <span>${esc(tr('refresh'))}</span></button>
          </div>
        </div>
        <div class="qr-card">
          ${shareReady ? `<img src="${esc(qrSrc)}" alt="QR Mangrove Guardian" width="148" height="148" loading="lazy">` : `<div class="qr-placeholder">${icon('qr', 44)}</div>`}
          <div>
            <strong>${esc(tr('scan'))}</strong>
            <small>${esc(shareReady ? tr('qrHelp') : tr('qrRoomHint'))}</small>
            <span class="qr-code-label">${esc(eventCode)}</span>
            ${shareReady ? `<a href="${esc(playUrl)}" class="event-link" target="_blank" rel="noopener noreferrer">${esc(playUrl)}</a>` : ''}
          </div>
        </div>
      </div>
      <div class="room-panel">
        <label>${esc(tr('roomCode'))}<input id="room-input" maxlength="16" value="${esc(eventCode)}" aria-label="${esc(tr('roomCode'))}" spellcheck="false"></label>
        <button class="button button-dark" type="button" data-act="room-open">${esc(tr('joinRoom'))}</button>
        <button class="button button-outline" type="button" data-act="room-new">${esc(tr('newRoom'))}</button>
        ${connected ? `<span class="room-status">${esc(tr('liveSync'))}</span>` : ''}
      </div>
      <div class="host-stats">
        <article><strong>${count}</strong><small>${esc(tr('participants'))}</small></article>
        <article><strong>${growing.length}</strong><small>${esc(tr('inProgress'))}</small></article>
        <article><strong>${alive}</strong><small>${esc(tr('survivors'))}</small></article>
        <article><strong>${survived}%</strong><small>${esc(tr('survivalRate'))}</small></article>
      </div>
      <div class="host-layout">
        <section class="panel community-panel">
          <div class="block-title"><h2>${esc(tr('community'))}</h2><p>${esc(tr('communitySub'))}</p></div>
          <div class="forest-map"><div class="forest-grid">${Array.from({ length: slots }, (_, i) => `<div class="forest-cell ${rows[i] ? 'occupied' : ''} ${rows[i]?.stage === 'plant' ? 'growing' : ''} ${rows[i]?.stage === 'finish' && !rows[i]?.survived ? 'withered' : ''}" title="${rows[i] ? esc(rows[i].nickname) : ''}">${rows[i] ? photo(referenceTreePhoto(rows[i].species), find(D.species, rows[i].species).latin) : ''}</div>`).join('')}</div></div>
        </section>
        <section class="panel activity-panel">
          <div class="block-title"><h2>${esc(tr('recent'))}</h2><p>${esc(tr('recentSub'))}</p></div>
          <div class="activities">${rows.length ? rows.slice(0, 12).map(row => `<div class="activity"><span class="activity-icon">${photo(referenceTreePhoto(row.species), find(D.species, row.species).latin)}</span><div><strong>${esc(row.nickname)}</strong><small>${esc(localized(find(D.sites, row.site)).title)}, ${esc(localized(find(D.species, row.species)).title)}${row.stage === 'finish' ? ' — ' + (Number(row.score) || 0) + ' ' + tr('scoreUnit') : ''}</small></div><span class="activity-status ${row.stage === 'plant' ? 'growing' : !row.survived ? 'failed' : ''}">${esc(row.stage === 'plant' ? tr('growing') : row.survived ? tr('stillAlive') : tr('didNotSurvive'))}</span></div>`).join('') : `<p class="no-activity">${esc(tr('waiting'))}</p>`}</div>
        </section>
      </div>
      ${connected && state.hostStatus ? `<p class="sync-status">${esc(state.hostStatus)}</p>` : ''}`);
  }

  function render() { document.documentElement.lang = state.lang; root.innerHTML = ({ home, setup, play, result, host }[state.page] || home)(); }
  function stopLife() { if (lifeTicker) clearInterval(lifeTicker); lifeTicker = null; state.autoLife = false; }
  function toggleLife() {
    if (state.autoLife) { stopLife(); render(); return; }
    state.autoLife = true; state.stagePreview = 0; render();
    lifeTicker = setInterval(() => {
      if (!['setup', 'play', 'result'].includes(state.page)) { stopLife(); return; }
      state.stagePreview = (state.stagePreview + 1) % 4; render();
    }, 2700);
  }
  function setLanguage(lang) { if (lang !== 'vi' && lang !== 'en') return; state.lang = lang; try { localStorage.setItem('mg-lang-v5', lang); } catch {} render(); }
  function toast(msg) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; document.body.appendChild(el); setTimeout(() => el.remove(), 2600); }
  function start() {
    if (state.page !== 'setup') return;
    stopLife(); state.stagePreview = null;
    state.nickname = ($('#nickname')?.value || state.nickname || '').trim().slice(0, 28) || (state.lang === 'vi' ? `Người trồng ${Math.floor(100 + Math.random() * 900)}` : `Planter ${Math.floor(100 + Math.random() * 900)}`);
    state.date = $('#plant-date')?.value || state.date;
    state.health = Math.max(25, Math.min(90, 35 + Math.round((assessment().points ?? 55) * 0.55)));
    state.round = 0; state.correct = 0; state.score = 0; state.choice = null; state.answers = [];
    state.saved = false; state.saveKey = null; state.playerId = uid();
    changePage('play'); recordActivity('plant');
  }
  function pickAnswer(index) {
    stopLife(); state.stagePreview = null;
    if (state.page !== 'play' || state.choice !== null) return;
    const e = events()[state.round];
    if (index < 0 || index >= e.vi.answers.length) return;
    state.choice = index;
    const good = index === e.correct;
    state.answers.push({ question: state.round, answer: index, correct: good });
    if (good) { state.correct++; state.score += 20; state.health = Math.min(100, state.health + (e.deltaGood ?? 7)); }
    else { state.health = Math.max(0, state.health + e.deltaBad); }
    render();
  }
  function next() {
    stopLife(); state.stagePreview = null;
    if (state.health === 0 || state.round === events().length - 1) { changePage('result'); if (!state.saved) saveResult(); return; }
    state.round++; state.choice = null; render(); viewportTop();
  }
  async function api(path, opts = {}) {
    const url = String(cfg.supabaseUrl || '').replace(/\/$/, '');
    const key = String(cfg.supabaseAnonKey || '');
    const headers = { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), ...opts.headers };
    const res = await fetch(`${url}/rest/v1/${path}`, { ...opts, headers });
    if (!res.ok) throw new Error(`HTTP ${res.status} ${String(await res.text().catch(() => '')).slice(0, 120)}`);
    if (res.status === 204 || res.status === 201 && !res.headers.get('content-type')?.includes('json')) return null;
    return res.json();
  }
  async function saveResult() {
    state.saved = true; state.saveKey = connected ? 'saving' : 'saveLocal';
    render(); const success = await recordActivity('finish');
    state.saveKey = connected ? (success ? 'saved' : 'saveError') : 'saveLocal';
    if (state.page === 'result') render();
  }
  async function loadHost() {
    if (state.page !== 'host' || state.hostLoading) return;
    if (!connected) { state.hostRows = aggregateActivities(activitiesLocal()); state.hostStatus = ''; render(); return; }
    state.hostLoading = true;
    try {
      const rows = await api(`mg_activity?event_code=eq.${encodeURIComponent(eventCode)}&select=created_at,event_code,player_id,stage,nickname,site,species,plant_date,health,score,correct,total,survived&order=created_at.desc&limit=1500`, { method: 'GET' });
      const localPending = pendingGet();
      const map = new Map();
      for (const row of [...(rows || []), ...localPending]) map.set(`${row.player_id}:${row.stage}`, row);
      state.hostRows = aggregateActivities([...map.values()]);
      state.hostStatus = `${tr('hostUpdated')}: ${new Date().toLocaleTimeString(state.lang === 'vi' ? 'vi-VN' : 'en-US')}`;
    } catch (err) {
      console.warn('Host sync:', err);
      state.hostRows = aggregateActivities(activitiesLocal());
      state.hostStatus = tr('hostError');
    } finally {
      state.hostLoading = false;
      if (state.page === 'host' && document.activeElement?.id !== 'room-input') render();
    }
  }
  function changePage(page) {
    stopLife(); state.stagePreview = null; state.page = page; render(); viewportTop();
    if (poller) { clearInterval(poller); poller = null; }
    if (page === 'host') { loadHost(); poller = setInterval(() => { if (state.page === 'host') loadHost(); }, 4000); }
  }
  root.addEventListener('error', evt => {
    const im = evt.target; if (!im || im.tagName !== 'IMG') return;
    const key = im.getAttribute('src');
    const backup = key === M.species.ban.card || key === M.species.ban.frames[0].src ? './assets/real/ban-fruit-fallback.webp'
      : key === M.species.su.card || key === M.species.su.frames[0].src ? './assets/real/su-fruit-fallback.webp' : '';
    if (backup) { im.setAttribute('src', backup); return; }
    const holder = document.createElement('span'); holder.className = 'photo-unavailable'; holder.textContent = wt('imageError'); im.replaceWith(holder);
  }, true);
  root.addEventListener('click', evt => {
    const langBtn = evt.target.closest('[data-lang]'); if (langBtn) { setLanguage(langBtn.dataset.lang); return; }
    const siteBtn = evt.target.closest('[data-site]'); if (siteBtn) { state.site = siteBtn.dataset.site; state.soil = E.sites[state.site].soil; state.tide = E.sites[state.site].tide; state.salinityOverride = null; state.analysisShown = false; render(); return; }
    const speciesBtn = evt.target.closest('[data-species]'); if (speciesBtn) { if (state.page !== 'setup' || !D.species.some(s => s.id === speciesBtn.dataset.species)) return; state.species = speciesBtn.dataset.species; state.analysisShown = false; render(); return; }
    const st = evt.target.closest('[data-stage]'); if (st) { stopLife(); state.stagePreview = Number(st.dataset.stage); render(); return; }
    const ans = evt.target.closest('[data-answer]'); if (ans) { pickAnswer(Number(ans.dataset.answer)); return; }
    const action = evt.target.closest('[data-act]')?.dataset.act; if (!action) return;
    evt.preventDefault();
    switch (action) {
      case 'assess': state.analysisShown = true; render(); document.querySelector('.env-assessment')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); break;
      case 'life-toggle': toggleLife(); break;
      case 'home': changePage('home'); break;
      case 'host': changePage('host'); break;
      case 'setup': changePage('setup'); break;
      case 'start': start(); break;
      case 'next': next(); break;
      case 'restart': changePage('setup'); break;
      case 'refresh': loadHost(); break;
      case 'room-open': switchRoom(); break;
      case 'room-new': createRoom(); break;
      case 'copy':
        if (navigator.clipboard?.writeText) { navigator.clipboard.writeText(playUrl).then(() => toast(tr('linkCopied'))).catch(() => toast(tr('linkFail'))); }
        else { toast(tr('linkFail')); }
        break;
    }
  });
  root.addEventListener('keydown', evt => { if (evt.key === 'Enter' && evt.target?.id === 'room-input') { evt.preventDefault(); switchRoom(); } });
  root.addEventListener('input', evt => {
    if (evt.target.id === 'nickname') state.nickname = evt.target.value;
    if (evt.target.id === 'plant-date') state.date = evt.target.value;
    if (evt.target.id === 'env-salinity') {
      state.salinityOverride = Number(evt.target.value);
      state.analysisShown = false;
      const figure = root.querySelector('.env-main-metric strong');
      if (figure) figure.innerHTML = String(state.salinityOverride) + '<span>‰</span>';
    }
  });
  root.addEventListener('change', evt => {
    if (evt.target.id === 'env-salinity') { state.salinityOverride = Number(evt.target.value); state.analysisShown = false; render(); }
    if (evt.target.id === 'env-soil') { state.soil = evt.target.value; state.analysisShown = false; render(); }
    if (evt.target.id === 'env-tide') { state.tide = evt.target.value; state.analysisShown = false; render(); }
    if (evt.target.id === 'plant-date') { state.date = evt.target.value; state.salinityOverride = null; state.analysisShown = false; render(); }
  });
  window.addEventListener('storage', evt => {
    if (evt.key === localKey && state.page === 'host' && !connected) loadHost();
    if (evt.key === 'mg-lang-v5' && ['vi', 'en'].includes(evt.newValue)) setLanguage(evt.newValue);
  });
  window.addEventListener('online', () => { if (connected) flushPending(); });
  render();
  if (connected) flushPending();
  if (state.page === 'host') changePage('host');
})();
