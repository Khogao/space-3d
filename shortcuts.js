/**
 * Unified Observatory Keyboard Shortcut System + '?' Cheat-Sheet Modal + Key Toast
 * Shared across solar-system.html (SS) and milkyway.html (MW)
 */
(function (global) {
  function injectStyles() {
    if (document.getElementById('space-shortcuts-css')) return;
    const st = document.createElement('style');
    st.id = 'space-shortcuts-css';
    st.textContent = `
      #key-toast {
        position: fixed; top: 18px; left: 50%; transform: translate(-50%, -8px);
        z-index: 40; pointer-events: none; opacity: 0;
        background: rgba(12, 14, 18, 0.92);
        border: 1px solid rgba(212, 168, 83, 0.55);
        border-radius: 999px; padding: 5px 14px;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 11.5px; color: #eceff4; white-space: nowrap;
        box-shadow: 0 8px 26px rgba(0, 0, 0, 0.6);
        transition: opacity 0.18s ease, transform 0.18s ease;
      }
      #key-toast.show { opacity: 1; transform: translate(-50%, 0); }
      #key-toast kbd {
        display: inline-block; padding: 1px 6px; margin-right: 7px;
        background: rgba(212, 168, 83, 0.16); border: 1px solid rgba(212, 168, 83, 0.5);
        border-radius: 4px; color: #d4a853; font-weight: 700; font-size: 10.5px;
      }

      #sc-backdrop {
        position: fixed; inset: 0; z-index: 50; display: none;
        align-items: center; justify-content: center; padding: 16px;
        background: rgba(4, 5, 7, 0.72); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
      }
      #sc-backdrop.open { display: flex; }
      #sc-modal {
        width: 560px; max-width: 100%; max-height: 82vh; overflow-y: auto;
        background: rgba(12, 14, 18, 0.96);
        border: 1px solid rgba(255, 255, 255, 0.18); border-radius: 8px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.75);
        padding: 16px 18px; color: #eceff4;
      }
      .sc-head {
        display: flex; align-items: center; justify-content: space-between;
        padding-bottom: 10px; margin-bottom: 12px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }
      .sc-title {
        font-family: ui-monospace, monospace; font-size: 12px; font-weight: 700;
        letter-spacing: 0.1em; text-transform: uppercase; color: #d4a853;
      }
      .sc-grid {
        display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px 18px;
      }
      @media (max-width: 600px) { .sc-grid { grid-template-columns: 1fr; } }
      .sc-sec-h {
        font-family: ui-monospace, monospace; font-size: 10px; font-weight: 700;
        letter-spacing: 0.12em; text-transform: uppercase; color: #8ab0d4;
        margin-bottom: 7px;
      }
      .sc-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 4px 0; border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        font-size: 12px;
      }
      .sc-row:last-child { border-bottom: none; }
      .sc-desc { color: #d1d5db; }
      .sc-keys { display: inline-flex; gap: 4px; flex-shrink: 0; }
      .sc-keys kbd {
        font-family: ui-monospace, monospace; font-size: 10.5px; font-weight: 600;
        padding: 2px 6px; border-radius: 4px;
        background: rgba(255, 255, 255, 0.07);
        border: 1px solid rgba(255, 255, 255, 0.22);
        color: #f8fafc;
      }

      /* Toggleable Bottom-Left Compact Shortcut Legend */
      #sc-legend {
        position: fixed; left: 14px; bottom: 14px; z-index: 12;
        width: 212px;
        background: rgba(12, 14, 18, 0.84);
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 6px;
        padding: 8px 10px; color: #d8dee9;
        box-shadow: 0 8px 26px rgba(0, 0, 0, 0.5);
        transition: opacity 0.25s ease;
      }
      #sc-legend.collapsed {
        width: auto; padding: 4px 10px; border-radius: 999px; cursor: pointer;
      }
      #sc-legend.collapsed .scl-body { display: none; }
      body.cinema #sc-legend { opacity: 0; pointer-events: none; }
      .scl-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        font-family: ui-monospace, monospace; font-size: 10px; font-weight: 700;
        letter-spacing: 0.1em; text-transform: uppercase; color: #d4a853;
      }
      .scl-toggle {
        appearance: none; background: transparent; border: none; color: #8c96a8;
        font-family: ui-monospace, monospace; font-size: 11px; padding: 0 3px; cursor: pointer;
      }
      .scl-toggle:hover { color: #fff; background: transparent; border: none; }
      .scl-body {
        margin-top: 6px; padding-top: 5px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        display: grid; grid-template-columns: 1fr; gap: 3px;
        font-size: 10.5px;
      }
      .scl-item {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
      }
      .scl-item span { color: #b8c2d1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .scl-item kbd {
        font-family: ui-monospace, monospace; font-size: 10.5px; font-weight: 600;
        padding: 1px 5px; border-radius: 3px; flex-shrink: 0;
        background: rgba(255, 255, 255, 0.07);
        border: 1px solid rgba(255, 255, 255, 0.18);
        color: #f1f5f9;
      }
      @media (max-width: 1160px) {
        #sc-legend { bottom: var(--dock-h, 68px); }
      }
      @media (max-width: 760px) {
        #sc-legend { display: none; }
      }
    `;
    document.head.appendChild(st);
  }

  global.initSpaceShortcuts = function (cfg) {
    injectStyles();

    const toast = document.createElement('div');
    toast.id = 'key-toast';
    document.body.appendChild(toast);
    let toastTimer = null;

    function showToast(keyLabel, text) {
      toast.innerHTML = `<kbd>${keyLabel}</kbd>${text}`;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 1350);
    }

    const backdrop = document.createElement('div');
    backdrop.id = 'sc-backdrop';
    backdrop.innerHTML = `<div id="sc-modal" role="dialog" aria-modal="true"></div>`;
    document.body.appendChild(backdrop);
    const modal = backdrop.querySelector('#sc-modal');

    function renderModal() {
      const vi = (cfg.getLang ? cfg.getLang() : 'vi') === 'vi';
      const isSS = cfg.page === 'ss';
      const navRows = isSS ? [
        ['0', vi ? 'Toàn cảnh (Mặt Trời)' : 'Overview (Sun)'],
        ['1 – 8', vi ? 'Bay tới 8 Hành tinh' : 'Fly to 8 Planets'],
        ['9', vi ? 'Sao Diêm Vương (Pluto)' : 'Pluto'],
        ['J / P / V', vi ? 'JWST · Parker · Voyager 1' : 'JWST · Parker · Voyager 1'],
        ['M', vi ? 'Đổi chế độ trực quan' : 'Cycle Visual Mode']
      ] : [
        ['0', vi ? 'Toàn cảnh Ngân Hà' : 'Galaxy Overview'],
        ['1 / 2', vi ? 'Nhìn ngang · Lõi Sgr A*' : 'Edge-on · Sgr A* Core'],
        ['3 / 4', vi ? 'Hệ Mặt Trời · 5 Tàu' : 'Solar System · 5 Probes'],
        ['5 / 6', vi ? 'Magellan · Vùng GHZ' : 'Magellan · GHZ Zone'],
        ['7 / 8', vi ? 'Sóng Ánh Sáng · Milkomeda' : 'Light Wave · Milkomeda'],
        ['M', vi ? 'Đổi mật độ sao (100K/500K/1M)' : 'Cycle Star Count']
      ];
      const timeRows = [
        ['Space', vi ? 'Tạm dừng / Tiếp tục' : 'Pause / Resume'],
        ['[  /  ]', vi ? 'Giảm / Tăng tốc độ thời gian' : 'Slower / Faster Speed'],
        ['S', vi ? 'Nhập tốc độ tùy ý' : 'Custom Speed Input'],
        ['R', vi ? 'Về Thời gian thực (1× Live)' : 'Reset to 1× Live'],
        ['T', vi ? 'Chọn ngày / năm lịch sử' : 'Custom Historical Date']
      ];
      const uiRows = [
        ['O', vi ? 'Bật / Tắt đường Quỹ đạo' : 'Toggle Orbits'],
        ['B', vi ? 'Bật / Tắt chế độ Sáng bừng (360°)' : 'Toggle Full-Bright Mode'],
        ['D', vi ? 'Chế độ Đo khoảng cách A ↔ B' : 'Distance Ruler (A ↔ B)'],
        ['W', vi ? 'Mở / Đóng Bách khoa Wiki' : 'Toggle Astro-Wiki'],
        ['/', vi ? 'Tìm nhanh trong Wiki' : 'Search Astro-Wiki'],
        ['L', vi ? 'Đổi ngôn ngữ VI / EN' : 'Switch VI / EN'],
        ['H', vi ? 'Chế độ Toàn màn hình (Cinema)' : 'Cinema Mode'],
        ['G', isSS ? (vi ? 'Sang Ngân Hà 3D' : 'Open Milky Way 3D') : (vi ? 'Sang Hệ Mặt Trời 3D' : 'Open Solar System 3D')],
        ['Esc', vi ? 'Đóng bảng / Về Toàn cảnh' : 'Close / Reset Overview'],
        ['?  /  K', vi ? 'Bảng phím tắt · Ẩn chú giải' : 'Shortcuts · Toggle Legend']
      ];
      const mkRows = arr => arr.map(([k, d]) => `<div class="sc-row"><span class="sc-desc">${d}</span><span class="sc-keys"><kbd>${k}</kbd></span></div>`).join('');
      modal.innerHTML = `
        <div class="sc-head">
          <span class="sc-title">${vi ? 'PHÍM TẮT ĐIỀU KHIỂN // ' + (isSS ? 'HỆ MẶT TRỜI' : 'NGÂN HÀ') : 'KEYBOARD SHORTCUTS // ' + (isSS ? 'SOLAR SYSTEM' : 'MILKY WAY')}</span>
          <button id="sc-close" style="padding:3px 9px;">✕</button>
        </div>
        <div class="sc-grid">
          <div>
            <div class="sc-sec-h">${vi ? 'Thời gian & Tốc độ' : 'Time & Speed'}</div>
            ${mkRows(timeRows)}
            <div class="sc-sec-h" style="margin-top:12px;">${vi ? 'Camera & Thiên thể' : 'Camera & Targets'}</div>
            ${mkRows(navRows)}
          </div>
          <div>
            <div class="sc-sec-h">${vi ? 'Giao diện & Bách khoa' : 'Interface & Wiki'}</div>
            ${mkRows(uiRows)}
          </div>
        </div>
      `;
      modal.querySelector('#sc-close').onclick = () => backdrop.classList.remove('open');
    }

    function toggleHelp() {
      if (backdrop.classList.contains('open')) backdrop.classList.remove('open');
      else { renderModal(); backdrop.classList.add('open'); }
    }
    backdrop.addEventListener('click', e => { if (e.target === backdrop) backdrop.classList.remove('open'); });

    const btnHelp = document.getElementById('btn-shortcuts');
    if (btnHelp) btnHelp.onclick = toggleHelp;

    // --- Toggleable Bottom-Left Shortcut Legend ---
    const legend = document.createElement('div');
    legend.id = 'sc-legend';
    let legendOpen = localStorage.getItem('space3d_legend') === '1';
    document.body.appendChild(legend);

    function renderLegend() {
      const vi = (cfg.getLang ? cfg.getLang() : 'vi') === 'vi';
      const isSS = cfg.page === 'ss';
      legend.classList.toggle('collapsed', !legendOpen);
      const items = [
        ['Space', vi ? 'Tạm dừng / Chạy' : 'Pause / Play'],
        ['[ / ]', vi ? 'Giảm / Tăng tốc' : 'Slower / Faster'],
        ['S / R', vi ? 'Tốc độ tùy ý · Live' : 'Custom Speed · Live'],
        ['0 / Esc', vi ? 'Về Toàn cảnh' : 'Overview'],
        ['1 – 8', isSS ? (vi ? '8 Hành tinh' : '8 Planets') : (vi ? 'Góc nhìn & Chế độ' : 'Views & Modes')],
        ['D', vi ? 'Đo khoảng cách 3D' : '3D Distance Ruler'],
        ['O / W', vi ? 'Quỹ đạo · Wiki' : 'Orbits · Wiki'],
        ['B / M', vi ? 'Sáng bừng · Chế độ' : 'Bright · Mode'],
        ['G / H', vi ? 'Đổi MW↔SS · Cinema' : 'MW↔SS · Cinema'],
        ['? / K', vi ? 'Tất cả · Ẩn bảng này' : 'All · Hide Legend']
      ];
      legend.innerHTML = `
        <div class="scl-head">
          <span id="scl-title">${vi ? '⌨ PHÍM TẮT' : '⌨ SHORTCUTS'}</span>
          <button class="scl-toggle" id="scl-btn" title="${vi ? 'Bật/tắt (Phím K)' : 'Toggle (Key K)'}">${legendOpen ? '—' : '+'}</button>
        </div>
        <div class="scl-body">
          ${items.map(([k, d]) => `<div class="scl-item"><span>${d}</span><kbd>${k}</kbd></div>`).join('')}
        </div>
      `;
      legend.querySelector('#scl-btn').onclick = e => { e.stopPropagation(); toggleLegend(); };
      legend.onclick = () => { if (!legendOpen) toggleLegend(); };
    }
    function toggleLegend() {
      legendOpen = !legendOpen;
      localStorage.setItem('space3d_legend', legendOpen ? '1' : '0');
      renderLegend();
    }
    renderLegend();
    // Auto-refresh legend language when user clicks VI/EN button
    const langBtn = document.getElementById('btn-lang');
    if (langBtn) langBtn.addEventListener('click', () => setTimeout(renderLegend, 20));

    window.addEventListener('keydown', e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement ? document.activeElement.tagName : '';
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA';

      if (e.key === 'Escape') {
        if (backdrop.classList.contains('open')) { backdrop.classList.remove('open'); return; }
        if (inInput) { document.activeElement.blur(); return; }
        if (cfg.actions.escape) {
          const msg = cfg.actions.escape();
          if (msg) showToast('Esc', msg);
        }
        return;
      }
      if (inInput) return;

      const k = e.key;
      const kl = k.toLowerCase();

      if (k === '?' || k === 'F1') { e.preventDefault(); toggleHelp(); return; }
      if (k === '/') {
        e.preventDefault();
        if (cfg.actions.search) { cfg.actions.search(); showToast('/', (cfg.getLang() === 'vi') ? 'Tìm trong Wiki' : 'Search Wiki'); }
        return;
      }
      if (k === ' ') {
        e.preventDefault();
        if (cfg.actions.togglePause) {
          const msg = cfg.actions.togglePause();
          if (msg) showToast('Space', msg);
        }
        return;
      }
      if (k === '[' || k === ',') {
        if (cfg.actions.stepSpeed) { const msg = cfg.actions.stepSpeed(-1); if (msg) showToast('[', msg); }
        return;
      }
      if (k === ']' || k === '.') {
        if (cfg.actions.stepSpeed) { const msg = cfg.actions.stepSpeed(1); if (msg) showToast(']', msg); }
        return;
      }
      if (kl === 'r' && cfg.actions.resetLive) { showToast('R', cfg.actions.resetLive()); return; }
      if (kl === 's' && cfg.actions.customSpeed) { cfg.actions.customSpeed(); return; }
      if (kl === 't' && cfg.actions.customEpoch) { cfg.actions.customEpoch(); return; }
      if (kl === 'o' && cfg.actions.toggleOrbit) { showToast('O', cfg.actions.toggleOrbit()); return; }
      if (kl === 'b' && cfg.actions.toggleBright) { showToast('B', cfg.actions.toggleBright()); return; }
      if (kl === 'd' && cfg.actions.toggleMeasure) { showToast('D', cfg.actions.toggleMeasure()); return; }
      if (kl === 'w' && cfg.actions.toggleWiki) { showToast('W', cfg.actions.toggleWiki()); return; }
      if (kl === 'l' && cfg.actions.toggleLang) { showToast('L', cfg.actions.toggleLang()); return; }
      if (kl === 'h' && cfg.actions.toggleCinema) { showToast('H', cfg.actions.toggleCinema()); return; }
      if (kl === 'm' && cfg.actions.cycleMode) { showToast('M', cfg.actions.cycleMode()); return; }
      if (kl === 'g' && cfg.actions.switchView) { cfg.actions.switchView(); return; }
      if (kl === 'k') {
        toggleLegend();
        const vi = (cfg.getLang ? cfg.getLang() : 'vi') === 'vi';
        showToast('K', legendOpen ? (vi ? 'Hiện chú giải phím tắt' : 'Shortcut Legend ON') : (vi ? 'Ẩn chú giải phím tắt' : 'Shortcut Legend OFF'));
        return;
      }

      if (cfg.actions.quickKey) {
        const msg = cfg.actions.quickKey(kl);
        if (msg) showToast(kl.toUpperCase(), msg);
      }
    });
  };
})(window);
