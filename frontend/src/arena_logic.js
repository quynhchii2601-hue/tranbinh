(() => {
  'use strict';
  const ROOT = document.getElementById('arena');
  const BANKS = window.MG_ARENA_QUESTION_BANKS || {ban:window.MG_ARENA_QUESTIONS};
  const TIEBREAKS = window.MG_ARENA_TIEBREAK_BANKS || {ban:window.MG_ARENA_TIEBREAK};
  const goodQuestion = q => q && typeof q.id==='string' && typeof q.title==='string' && typeof q.desc==='string' && typeof q.explain==='string' && Array.isArray(q.answers) && q.answers.length===3 && q.answers.every(a=>typeof a==='string') && Number.isInteger(q.correct) && q.correct>=0 && q.correct<3;
  const speciesAvailable = id => ['ban','trang','su'].includes(id) && Array.isArray(BANKS[id]) && BANKS[id].length===5 && BANKS[id].every(goodQuestion) && goodQuestion(TIEBREAKS[id]);
  const SPECIES = (window.MG_ARENA_SPECIES || [{id:'ban',name:'Bần chua',latin:'Sonneratia caseolaris',icon:'🌳',summary:'5 tình huống tìm hiểu Bần chua.',roundLabels:['Thủy triều','Chăm sóc','Độ mặn','Vượt bão','Phục hồi']}]).filter(s=>speciesAvailable(s.id));
  const DEFAULT_SPECIES = SPECIES.some(s=>s.id==='ban') ? 'ban' : SPECIES[0]?.id;
  if(!DEFAULT_SPECIES){ROOT.innerHTML='<p class="notice">Chưa tải được bộ câu hỏi. Hãy mở lại đầy đủ file trò chơi.</p>';return;}
  const KEY = 'mangrove-arena-local-v2-species';
  const COLORS = ['#297b69', '#cc7d35', '#5883aa', '#9576ab', '#ae654f'];
  const NAMES = ['Mầm xanh', 'Sóng biếc', 'Cửa sông', 'Bãi bồi', 'Giữ rừng'];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let audioContext = null, toastTimeout, lastTick = -1, dialogOpen = false, resumeAfterDialog = false;
  function fresh(teams,preferences={}) {
    return {version:2,species:speciesAvailable(preferences.species)?preferences.species:DEFAULT_SPECIES, phase:'lobby', teams:teams || NAMES.slice(0,4).map((name,i)=>({id:'t'+i,name,color:COLORS[i]})), round:0, votes:{}, records:[], remaining:10, deadline:0, paused:false, sound:preferences.sound===true, answerSeconds:[15,20,30].includes(preferences.answerSeconds)?preferences.answerSeconds:15, tieUsed:false, tieIds:[], simulated:false,hasDemo:false};
  }
  function load() {
    try {
      const value = JSON.parse(localStorage.getItem(KEY));
      if (!value || value.version !== 2 || !speciesAvailable(value.species) || !Array.isArray(value.teams) || value.teams.length < 3 || value.teams.length > 5 || !Array.isArray(value.records) || !['lobby','read','answer','locked','reveal','result'].includes(value.phase) || !Number.isInteger(value.round) || value.round < 0 || value.round > 5 || (value.round===5&&!value.tieUsed)) return fresh();
      const ids=value.teams.map(t=>t&&t.id);
      const goodTeams=value.teams.every(t=>t&&/^t[0-4]$/.test(t.id)&&typeof t.name==='string'&&t.name.length<=28&&COLORS.includes(t.color))&&new Set(ids).size===ids.length;
      const goodVotes=v=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.entries(v).every(([id,a])=>ids.includes(id)&&Number.isInteger(a)&&a>=0&&a<=2);
      const goodRecords=value.records.length<=6&&value.records.every(r=>r&&Number.isInteger(r.round)&&r.round>=0&&r.round<=5&&r.questionId===(r.round===5?TIEBREAKS[value.species]:BANKS[value.species][r.round]).id&&Array.isArray(r.correctIds)&&r.correctIds.every(id=>ids.includes(id))&&new Set(r.correctIds).size===r.correctIds.length&&goodVotes(r.votes))&&new Set(value.records.map(r=>r.round)).size===value.records.length;
      if(!goodTeams||!goodRecords||!goodVotes(value.votes)||![15,20,30].includes(value.answerSeconds)||!Number.isFinite(value.remaining)||value.remaining<0||value.remaining>30||!Number.isFinite(value.deadline)||typeof value.paused!=='boolean'||typeof value.sound!=='boolean'||typeof value.tieUsed!=='boolean'||!Array.isArray(value.tieIds)||!value.tieIds.every(id=>ids.includes(id))||(value.tieUsed&&value.tieIds.length<2))return fresh();
      value.hasDemo=Boolean(value.hasDemo);
      value.simulated=Boolean(value.simulated);
      if (value.phase==='read'||value.phase==='answer') {
        value.remaining = value.paused ? value.remaining : Math.max(0,Math.ceil((value.deadline-Date.now())/1000));
        value.paused = true;
        value.deadline = 0;
      }
      return value;
    } catch { return fresh(); }
  }
  let state = load();
  const selectedSpecies = () => SPECIES.find(s=>s.id===state.species) || SPECIES[0];
  const questions = () => BANKS[state.species];
  const roundLabel = (q,i) => q.roundLabel || selectedSpecies().roundLabels?.[i] || q.tag || `Thử thách ${i+1}`;
  const speciesSummary = s => typeof s.summary==='string' ? s.summary : s.summary?.vi || '';
  const question = () => state.round===questions().length ? TIEBREAKS[state.species] : questions()[state.round];
  const activeTeams = () => state.round===questions().length ? state.teams.filter(t=>state.tieIds.includes(t.id)) : state.teams;
  const score = id => state.records.reduce((sum,r)=>sum+(r.correctIds.includes(id)?20:0),0);
  const trees = id => state.records.filter(r=>r.correctIds.includes(id)).length;
  const leaders = () => state.teams.map(t=>({...t,score:score(t.id)})).sort((a,b)=>b.score-a.score||state.teams.findIndex(t=>t.id===a.id)-state.teams.findIndex(t=>t.id===b.id));
  const winners = () => {const list=leaders();return list.filter(t=>t.score===list[0].score)};
  const save = () => {try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}};
  function toast(message) {
    let el=document.getElementById('toast');
    if(!el){el=document.createElement('div');el.id='toast';el.className='toast';el.setAttribute('role','status');document.body.append(el)}
    el.textContent=message;el.hidden=false;clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>{el.hidden=true},3800);
  }
  function tone(frequency=660,duration=.12,delay=0) {
    if(!state.sound)return;
    try {
      audioContext ||= new (window.AudioContext||window.webkitAudioContext)();
      if(audioContext.state==='suspended')audioContext.resume();
      const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),start=audioContext.currentTime+delay;
      oscillator.type='sine';oscillator.frequency.value=frequency;gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.08,start+.015);gain.gain.exponentialRampToValueAtTime(.0001,start+duration);oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start(start);oscillator.stop(start+duration+.02);
    }catch{}
  }
  function tree(color='#277963',small=false) {
    return `<svg viewBox="0 0 80 100" class="tree-sprout${small?' small':''}" aria-hidden="true"><ellipse cx="40" cy="92" rx="29" ry="5" fill="${color}" opacity=".12"/><path d="M40 50v33m0-4L25 91m15-9 16 10M40 69l-12-8m12 0 13-9" fill="none" stroke="#715f46" stroke-width="4" stroke-linecap="round"/><path d="M40 11C23 13 10 26 12 41 1 59 19 72 35 67c8 10 25 1 27-8 18-9 13-30-1-34C55 13 48 10 40 11Z" fill="${color}"/><path d="M23 41c6-9 15-14 26-14M22 52c7-5 15-7 22-6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".16"/></svg>`;
  }
  function landscape() {
    return `<div class="mangrove-art"><svg viewBox="0 0 600 420" role="img" aria-label="Minh họa khu rừng ngập mặn, sóng nước và những mầm cây"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#d8e9de"/><stop offset="1" stop-color="#eef1d8"/></linearGradient><linearGradient id="sea" x2="0" y2="1"><stop stop-color="#8bbfb3"/><stop offset="1" stop-color="#4a9586"/></linearGradient></defs><rect width="600" height="420" rx="24" fill="url(#sky)"/><circle cx="454" cy="92" r="49" fill="#f1d98d"/><path d="M0 218Q140 188 292 215T600 207V420H0Z" fill="url(#sea)"/><path d="M0 318Q152 229 310 289T600 279V420H0Z" fill="#c7cf9e"/><path d="M0 351Q142 276 281 326T600 319V420H0Z" fill="#285b49"/><path d="M0 380Q144 316 280 357T600 354V420H0Z" fill="#19493d"/><g stroke="#e0f1dc" stroke-width="2" stroke-linecap="round" opacity=".6"><path d="M24 252h42m16 13h35m359-32h47m-68 27h29M372 282h26"/></g><g fill="none" stroke="#517361" stroke-width="3" stroke-linecap="round"><path d="M308 89q10-9 20 0 10-9 20 0m-70 41q8-8 16 0 8-8 16 0"/></g><g transform="translate(85 100) scale(2.3)">${treeBody('#326d52')}</g><g transform="translate(240 79) scale(2.8)">${treeBody('#215f49')}</g><g transform="translate(414 168) scale(1.8)">${treeBody('#4c8360')}</g><g transform="translate(212 265) scale(.75)">${treeBody('#8ba869')}</g><g transform="translate(379 287) scale(.63)">${treeBody('#a7c481')}</g><circle cx="475" cy="354" r="4" fill="#b9d791"/><circle cx="92" cy="370" r="3" fill="#b9d791"/></svg><div class="art-badge"><span>✦</span><div><strong>Mỗi lựa chọn, một mầm xanh</strong><small>Cùng chơi · Cùng giữ rừng</small></div></div></div>`;
  }
  function treeBody(color) {
    return `<path d="M40 49v34m0-8L24 91m16-10 18 10m-18-32L27 49m13 2 12-9" fill="none" stroke="#715d40" stroke-width="4" stroke-linecap="round"/><path d="M40 8C24 8 12 18 13 31 0 41 8 59 23 61c10 15 27 11 32 1 18 0 24-22 11-31C65 17 51 7 40 8Z" fill="${color}"/><path d="M23 32q10-10 22-8m-27 19q12-8 23-7" fill="none" stroke="#d9e7b8" stroke-width="3" stroke-linecap="round" opacity=".28"/>`;
  }
  function header() {
    return `<header class="header"><button class="brand" data-act="home" aria-label="Về màn hình thiết lập"><span class="brand-mark">✳</span><span class="brand-copy"><strong>MANGROVE GUARDIAN</strong><small>ĐUA CỨU RỪNG · ${esc(selectedSpecies().name)}</small></span></button><div class="header-right"><span class="pill stage-pill"><i></i> ${state.hasDemo&&state.phase!=='lobby'?'LƯỢT CÓ ĐÁP ÁN MẪU':'BẢN THỬ · MỘT MÁY'}</span><button class="icon-btn" data-act="sound" aria-label="${state.sound?'Tắt':'Bật'} âm thanh" aria-pressed="${state.sound}" title="${state.sound?'Tắt':'Bật'} âm thanh">${state.sound?'♫':'♪'}<span class="button-label">${state.sound?'Âm thanh bật':'Âm thanh tắt'}</span></button><button class="icon-btn" data-act="fullscreen" aria-label="Toàn màn hình" title="Toàn màn hình">⛶</button></div></header>`;
  }
  function footer() {
    return `<footer class="footer"><span>MANGROVE GUARDIAN <b>✳</b> CHƠI ĐỂ HIỂU, HIỂU ĐỂ GIỮ RỪNG</span><span>Người dẫn ghi đáp án · Không cần mạng</span></footer>`;
  }
  function speciesChooser() {
    const current=selectedSpecies();
    return `<section class="panel species-picker" aria-labelledby="species-picker-title"><div class="panel-head"><div><div class="eyebrow">CHỌN CÂY · ĐỔI BỘ CÂU HỎI</div><h2 class="panel-title" id="species-picker-title">Hôm nay mình trồng cây gì?</h2></div><span class="pill">${SPECIES.length} loài · ${SPECIES.length*5} câu riêng</span></div><div class="species-cards">${SPECIES.map(s=>`<button class="species-choice ${s.id===state.species?'selected':''}" data-act="species" data-species="${esc(s.id)}" aria-pressed="${s.id===state.species}"><span class="species-icon" aria-hidden="true">${esc(s.icon)}</span><span class="species-choice-copy"><strong>${esc(s.name)}</strong><i>${esc(s.latin)}</i><small>${esc(speciesSummary(s))}</small></span><span class="species-check" aria-hidden="true">${s.id===state.species?'✓':'＋'}</span></button>`).join('')}</div><div class="species-preview"><strong>${esc(current.icon)} Hành trình ${esc(current.name)}</strong><div>${questions().map((q,i)=>`<span>${String(i+1).padStart(2,'0')} · ${esc(roundLabel(q,i))}</span>`).join('')}</div><p>Cả phòng cùng chơi bộ 5 câu của loài đã chọn. Muốn đổi loài, trở về màn hình này để bắt đầu lượt mới.</p></div></section>`;
  }
  function speciesBanner() {
    const selected=selectedSpecies();
    return `<div class="species-match"><span class="species-match-icon" aria-hidden="true">${esc(selected.icon)}</span><div><strong>Hành trình ${esc(selected.name)}</strong><small>${esc(selected.latin)}</small></div><span class="pill">Bộ câu hỏi riêng · ${questions().length} thử thách</span></div>`;
  }
  function lobby() {
    return `<section class="intro-grid"><div class="intro-copy"><div class="eyebrow"><span class="mini-line"></span> 5 PHÚT KHỞI ĐỘNG CÙNG NHAU</div><h1 class="hero-title">Một câu đúng.<br><em>Một mầm xanh.</em></h1><p class="lead">Lập đội, vượt qua 5 thử thách và phủ xanh khu rừng của bạn. Cả đội cùng bàn bạc — mỗi lựa chọn đều có ý nghĩa.</p><div class="intro-actions"><button class="primary" data-act="start">Bắt đầu cuộc đua <span>↗</span></button><button class="secondary" data-act="tour">Xem một lượt mẫu <span>▷</span></button></div><div class="metrics"><div class="hero-stat"><strong>03–05</strong><small>đội cùng chơi</small></div><div class="hero-stat"><strong>05</strong><small>thử thách tình huống</small></div><div class="hero-stat"><strong>+20</strong><small>điểm / câu đúng</small></div></div></div>${landscape()}</section>${speciesChooser()}<div class="lobby-grid"><section class="panel team-setup"><div class="panel-head"><div><div class="eyebrow">SẴN SÀNG VÀO ĐỘI?</div><h2 class="panel-title">Đặt tên cho biệt đội</h2></div><span class="pill">${state.teams.length}/5 đội</span></div><div class="team-inputs">${state.teams.map((t,i)=>`<div class="team-input-row"><span class="team-dot" style="--team-color:${t.color}">${String(i+1).padStart(2,'0')}</span><label class="sr-only" for="name-${t.id}">Tên đội ${i+1}</label><input class="team-name" id="name-${t.id}" data-name="${t.id}" maxlength="28" value="${esc(t.name)}" autocomplete="off"><button class="remove-team" data-act="remove" data-team="${t.id}" ${state.teams.length<=3?'disabled':''} aria-label="Xóa đội ${esc(t.name)}">×</button></div>`).join('')}</div><div class="setup-bottom"><button class="add-team" data-act="add" ${state.teams.length>=5?'disabled':''}>＋ Thêm đội</button><label class="time-setting">Thời gian chọn <select id="answer-seconds" aria-label="Thời gian chọn đáp án">${[15,20,30].map(s=>`<option value="${s}" ${s===state.answerSeconds?'selected':''}>${s} giây</option>`).join('')}</select></label></div></section><section class="panel guide-panel"><div class="panel-head"><div><div class="eyebrow">LUẬT CHƠI RẤT NHANH</div><h2 class="panel-title">Cùng bàn. Cùng chọn. Cùng reo!</h2></div></div><div class="guide-grid"><div class="guide-card"><span class="guide-number">01</span><div><strong>Đọc & thảo luận</strong><p>10 giây đọc tình huống, sau đó ${state.answerSeconds} giây để đội chốt A, B hoặc C.</p></div></div><div class="guide-card"><span class="guide-number">02</span><div><strong>Người dẫn ghi đáp án</strong><p>Hỏi từng đội rồi bấm lựa chọn tương ứng. Mỗi đội chốt một lần.</p></div></div><div class="guide-card"><span class="guide-number">03</span><div><strong>Trả lời đúng, rừng thêm cây</strong><p>Mỗi câu đúng +20 điểm. Chơi đủ 5 câu, cao điểm nhất thắng!</p></div></div></div><p class="field-note">✦ Bản thử dùng chung một máy. Điểm và cây biểu tượng chỉ phục vụ trò chơi.</p></section></div>`;
  }
  function track() {
    return `<nav class="round-track" aria-label="Tiến độ trò chơi">${questions().map((q,i)=>`<div class="step ${i===state.round?'active':''} ${i<state.round?'complete':''}" ${i===state.round?'aria-current="step"':''}><span>${i<state.round?'✓':q.icon}</span><div><small>CHẶNG ${i+1}</small><strong>${esc(roundLabel(q,i))}</strong></div></div>`).join('')}${state.tieUsed?`<div class="step active"><span>🏁</span><div><small>CÂU PHỤ</small><strong>Phân thắng</strong></div></div>`:''}</nav>`;
  }
  const phaseName = () => ({read:'ĐỌC & THẢO LUẬN',answer:'CHỐT ĐÁP ÁN',locked:'ĐÃ KHÓA LỰA CHỌN',reveal:'CÙNG XEM ĐÁP ÁN'})[state.phase]||'';
  function clock() {
    const timed=state.phase==='read'||state.phase==='answer';
    return `<div class="clock ${state.remaining<=5&&timed?'urgent':''}" aria-label="Đồng hồ đếm ngược"><strong class="clock-value" id="clock-value">${timed?String(state.remaining).padStart(2,'0'):'✓'}</strong><small class="clock-label">${timed?(state.paused?'TẠM DỪNG':'GIÂY'):'ĐÃ CHỐT'}</small></div>`;
  }
  function ballots() {
    const eligible=activeTeams();
    return `<section class="panel teams-panel"><div class="panel-head"><div><div class="eyebrow">GÓC NGƯỜI DẪN</div><h2 class="panel-title">Ghi lựa chọn của đội</h2></div><span class="pill" id="answer-count">${Object.keys(state.votes).length}/${eligible.length}</span></div><p class="subtle ballot-hint">${state.phase==='read'?'Đội đang đọc đề. Các nút sẽ mở khi hết giờ.':state.phase==='answer'?'Hỏi từng đội rồi bấm A, B hoặc C. Đáp án đã gửi sẽ được ẩn.':state.phase==='locked'?'Lựa chọn đã khóa. Cùng dự đoán trước khi công bố!':'Mỗi câu đúng nhận 20 điểm và một cây biểu tượng.'}</p>${eligible.map((t,i)=>{const voted=Object.hasOwn(state.votes,t.id);const reveal=state.phase==='reveal';const closed=state.phase==='locked'||reveal;const good=reveal&&state.votes[t.id]===question().correct;return `<div class="team-ballot" style="--team-color:${t.color}"><div class="team-ballot-head"><span class="team-avatar">${i+1}</span><strong>${esc(t.name)}</strong><span class="ballot-status ${good?'is-good':''}">${reveal?(good?'+20 ✦':voted?'Chưa đúng':'Chưa chọn'):voted?(closed?'Đã chọn '+ 'ABC'[state.votes[t.id]]:'Đã gửi ✓'):'Chờ chọn'}</span></div><div class="team-ballot-actions">${voted&&!closed?`<div class="vote-sealed">● ● ● <small>Đã khóa lựa chọn</small></div>`:[0,1,2].map(a=>`<button class="vote ${closed&&state.votes[t.id]===a?'selected':''} ${reveal&&a===question().correct?'vote-correct':''}" data-act="vote" data-team="${t.id}" data-answer="${a}" aria-label="Đội ${esc(t.name)} chọn ${'ABC'[a]}" ${state.phase!=='answer'||state.paused||voted?'disabled':''}>${'ABC'[a]}</button>`).join('')}</div></div>`}).join('')}<p class="field-note">Một máy dùng chung · Không có người chơi điện thoại kết nối trong bản thử.</p></section>`;
  }
  function distribution() {
    const count=activeTeams().length, q=question();
    return `<div class="distribution" aria-label="Phân bố lựa chọn"><strong>Các đội đã nghiêng về…</strong>${[0,1,2].map(i=>{const n=Object.values(state.votes).filter(a=>a===i).length;return `<div class="dist-row"><span class="dist-label">${'ABC'[i]} ${state.phase==='reveal'&&i===q.correct?'✓':''}</span><div class="dist-track"><div class="dist-fill" style="width:${100*n/count}%;${state.phase==='reveal'&&i===q.correct?'background:var(--green)':''}"></div></div><span>${n} đội</span></div>`}).join('')}${Object.keys(state.votes).length<count?`<small class="subtle">${count-Object.keys(state.votes).length} đội chưa chọn đáp án.</small>`:''}</div>`;
  }
  function controls() {
    const p=state.phase,complete=Object.keys(state.votes).length===activeTeams().length;
    let buttons='';
    if(p==='read'||p==='answer') buttons=`<button class="primary" data-act="${p==='read'?'open':'lock'}">${p==='read'?'Mở trả lời ngay':complete?'Tất cả đã chọn · Khóa đáp án':'Khóa đáp án'} <span>→</span></button><button class="secondary" data-act="pause">${state.paused?'▶ Tiếp tục':'Ⅱ Tạm dừng'}</button>`;
    if(p==='locked')buttons=`<button class="primary" data-act="reveal">Công bố đáp án <span>✦</span></button>`;
    if(p==='reveal')buttons=`<button class="primary" data-act="next">${state.round>=4?'Xem kết quả':'Thử thách tiếp theo'} <span>→</span></button>`;
    return `<div class="host-controls">${buttons}${(p==='read'||p==='answer')?'<button class="text-btn" data-act="simulate">Điền đáp án mẫu</button>':''}</div><p class="control-note">${state.simulated?'ĐANG XEM ĐÁP ÁN GIẢ LẬP · CHỈ ĐỂ THỬ GIAO DIỆN':p==='reveal'?'Người dẫn có thể giải thích ngắn trước khi chuyển câu.':'Người dẫn điều khiển nhịp chơi. Không tính điểm theo tốc độ.'}</p>`;
  }
  function leaderboard() {
    const list=leaders();return `<section class="panel leaderboard"><div class="panel-head"><h2 class="panel-title">Bảng đua xanh</h2><span>↗</span></div>${list.map((t,i)=>`<div class="rank-row"><span class="rank-position">${i>0&&t.score===list[i-1].score?'=':list.filter(x=>x.score>t.score).length+1}</span><span class="rank-dot" style="background:${t.color}"></span><strong class="rank-name">${esc(t.name)}</strong><span class="rank-score">${t.score}<small>đ</small></span></div>`).join('')}</section>`;
  }
  function forest() {
    const total=state.records.reduce((sum,r)=>sum+r.correctIds.length,0),slots=state.tieUsed?6:5;
    return `<section class="forest-section"><div class="forest-section-head"><div><div class="eyebrow">MỖI CÂU ĐÚNG, RỪNG LẠI THÊM XANH</div><h2 class="panel-title">Khu rừng của chúng mình</h2></div><span class="pill">${total} cây biểu tượng</span></div><div class="forest-grid" style="--team-count:${state.teams.length}">${state.teams.map(t=>{const n=trees(t.id);return `<article class="forest-card" style="--team-color:${t.color}"><div class="forest-title"><span class="rank-dot" style="background:${t.color}"></span><strong>${esc(t.name)}</strong><span>${score(t.id)}đ</span></div><div class="forest-trees">${Array.from({length:slots},(_,i)=>i<n?tree(t.color,true):'<span class="empty-tree" aria-hidden="true">＋</span>').join('')}</div><div class="forest-meta"><span>${n} mầm xanh</span><span>${n?'Đang phủ xanh ↗':'Chờ mầm đầu tiên'}</span></div></article>`}).join('')}</div></section>`;
  }
  function questionSources(q) {
    const refs=(q.sources||[]).map(id=>window.MG_QUIZ_SOURCES?.[id]).filter(Boolean);
    if(!refs.length)return '';
    return `<details class="question-sources"><summary>Nguồn & cách áp dụng</summary>${refs.map(ref=>ref.url?`<p><a href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer">${esc(ref.label)} ↗</a></p>`:`<p>${esc(ref.label)}</p>`).join('')}<p>Các tình huống học tập độc lập; điểm game không phải dự báo tỷ lệ sống.</p></details>`;
  }
  function game() {
    const q=question(),isRevealed=state.phase==='reveal',timed=state.phase==='read'||state.phase==='answer',duration=state.phase==='read'?10:state.answerSeconds;
    return `${speciesBanner()}${track()}<div class="game-layout"><section class="panel question-panel ${q.storm||q.id==='storm'?'storm-round':''}"><div class="question-top"><div><div class="question-kicker"><span>${q.icon}</span> ${state.round===5?'CÂU PHỤ':`THỬ THÁCH ${String(state.round+1).padStart(2,'0')} / 05`}</div><span class="subtle">${esc(q.tag)}</span></div>${clock()}</div><div class="phase-bar"><span id="phase-name">${phaseName()}${state.paused&&timed?' · ĐANG TẠM DỪNG':''}</span><div class="time-track"><div class="time-fill" id="time-fill" style="width:${timed?100*state.remaining/duration:100}%"></div></div></div><h1 class="round-title">${esc(q.title)}</h1><p class="question-desc">${esc(q.desc)}</p><div class="answers">${q.answers.map((answer,i)=>`<div class="option ${isRevealed&&i===q.correct?'correct':''}"><span class="option-letter">${'ABC'[i]}</span><span>${esc(answer)}</span>${isRevealed&&i===q.correct?'<strong class="answer-check">✓</strong>':''}</div>`).join('')}</div>${state.phase==='locked'||isRevealed?distribution():''}${isRevealed?`<div class="reveal-box" role="status"><strong class="reveal-title">✦ Đáp án ${'ABC'[q.correct]} · Cùng hiểu thêm</strong><p class="reveal-text">${esc(q.explain)}</p>${questionSources(q)}</div>`:''}${controls()}</section><aside class="game-sidebar">${ballots()}${leaderboard()}</aside></div>${forest()}`;
  }
  function result() {
    const best=winners(),list=leaders(),high=list[0].score,total=state.records.reduce((sum,r)=>sum+r.correctIds.length,0),shared=best.length>1;
    return `${speciesBanner()}<section class="result-hero"><div class="eyebrow">CHÚNG MÌNH ĐÃ CÙNG PHỦ XANH!</div><div class="result-icon">✳</div><h1 class="hero-title">${high===0?'Một hành trình để học thêm.':shared?'Cùng chạm ngôi đầu!':'Biệt đội giữ rừng gọi tên…'}</h1><p class="result-winner">${best.map(t=>esc(t.name)).join(' <span>&</span> ')}</p><p class="lead">${state.hasDemo?'Kết quả này có sử dụng đáp án giả lập. ':''}${total} cây biểu tượng đã được góp vào khu rừng chung. Mỗi câu trả lời là một cơ hội hiểu thêm về rừng ngập mặn.</p><div class="podium">${list.map((t,i)=>`<div class="podium-card ${t.score===high?'winner':''}" style="--team-color:${t.color}"><span class="medal">${t.score===high?'✦':String(list.filter(x=>x.score>t.score).length+1).padStart(2,'0')}</span><strong>${esc(t.name)}</strong><span class="podium-score">${t.score}<small>điểm</small></span><span class="subtle">${trees(t.id)} câu đúng · ${trees(t.id)} mầm xanh</span></div>`).join('')}</div><div class="intro-actions">${shared&&!state.tieUsed?'<button class="primary" data-act="tiebreak">Chơi câu phân thắng <span>⚑</span></button>':''}<button class="${shared&&!state.tieUsed?'secondary':'primary'}" data-act="replay">Chơi lại với các đội này <span>↻</span></button><button class="secondary" data-act="home">Đổi tên & số đội</button></div>${shared?`<p class="field-note">${state.tieUsed?'Các đội còn bằng điểm được công nhận đồng hạng.':'Có thể giữ kết quả đồng hạng hoặc chơi thêm một câu phụ cho các đội dẫn đầu.'}</p>`:''}</section>${forest()}<section class="panel takeaway"><div><div class="eyebrow">MANG VỀ MỘT ĐIỀU</div><h2 class="panel-title">Trồng được cây mới là bước khởi đầu.</h2><p class="subtle">Cần quan sát điều kiện môi trường, chăm sóc phù hợp và theo dõi kết quả theo thời gian.</p></div>${tree('#32775a')}</section>`;
  }
  function render() {
    ROOT.innerHTML=`<div class="app-shell">${header()}<main id="main">${state.phase==='lobby'?lobby():state.phase==='result'?result():game()}</main>${footer()}</div>`;
    document.title=`${state.phase==='lobby'?'Đua cứu rừng':state.phase==='result'?'Kết quả cuộc đua':`Chặng ${state.round+1} · ${question().title}`} · ${selectedSpecies().name} | Mangrove Guardian`;
  }
  function transition(phase,duration=0) {
    state.phase=phase;state.paused=false;state.remaining=duration;state.deadline=duration?Date.now()+duration*1000:0;lastTick=-1;save();render();
  }
  function captureNames() {
    ROOT.querySelectorAll('[data-name]').forEach(input=>{const t=state.teams.find(t=>t.id===input.dataset.name);if(t)t.name=input.value.trim().slice(0,28)||NAMES[Number(t.id.slice(1))]||'Đội xanh'});
  }
  function start(demo=false) {
    captureNames();state.records=[];state.round=0;state.votes={};state.tieUsed=false;state.tieIds=[];state.simulated=demo;state.hasDemo=demo;transition('read',10);tone(520);tone(780,.18,.12);window.scrollTo({top:0,behavior:'smooth'});if(demo)simulate();
  }
  function simulate() {
    if(!['read','answer'].includes(state.phase))return;
    state.simulated=true;state.hasDemo=true;
    const q=question();activeTeams().forEach((t,i)=>{if(!Object.hasOwn(state.votes,t.id))state.votes[t.id]=(q.correct+(i+state.round)%3)%3});
    transition('locked');toast('Đã điền đáp án giả lập. Bấm “Công bố đáp án” để xem diễn biến.');
  }
  function vote(id,answer) {
    if(state.phase!=='answer'||state.paused||!activeTeams().some(t=>t.id===id)||!Number.isInteger(answer)||answer<0||answer>2||Object.hasOwn(state.votes,id))return;
    if(!state.paused&&state.deadline<=Date.now()){transition('locked');return;}
    state.votes[id]=answer;save();render();tone(480,.055);
  }
  function reveal() {
    if(state.phase!=='locked')return;
    if(!state.records.some(r=>r.round===state.round))state.records.push({round:state.round,questionId:question().id,votes:{...state.votes},correctIds:activeTeams().filter(t=>state.votes[t.id]===question().correct).map(t=>t.id)});
    transition('reveal');tone(520);tone(660,.14,.12);tone(780,.22,.24);
  }
  function next() {
    if(state.phase!=='reveal')return;
    state.votes={};state.simulated=false;
    if(state.round>=4){transition('result');celebrate();return;}
    state.round++;transition('read',10);window.scrollTo({top:0,behavior:'smooth'});
  }
  function pause() {
    if(!['read','answer'].includes(state.phase))return;
    if(state.paused){if(state.remaining<=0){transition(state.phase==='read'?'answer':'locked',state.phase==='read'?state.answerSeconds:0);return;}state.deadline=Date.now()+state.remaining*1000;state.paused=false;}
    else{state.remaining=Math.max(0,Math.ceil((state.deadline-Date.now())/1000));state.paused=true;state.deadline=0;}
    save();render();
  }
  function celebrate() {
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const wrap=document.createElement('div');wrap.className='confetti';wrap.setAttribute('aria-hidden','true');
    wrap.innerHTML=Array.from({length:32},(_,i)=>`<i style="--x:${(i*37)%100}%;--delay:${(i%7)*.09}s;--spin:${i%2?-1:1};background:${COLORS[i%COLORS.length]}"></i>`).join('');
    document.body.append(wrap);setTimeout(()=>wrap.remove(),3500);
  }
  function askReset() {
    if(state.phase==='lobby')return;
    if(state.phase==='result'){state=fresh(state.teams,state);save();render();return;}
    resumeAfterDialog=['read','answer'].includes(state.phase)&&!state.paused;
    dialogOpen=true;const div=document.createElement('div');div.id='reset-dialog';div.className='dialog-backdrop';
    div.innerHTML=`<section class="dialog-card" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><div class="eyebrow">VỀ MÀN HÌNH THIẾT LẬP</div><h2 id="dialog-title">Kết thúc lượt đang chơi?</h2><p class="subtle">Tên đội được giữ lại. Điểm và câu trả lời của lượt này sẽ được đặt lại.</p><div class="dialog-actions"><button class="secondary" data-dialog="cancel">Tiếp tục chơi</button><button class="primary" data-dialog="reset">Về thiết lập</button></div></section>`;
    if(['read','answer'].includes(state.phase)&&!state.paused)pause();document.body.append(div);div.querySelector('[data-dialog="cancel"]').focus();
  }
  document.addEventListener('click',async event=>{
    const dialog=event.target.closest('[data-dialog]');
    if(dialog){if(dialog.dataset.dialog==='reset'){state=fresh(state.teams,state);save();render()}else if(resumeAfterDialog)pause();document.getElementById('reset-dialog')?.remove();dialogOpen=false;resumeAfterDialog=false;ROOT.querySelector('[data-act="home"]')?.focus();return;}
    const button=event.target.closest('[data-act]');if(!button||button.disabled||dialogOpen)return;
    const action=button.dataset.act;
    if(action==='start')start();
    if(action==='tour')start(true);
    if(action==='home')askReset();
    if(action==='species'&&state.phase==='lobby'&&speciesAvailable(button.dataset.species)){captureNames();state.species=button.dataset.species;state.round=0;state.votes={};state.records=[];state.tieUsed=false;state.tieIds=[];state.simulated=false;state.hasDemo=false;save();render();ROOT.querySelector(`[data-act="species"][data-species="${state.species}"]`)?.focus()}
    if(action==='add'&&state.phase==='lobby'&&state.teams.length<5){captureNames();const n=COLORS.findIndex((_,i)=>!state.teams.some(t=>t.id==='t'+i));state.teams.push({id:'t'+n,name:NAMES[n],color:COLORS[n]});save();render();ROOT.querySelector(`#name-t${n}`)?.focus()}
    if(action==='remove'&&state.phase==='lobby'&&state.teams.length>3){captureNames();state.teams=state.teams.filter(t=>t.id!==button.dataset.team);save();render()}
    if(action==='open'&&state.phase==='read')transition('answer',state.answerSeconds);
    if(action==='lock'&&state.phase==='answer')transition('locked');
    if(action==='pause')pause();
    if(action==='vote')vote(button.dataset.team,Number(button.dataset.answer));
    if(action==='simulate')simulate();
    if(action==='reveal')reveal();
    if(action==='next')next();
    if(action==='replay'&&state.phase==='result')start();
    if(action==='tiebreak'&&state.phase==='result'&&!state.tieUsed&&winners().length>1){state.tieIds=winners().map(t=>t.id);state.tieUsed=true;state.round=questions().length;state.votes={};state.simulated=false;transition('read',10);window.scrollTo({top:0,behavior:'smooth'})}
    if(action==='sound'){state.sound=!state.sound;save();render();if(state.sound)tone(660,.16)}
    if(action==='fullscreen'){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Có thể dùng phím F11 trên trình duyệt để mở toàn màn hình.')}}
  });
  ROOT.addEventListener('input',event=>{
    if(event.target.matches('[data-name]')){const t=state.teams.find(t=>t.id===event.target.dataset.name);if(t)t.name=event.target.value.slice(0,28);save()}
  });
  ROOT.addEventListener('change',event=>{
    if(event.target.id==='answer-seconds'&&state.phase==='lobby'){state.answerSeconds=Number(event.target.value);save();render()}
    if(event.target.matches('[data-name]')){captureNames();save()}
  });
  document.addEventListener('keydown',event=>{
    if(dialogOpen&&event.key==='Escape'){document.getElementById('reset-dialog')?.remove();dialogOpen=false;if(resumeAfterDialog)pause();resumeAfterDialog=false;ROOT.querySelector('[data-act="home"]')?.focus();return;}
    if(dialogOpen&&event.key==='Tab'){const buttons=[...document.querySelectorAll('#reset-dialog button')];const last=buttons.at(-1),first=buttons[0];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}return;}
    if(dialogOpen||/INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement?.tagName))return;
    if(event.code==='Space'&&['read','answer'].includes(state.phase)){event.preventDefault();pause()}
  });
  window.addEventListener('pagehide',save);
  setInterval(()=>{
    if(!['read','answer'].includes(state.phase)||state.paused||dialogOpen)return;
    const seconds=Math.max(0,Math.ceil((state.deadline-Date.now())/1000));
    if(seconds===0){const wasRead=state.phase==='read';transition(wasRead?'answer':'locked',wasRead?state.answerSeconds:0);tone(wasRead?700:350,.2);return;}
    if(seconds===lastTick)return;
    lastTick=seconds;state.remaining=seconds;
    const clockEl=document.getElementById('clock-value'),fill=document.getElementById('time-fill');
    if(clockEl){clockEl.textContent=String(seconds).padStart(2,'0');clockEl.closest('.clock').classList.toggle('urgent',seconds<=5)}
    if(fill)fill.style.width=(seconds/(state.phase==='read'?10:state.answerSeconds)*100)+'%';
    if(seconds<=3)tone(550,.07);
  },200);
  render();
})();
