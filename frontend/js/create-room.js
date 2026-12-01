(() => {
  'use strict';

  const cfg = window.MG_CONFIG || {};
  const byId = id => document.getElementById(id);
  const form = byId('create-room-form');
  const pin = byId('room-pin');
  const customCode = byId('custom-code');
  const submit = byId('create-button');
  const message = byId('room-message');
  const english = (() => {
    try { return (localStorage.getItem('mg-lang-v5') || localStorage.getItem('mg-lang-v4')) === 'en'; }
    catch { return false; }
  })();
  const text = (vi, en) => english ? en : vi;
  const showMessage = (value, error = false) => {
    message.textContent = value;
    message.classList.toggle('is-error', error);
  };

  if (english) {
    document.documentElement.lang = 'en';
    document.title = 'Create room · Mangrove Guardian';
    const labels = {
      'back-link': 'Back to the shared forest',
      'room-title': 'Create a room',
      'room-instructions': 'Enter the six-digit password to create a room code and QR code.',
      'custom-code-label': 'Custom room code',
      'custom-code-hint': 'Use 4–16 letters or digits. Leave it blank for an automatic code.',
      'pin-label': 'Six-digit password',
      'create-button': 'Verify and create room',
      'scan-instructions': 'Scan the QR code to open the game for this room.',
      'player-link': 'Open player link',
      'copy-link': 'Copy link',
      'host-link': 'View shared forest',
      'another-room': 'Create another room'
    };
    for (const [id, label] of Object.entries(labels)) byId(id).textContent = label;
    byId('room-qr').alt = 'QR code to join the game';
  }

  const roomCode = new URLSearchParams(location.search).get('event');
  if (/^[A-Z0-9]{4,16}$/.test(roomCode || '')) {
    const back = new URL(byId('back-link').href);
    back.searchParams.set('event', roomCode);
    byId('back-link').href = back.href;
  }

  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) {
    submit.disabled = true;
    showMessage(text('Chưa cấu hình dịch vụ tạo phòng.', 'Room creation is not configured.'), true);
    return;
  }

  function showRoom(code) {
    const player = new URL(cfg.publicSiteUrl || './', location.href);
    player.search = '';
    player.hash = '';
    player.searchParams.set('event', code);
    const host = new URL(player);
    host.searchParams.set('view', 'host');
    const qr = byId('room-qr');
    qr.src = 'https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=12&data=' + encodeURIComponent(player.href);
    qr.addEventListener('error', () => {
      showMessage(text('Không tải được QR. Bạn vẫn có thể sao chép liên kết.', 'The QR image could not load. You can still copy the link.'), true);
    }, { once: true });
    byId('room-code').textContent = text('Mã phòng ', 'Room code ') + code;
    byId('player-link').href = player.href;
    byId('host-link').href = host.href;
    pin.value = '';
    form.hidden = true;
    byId('room-result').hidden = false;
    byId('host-link').focus();
  }

  byId('copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(byId('player-link').href);
      showMessage(text('Đã sao chép liên kết.', 'Link copied.'));
    } catch {
      showMessage(text('Hãy sao chép địa chỉ bằng liên kết người chơi.', 'Copy the address from the player link.'), true);
    }
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const requested = customCode.value.trim();
    if (requested && !/^[A-Za-z0-9]{4,16}$/.test(requested)) {
      showMessage(text('Mã phòng phải có 4–16 chữ cái hoặc chữ số.', 'Use 4–16 letters or digits for the room code.'), true);
      customCode.focus();
      return;
    }
    submit.disabled = true;
    showMessage(text('Đang tạo phòng…', 'Creating room…'));
    const key = cfg.supabaseAnonKey;
    try {
      const headers = { apikey: key, 'Content-Type': 'application/json' };
      if (key.startsWith('eyJ')) headers.Authorization = 'Bearer ' + key;
      const response = await fetch(cfg.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/mg_create_room', {
        method: 'POST',
        headers,
        body: JSON.stringify({ p_pin: pin.value, p_code: requested.toUpperCase() || null })
      });
      if (!response.ok) throw new Error('Room service failed');
      const result = await response.json();
      if (result.status === 'created' && /^[A-Z0-9]{4,16}$/.test(result.code)) {
        showMessage('');
        showRoom(result.code);
      } else if (result.status === 'invalid') {
        showMessage(text('Mật khẩu chưa đúng.', 'Incorrect password.'), true);
        pin.select();
      } else if (result.status === 'code_taken') {
        showMessage(text('Mã phòng này đã được dùng. Hãy chọn mã khác.', 'This room code is taken. Choose another one.'), true);
        customCode.select();
      } else if (result.status === 'invalid_code') {
        showMessage(text('Mã phòng phải có 4–16 chữ cái hoặc chữ số.', 'Use 4–16 letters or digits for the room code.'), true);
        customCode.select();
      } else if (result.status === 'limited') {
        showMessage(text('Bạn đã thử quá nhiều lần. Hãy chờ một phút.', 'Too many attempts. Please wait one minute.'), true);
      } else {
        throw new Error('Room creation unavailable');
      }
    } catch {
      showMessage(text('Chưa tạo được phòng. Hãy thử lại sau.', 'Could not create a room. Please try again later.'), true);
    } finally {
      submit.disabled = false;
    }
  });
})();
