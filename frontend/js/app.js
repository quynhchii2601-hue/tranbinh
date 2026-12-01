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
    hostFilter: 'all', selectedPlotId: null,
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

  /* Phosphor Icons (Duotone, viewBox 0 0 256 256) */
  const SVG_PATHS = {
    wiltedPlant: '<path d="M115 137C72 139 51 117 48 87c37-2 64 13 67 50Zm25-26c15-33 47-35 65-10 7 10 9 20 9 31-31-2-57-7-74-21Z" opacity=".22"/><path d="M119 204c0-38-3-68 19-92 15-16 34-21 49-15m-69 54c-7-17-18-27-34-38M65 205h126m-76-68C72 139 51 117 48 87c37-2 64 13 67 50Zm25-26c15-33 47-35 65-10 7 10 9 20 9 31-31-2-57-7-74-21Z" fill="none" stroke="currentColor" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>',
    brand: '<path d="M232,127.82c.09,33.94-28.41,63.3-62.34,64.16a63.72,63.72,0,0,1-41.66-14,63.71,63.71,0,0,1-41.65,14c-33.93-.86-62.44-30.22-62.35-64.16a64,64,0,0,1,40.13-59.2,68,68,0,0,1,127.74,0A64,64,0,0,1,232,127.82Z" opacity="0.2"/><path d="M198.1,62.59a76,76,0,0,0-140.2,0A71.71,71.71,0,0,0,16,127.8C15.9,166,48,199,86.14,200A72.22,72.22,0,0,0,120,192.47V232a8,8,0,0,0,16,0V192.47A72.17,72.17,0,0,0,168,200l1.82,0C208,199,240.11,166,240,127.8A71.71,71.71,0,0,0,198.1,62.59ZM169.45,184a56.08,56.08,0,0,1-33.45-10v-41l43.58-21.78a8,8,0,1,0-7.16-14.32L136,115.06V88a8,8,0,0,0-16,0v51.06L83.58,120.84a8,8,0,1,0-7.16,14.32L120,156.94v17a56,56,0,0,1-33.45,10C56.9,183.23,31.92,157.52,32,127.84A55.79,55.79,0,0,1,67.11,76a8,8,0,0,0,4.53-4.67,60,60,0,0,1,112.72,0A8,8,0,0,0,188.89,76,55.79,55.79,0,0,1,224,127.84C224.08,157.52,199.1,183.23,169.45,184Z"/>',
    sprout: '<path d="M63.81,192.19c-47.89-79.81,16-159.62,151.64-151.64C223.43,176.23,143.62,240.08,63.81,192.19Z" opacity="0.2"/><path d="M223.45,40.07a8,8,0,0,0-7.52-7.52C139.8,28.08,78.82,51,52.82,94a87.09,87.09,0,0,0-12.76,49c.57,15.92,5.21,32,13.79,47.85l-19.51,19.5a8,8,0,0,0,11.32,11.32l19.5-19.51C81,210.73,97.09,215.37,113,215.94q1.67.06,3.33.06A86.93,86.93,0,0,0,162,203.18C205,177.18,227.93,116.21,223.45,40.07ZM153.75,189.5c-22.75,13.78-49.68,14-76.71.77l88.63-88.62a8,8,0,0,0-11.32-11.32L65.73,179c-13.19-27-13-54,.77-76.71,22.09-36.47,74.6-56.44,141.31-54.06C210.2,114.89,190.22,167.41,153.75,189.5Z"/>',
    mapPinArea: '<path d="M184,80c0,56-56,88-56,88S72,136,72,80a56,56,0,0,1,112,0Z" opacity="0.2"/><path d="M112,80a16,16,0,1,1,16,16A16,16,0,0,1,112,80ZM64,80a64,64,0,0,1,128,0c0,59.95-57.58,93.54-60,94.95a8,8,0,0,1-7.94,0C121.58,173.54,64,140,64,80Zm16,0c0,42.2,35.84,70.21,48,78.5,12.15-8.28,48-36.3,48-78.5a48,48,0,0,0-96,0Zm122.77,67.63a8,8,0,0,0-5.54,15C213.74,168.74,224,176.92,224,184c0,13.36-36.52,32-96,32s-96-18.64-96-32c0-7.08,10.26-15.26,26.77-21.36a8,8,0,0,0-5.54-15C29.22,156.49,16,169.41,16,184c0,31.18,57.71,48,112,48s112-16.82,112-48C240,169.41,226.78,156.49,202.77,147.63Z"/>',
    plant: '<path d="M138.54,149.46C106.62,96.25,149.18,43.05,239.63,48.37,245,138.82,191.75,181.39,138.54,149.46ZM16.26,88.26c-3.8,64.61,34.21,95,72.21,72.21C111.27,122.47,80.87,84.46,16.26,88.26Z" opacity="0.2"/><path d="M247.63,47.89a8,8,0,0,0-7.52-7.52c-51.76-3-93.32,12.74-111.18,42.22-11.8,19.48-11.78,43.16-.16,65.74a71.37,71.37,0,0,0-14.17,26.95L98.33,159c7.82-16.33,7.52-33.36-1-47.49C84.09,89.73,53.62,78,15.79,80.27a8,8,0,0,0-7.52,7.52c-2.23,37.83,9.46,68.3,31.25,81.5A45.82,45.82,0,0,0,63.44,176,54.58,54.58,0,0,0,87,170.33l25,25V224a8,8,0,0,0,16,0V194.51a55.61,55.61,0,0,1,12.27-35,73.91,73.91,0,0,0,33.31,8.4,60.9,60.9,0,0,0,31.83-8.86C234.89,141.21,250.67,99.65,247.63,47.89ZM86.06,146.74l-24.41-24.4a8,8,0,0,0-11.31,11.31l24.41,24.41c-9.61,3.18-18.93,2.39-26.94-2.46C32.47,146.31,23.79,124.32,24,96c28.31-.25,50.31,8.47,59.6,23.81C88.45,127.82,89.24,137.14,86.06,146.74Zm111.06-1.36c-13.4,8.11-29.15,8.73-45.15,2l53.69-53.7a8,8,0,0,0-11.31-11.32L140.65,136c-6.76-16-6.15-31.76,2-45.15,13.94-23,47-35.8,89.33-34.83C232.94,98.34,220.14,131.44,197.12,145.38Z"/>',
    hurricane: '<path d="M148.62,50.68,160,8S48,32,48,128a80,80,0,0,0,59.38,77.32L96,248s112-24,112-120A80,80,0,0,0,148.62,50.68ZM128,152a24,24,0,1,1,24-24A24,24,0,0,1,128,152Z" opacity="0.2"/><path d="M128,96a32,32,0,1,0,32,32A32,32,0,0,0,128,96Zm0,48a16,16,0,1,1,16-16A16,16,0,0,1,128,144Zm30.32-98.64,9.41-35.3A8,8,0,0,0,158.32.18,195.87,195.87,0,0,0,99.67,25.27C60.63,50.37,40,85.89,40,128a88.11,88.11,0,0,0,57.68,82.64l-9.41,35.3a8,8,0,0,0,9.41,9.88,195.87,195.87,0,0,0,58.65-25.09C195.37,205.63,216,170.11,216,128A88.1,88.1,0,0,0,158.32,45.36ZM148.06,217a184.14,184.14,0,0,1-40.68,19.37l7.73-29a8,8,0,0,0-5.67-9.79A72.06,72.06,0,0,1,56,128c0-36.77,17.48-66.72,51.94-89a184.14,184.14,0,0,1,40.68-19.37l-7.73,29a8,8,0,0,0,5.67,9.79A72.06,72.06,0,0,1,200,128C200,164.77,182.52,194.72,148.06,217Z"/>',
    forestGrid: '<path d="M112,56v48a8,8,0,0,1-8,8H56a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8h48A8,8,0,0,1,112,56Zm88-8H152a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V56A8,8,0,0,0,200,48Zm-96,96H56a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V152A8,8,0,0,0,104,144Zm96,0H152a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V152A8,8,0,0,0,200,144Z" opacity="0.2"/><path d="M200,136H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48ZM104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Z"/>',
    arrowUpRight: '<path d="M192,64V168L88,64Z" opacity="0.2"/><path d="M192,56H88a8,8,0,0,0-5.66,13.66L128.69,116,58.34,186.34a8,8,0,0,0,11.32,11.32L140,127.31l46.34,46.35A8,8,0,0,0,200,168V64A8,8,0,0,0,192,56Zm-8,92.69-38.34-38.34h0L107.31,72H184Z"/>',
    arrowRight: '<path d="M216,128l-72,72V56Z" opacity="0.2"/><path d="M221.66,122.34l-72-72A8,8,0,0,0,136,56v64H40a8,8,0,0,0,0,16h96v64a8,8,0,0,0,13.66,5.66l72-72A8,8,0,0,0,221.66,122.34ZM152,180.69V75.31L204.69,128Z"/>',
    arrowLeft: '<path d="M112,56V200L40,128Z" opacity="0.2"/><path d="M216,120H120V56a8,8,0,0,0-13.66-5.66l-72,72a8,8,0,0,0,0,11.32l72,72A8,8,0,0,0,120,200V136h96a8,8,0,0,0,0-16ZM104,180.69,51.31,128,104,75.31Z"/>',
    clock: '<path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity="0.2"/><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z"/>',
    smartphone: '<path d="M192,56V200H64V56Z" opacity="0.2"/><path d="M176,16H80A24,24,0,0,0,56,40V216a24,24,0,0,0,24,24h96a24,24,0,0,0,24-24V40A24,24,0,0,0,176,16ZM72,64H184V192H72Zm8-32h96a8,8,0,0,1,8,8v8H72V40A8,8,0,0,1,80,32Zm96,192H80a8,8,0,0,1-8-8v-8H184v8A8,8,0,0,1,176,224Z"/>',
    compass: '<path d="M128,32a96,96,0,1,0,96,96A96,96,0,0,0,128,32Zm16,112L80,176l32-64,64-32Z" opacity="0.2"/><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM172.42,72.84l-64,32a8.05,8.05,0,0,0-3.58,3.58l-32,64A8,8,0,0,0,80,184a8.1,8.1,0,0,0,3.58-.84l64-32a8.05,8.05,0,0,0,3.58-3.58l32-64a8,8,0,0,0-10.74-10.74ZM138,138,97.89,158.11,118,118l40.15-20.07Z"/>',
    mapPin: '<path d="M128,24a80,80,0,0,0-80,80c0,72,80,128,80,128s80-56,80-128A80,80,0,0,0,128,24Zm0,112a32,32,0,1,1,32-32A32,32,0,0,1,128,136Z" opacity="0.2"/><path d="M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z"/>',
    heartPulse: '<path d="M232,102c0,66-104,122-104,122S24,168,24,102A54,54,0,0,1,78,48c22.59,0,41.94,12.31,50,32,8.06-19.69,27.41-32,50-32A54,54,0,0,1,232,102Z" opacity="0.2"/><path d="M72,144H32a8,8,0,0,1,0-16H67.72l13.62-20.44a8,8,0,0,1,13.32,0l25.34,38,9.34-14A8,8,0,0,1,136,128h24a8,8,0,0,1,0,16H140.28l-13.62,20.44a8,8,0,0,1-13.32,0L88,126.42l-9.34,14A8,8,0,0,1,72,144ZM178,40c-20.65,0-38.73,8.88-50,23.89C116.73,48.88,98.65,40,78,40a62.07,62.07,0,0,0-62,62c0,.75,0,1.5,0,2.25a8,8,0,1,0,16-.5c0-.58,0-1.17,0-1.75A46.06,46.06,0,0,1,78,56c19.45,0,35.78,10.36,42.6,27a8,8,0,0,0,14.8,0c6.82-16.67,23.15-27,42.6-27a46.06,46.06,0,0,1,46,46c0,53.61-77.76,102.15-96,112.8-10.83-6.31-42.63-26-66.68-52.21a8,8,0,1,0-11.8,10.82c31.17,34,72.93,56.68,74.69,57.63a8,8,0,0,0,7.58,0C136.21,228.66,240,172,240,102A62.07,62.07,0,0,0,178,40Z"/>',
    award: '<path d="M176,96a48,48,0,1,1-48-48A48,48,0,0,1,176,96Z" opacity="0.2"/><path d="M216,96A88,88,0,1,0,72,163.83V240a8,8,0,0,0,11.58,7.16L128,225l44.43,22.21A8.07,8.07,0,0,0,176,248a8,8,0,0,0,8-8V163.83A87.85,87.85,0,0,0,216,96ZM56,96a72,72,0,1,1,72,72A72.08,72.08,0,0,1,56,96ZM168,227.06l-36.43-18.21a8,8,0,0,0-7.16,0L88,227.06V174.37a87.89,87.89,0,0,0,80,0ZM128,152A56,56,0,1,0,72,96,56.06,56.06,0,0,0,128,152Zm0-96A40,40,0,1,1,88,96,40,40,0,0,1,128,56Z"/>',
    check: '<path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity="0.2"/><path d="M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/>',
    alert: '<path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity="0.2"/><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm-8-80V80a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,172Z"/>',
    info: '<path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity="0.2"/><path d="M144,176a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176Zm88-48A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128ZM124,96a12,12,0,1,0-12-12A12,12,0,0,0,124,96Z"/>',
    neutral: '<path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity="0.2"/><path d="M176,128a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h80A8,8,0,0,1,176,128Zm56,0A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/>',
    refresh: '<path d="M216,128a88,88,0,1,1-88-88A88,88,0,0,1,216,128Z" opacity="0.2"/><path d="M224,48V96a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h28.69L182.06,73.37a79.56,79.56,0,0,0-56.13-23.43h-.45A79.52,79.52,0,0,0,69.59,72.71,8,8,0,0,1,58.41,61.27a96,96,0,0,1,135,.79L208,76.69V48a8,8,0,0,1,16,0ZM186.41,183.29a80,80,0,0,1-112.47-.66L59.31,168H88a8,8,0,0,0,0-16H40a8,8,0,0,0-8,8v48a8,8,0,0,0,16,0V179.31l14.63,14.63A95.43,95.43,0,0,0,130,222.06h.53a95.36,95.36,0,0,0,67.07-27.33,8,8,0,0,0-11.18-11.44Z"/>',
    copy: '<path d="M216,40V168H168V88H88V40Z" opacity="0.2"/><path d="M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z"/>',
    qr: '<path d="M112,56v48a8,8,0,0,1-8,8H56a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8h48A8,8,0,0,1,112,56Zm-8,88H56a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V152A8,8,0,0,0,104,144Zm96-96H152a8,8,0,0,0-8,8v48a8,8,0,0,0,8,8h48a8,8,0,0,0,8-8V56A8,8,0,0,0,200,48Z" opacity="0.2"/><path d="M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm0,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48ZM200,40H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-64,72V144a8,8,0,0,1,16,0v32a8,8,0,0,1-16,0Zm80-16a8,8,0,0,1-8,8H184v40a8,8,0,0,1-8,8H144a8,8,0,0,1,0-16h24V144a8,8,0,0,1,16,0v8h24A8,8,0,0,1,216,160Zm0,32v16a8,8,0,0,1-16,0V192a8,8,0,0,1,16,0Z"/>',
    external: '<path d="M184,80V208a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V80a8,8,0,0,1,8-8H176A8,8,0,0,1,184,80Z" opacity="0.2"/><path d="M224,104a8,8,0,0,1-16,0V59.32l-66.33,66.34a8,8,0,0,1-11.32-11.32L196.68,48H152a8,8,0,0,1,0-16h64a8,8,0,0,1,8,8Zm-40,24a8,8,0,0,0-8,8v72H48V80h72a8,8,0,0,0,0-16H48A16,16,0,0,0,32,80V208a16,16,0,0,0,16,16H176a16,16,0,0,0,16-16V136A8,8,0,0,0,184,128Z"/>',
    users: '<path d="M168,144a40,40,0,1,1-40-40A40,40,0,0,1,168,144ZM64,56A32,32,0,1,0,96,88,32,32,0,0,0,64,56Zm128,0a32,32,0,1,0,32,32A32,32,0,0,0,192,56Z" opacity="0.2"/><path d="M244.8,150.4a8,8,0,0,1-11.2-1.6A51.6,51.6,0,0,0,192,128a8,8,0,0,1,0-16,24,24,0,1,0-23.24-30,8,8,0,1,1-15.5-4A40,40,0,1,1,219,117.51a67.94,67.94,0,0,1,27.43,21.68A8,8,0,0,1,244.8,150.4ZM190.92,212a8,8,0,1,1-13.85,8,57,57,0,0,0-98.15,0,8,8,0,1,1-13.84-8,72.06,72.06,0,0,1,33.74-29.92,48,48,0,1,1,58.36,0A72.06,72.06,0,0,1,190.92,212ZM128,176a32,32,0,1,0-32-32A32,32,0,0,0,128,176ZM72,120a8,8,0,0,0-8-8A24,24,0,1,1,87.24,82a8,8,0,1,0,15.5-4A40,40,0,1,0,37,117.51,67.94,67.94,0,0,0,9.6,139.19a8,8,0,1,0,12.8,9.61A51.6,51.6,0,0,1,64,128,8,8,0,0,0,72,120Z"/>',
    trendUp: '<path d="M224,64V208H32V48H208A16,16,0,0,1,224,64Z" opacity="0.2"/><path d="M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1-8-8V48a8,8,0,0,1,16,0V156.69l50.34-50.35a8,8,0,0,1,11.32,0L128,132.69,180.69,80H160a8,8,0,0,1,0-16h40a8,8,0,0,1,8,8v40a8,8,0,0,1-16,0V91.31l-58.34,58.35a8,8,0,0,1-11.32,0L96,123.31l-56,56V200H224A8,8,0,0,1,232,208Z"/>'
  };
  const icon = (name, size = 18, cls = '') =>
    `<svg class="mg-icon${cls ? ' ' + cls : ''}" width="${size}" height="${size}" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${SVG_PATHS[name] || ''}</svg>`;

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
        <button class="button button-dark" type="button" data-act="assess">${esc(ev('assessButton'))}</button>
      </div>
      ${state.analysisShown ? `<div class="env-assessment">
        <div class="env-assessment-head">
          <div><span class="env-overline">${esc(ev('assessmentTitle'))}</span><h3>${esc(localized(species()).title)} — ${esc(a.label)}</h3></div>
          <div class="assessment-score ${a.level}"><strong>${a.points === null ? '—' : a.points}</strong><small>/100</small></div>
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
          <img class="brand-symbol" src="./assets/mangrove-logo.svg" width="48" height="48" alt="">
          <span class="brand-lines"><strong>MANGROVE <span>GUARDIAN</span></strong><small>${esc(tr('edition'))}</small></span>
        </button>
        <div class="top-actions">
          <div class="language-switch" role="group" aria-label="Language">
            <button type="button" data-lang="vi" aria-pressed="${state.lang === 'vi'}" class="${state.lang === 'vi' ? 'active' : ''}">VI</button>
            <button type="button" data-lang="en" aria-pressed="${state.lang === 'en'}" class="${state.lang === 'en' ? 'active' : ''}">EN</button>
          </div>
          <button class="nav-host" data-act="${state.page === 'host' ? 'home' : 'host'}" type="button" aria-label="${esc(state.page === 'host' ? tr('navGame') : tr('navHost'))}">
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
            <button data-act="setup" type="button" class="button button-lime button-large">${icon('sprout', 18)} <span>${esc(tr('start'))}</span> ${icon('arrowRight', 16)}</button>
            <button data-act="host" type="button" class="button button-glass button-large">${icon('forestGrid', 17)} <span>${esc(tr('explore'))}</span></button>
          </div>
          <div class="hero-meta">
            <span>${icon('clock', 15)} ${esc(tr('duration'))}</span>
            <i></i>
            <span>${icon('smartphone', 15)} ${esc(tr('phone'))}</span>
            <i></i>
            <span>${icon('compass', 15)} ${esc(tr('five'))}</span>
          </div>
        </div>
        <div class="hero-info">
          <span class="info-title">${esc(tr('loopTag'))}</span>
          <p>${esc(tr('missionBody'))}</p>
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
          ['01', 'mapPinArea', 'fact1Title', 'fact1'],
          ['02', 'plant', 'fact2Title', 'fact2'],
          ['03', 'hurricane', 'fact3Title', 'fact3']
        ].map(([number, glyph, title, body]) => `<article class="feature"><div class="feature-mark"><span class="feature-glyph">${icon(glyph, 48, 'mission-icon')}</span><span class="feature-no" aria-hidden="true">${number}</span></div><h3>${esc(tr(title))}</h3><p>${esc(tr(body))}</p></article>`).join('')}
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
          <button class="button button-dark button-large full" type="button" data-act="start"><span>${esc(tr('startTree'))}</span> ${icon('arrowRight', 17)}</button>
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
          <div class="answers">${txt.answers.map((answer, i) => `<button type="button" class="answer ${done && i === e.correct ? 'correct' : ''} ${done && i === state.choice && i !== e.correct ? 'incorrect' : ''}" data-answer="${i}" ${done ? 'disabled' : ''}><span class="answer-id">${'ABC'[i]}</span><span>${esc(answer)}</span></button>`).join('')}</div>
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
          <button class="button button-dark" type="button" data-act="host">${icon('forestGrid', 16)} <span>${esc(tr('viewForest'))}</span></button>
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
    const rowStatus = r => (r.stage === 'plant' ? 'growing' : r.survived ? 'alive' : 'withered');
    const finished = rows.filter(r => r.stage === 'finish');
    const growing = rows.filter(r => r.stage === 'plant');
    const alive = finished.filter(r => r.survived).length;
    const survivalRate = finished.length ? `${Math.round(100 * alive / finished.length)}%` : '—';
    const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=10&data=${encodeURIComponent(playUrl)}`;
    const slots = Math.max(60, Math.min(120, Math.ceil(count / 10) * 10));
    const statusIcon = st => (st === 'growing' ? 'plant' : st === 'alive' ? 'brand' : 'wiltedPlant');
    const statusLabel = st => (st === 'growing' ? tr('growing') : st === 'alive' ? tr('stillAlive') : tr('didNotSurvive'));
    return shell(`<section class="host-toolbar panel">
        <div class="host-toolbar-top">
          <div class="host-heading">
            <div class="host-title-row">
              <h1>${esc(tr('forestTitle'))}</h1>
              <span class="sync-pill ${connected ? 'live' : 'local'}"><i></i>${esc(connected ? tr('liveSync') : tr('localMode'))}</span>
            </div>
            <p>${esc(tr('forestSub'))}</p>
          </div>
          <div class="room-panel">
            <label class="room-code-field"><span>${esc(tr('roomCode'))}</span><input id="room-input" maxlength="16" value="${esc(eventCode)}" aria-label="${esc(tr('roomCode'))}" spellcheck="false"></label>
            <div class="room-actions">
              <button class="button button-emerald" type="button" data-act="room-open">${esc(tr('joinRoom'))}</button>
              <button class="button button-outline" type="button" data-act="room-new">${esc(tr('newRoom'))}</button>
            </div>
          </div>
        </div>
        <div class="host-stats">
          <article class="stat-card"><span class="stat-icon neutral">${icon('users', 21)}</span><div class="stat-meta"><strong>${count}</strong><small>${esc(tr('participants'))}</small></div></article>
          <article class="stat-card"><span class="stat-icon growing">${icon('plant', 21)}</span><div class="stat-meta"><strong>${growing.length}</strong><small>${esc(tr('inProgress'))}</small></div></article>
          <article class="stat-card"><span class="stat-icon alive">${icon('brand', 21)}</span><div class="stat-meta"><strong>${alive}</strong><small>${esc(tr('survivors'))}</small></div></article>
          <article class="stat-card"><span class="stat-icon rate">${icon('trendUp', 21)}</span><div class="stat-meta"><strong>${survivalRate}</strong><small>${esc(tr('survivalRate'))}</small></div></article>
        </div>
      </section>
      <div class="host-layout">
        <section class="panel community-panel">
          <div class="block-title"><h2>${esc(tr('community'))}</h2><p>${esc(tr('communitySub'))}</p></div>
          <div class="forest-map"><div class="forest-grid">${Array.from({ length: slots }, (_, i) => `<div class="forest-cell ${rows[i] ? 'occupied' : ''} ${rows[i]?.stage === 'plant' ? 'growing' : ''} ${rows[i]?.stage === 'finish' && !rows[i]?.survived ? 'withered' : ''}" title="${rows[i] ? esc(rows[i].nickname) : ''}">${rows[i] ? photo(referenceTreePhoto(rows[i].species), find(D.species, rows[i].species).latin) : ''}</div>`).join('')}</div></div>
        </section>
        <aside class="host-sidebar">
          <div class="qr-card panel">
            ${shareReady ? `<img src="${esc(qrSrc)}" alt="QR Mangrove Guardian" width="88" height="88" loading="lazy">` : `<div class="qr-icon-box">${icon('qr', 28)}</div>`}
            <div class="qr-card-body">
              <div class="qr-card-head">
                <strong>${esc(tr(shareReady ? 'scan' : 'roomCode'))}</strong>
                <span class="qr-code-label">${esc(eventCode)}</span>
              </div>
              <small>${esc(shareReady ? tr('qrHelp') : tr('qrRoomHint'))}</small>
              <div class="qr-actions">
                <button class="button button-outline button-sm" type="button" data-act="copy">${icon('copy', 15)} <span>${esc(tr('copy'))}</span></button>
                ${shareReady ? `<a href="${esc(playUrl)}" class="event-link" target="_blank" rel="noopener noreferrer">${esc(playUrl)}</a>` : ''}
              </div>
            </div>
          </div>
          <section class="panel activity-panel">
            <div class="block-title"><h2>${esc(tr('recent'))}</h2><p>${esc(tr('recentSub'))}</p></div>
            <div class="activities" tabindex="0" aria-label="${esc(tr('recent'))}">${rows.length ? rows.slice(0, 12).map(row => {
              const st = rowStatus(row);
              return `<div class="activity"><span class="activity-icon ${st}">${icon(statusIcon(st), 18)}</span><div class="activity-info"><strong>${esc(row.nickname)}</strong><small>${esc(localized(find(D.sites, row.site)).title)} · ${esc(localized(find(D.species, row.species)).title)}${row.stage === 'finish' ? ' · ' + (Number(row.score) || 0) + ' ' + tr('scoreUnit') : ''}</small></div><span class="activity-status ${st === 'growing' ? 'growing' : st === 'withered' ? 'failed' : ''}">${esc(statusLabel(st))}</span></div>`;
            }).join('') : `<p class="no-activity">${esc(tr('waiting'))}</p>`}</div>
          </section>
        </aside>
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
  function refreshHostView() {
    if (state.page !== 'host' || document.activeElement?.id === 'room-input') return;
    const list = $('.activities');
    const scrollTop = list?.scrollTop || 0;
    const focusedList = document.activeElement === list;
    const action = document.activeElement?.dataset.act;
    render();
    const refreshedList = $('.activities');
    if (refreshedList) refreshedList.scrollTop = scrollTop;
    if (focusedList) refreshedList?.focus({ preventScroll: true });
    else if (action) $(`[data-act="${CSS.escape(action)}"]`)?.focus({ preventScroll: true });
  }

  async function loadHost() {
    if (state.page !== 'host' || state.hostLoading) return;
    if (!connected) { state.hostRows = aggregateActivities(activitiesLocal()); state.hostStatus = ''; refreshHostView(); return; }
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
      refreshHostView();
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
    const filterBtn = evt.target.closest('[data-host-filter]'); if (filterBtn) { state.hostFilter = filterBtn.dataset.hostFilter; state.selectedPlotId = null; render(); return; }
    const plotBtn = evt.target.closest('[data-plot]'); if (plotBtn) { state.selectedPlotId = plotBtn.dataset.plot; render(); return; }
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
