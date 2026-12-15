// Shared by every tool: the "Add to Email" button saves a snapshot of the
// tool's generated HTML (the #html-output box) to the Email Builder board.
// The board lives in this browser's localStorage, which every tool can reach
// because they're all served from the same address (localhost:3000).

(function () {
  const KEY = 'email-builder-pieces';
  const DEFAULT_SPACE = 20; // px of space after each piece

  function readPieces() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }
  function writePieces(pieces) {
    localStorage.setItem(KEY, JSON.stringify(pieces)); // may throw if storage is blocked or full
  }

  // A starting name for the piece: the first show photo's alt text, if any.
  function guessLabel(tool, html) {
    const m = html.match(/<img[^>]*\salt="([^"]+)"/i);
    if (!m) return tool;
    const alt = m[1].replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/\s+performance$/i, '').trim();
    return alt || tool;
  }

  window.addToEmail = function (tool) {
    const box = document.getElementById('html-output');
    const html = (box && box.value || '').trim();
    if (!html) { showToast('Generate the HTML first, then add it to the email.', true); return; }

    const pieces = readPieces();
    const earlier = pieces.map(p => p.tool).lastIndexOf(tool);
    const piece = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      tool,
      label: guessLabel(tool, html),
      html,
      addedAt: Date.now(),
      spaceAfter: DEFAULT_SPACE,
    };
    pieces.push(piece);
    try { writePieces(pieces); } catch (e) {
      showToast("Couldn't save to the Email Builder — this browser is blocking storage.", true);
      return;
    }

    const actions = [];
    if (earlier >= 0) {
      actions.push({
        text: `Replace the earlier ${tool} instead`,
        run() {
          const list = readPieces();
          const i = list.findIndex(p => p.id === piece.id);
          const old = list.map(p => p.tool).lastIndexOf(tool, i - 1);
          if (i < 0 || old < 0) return;
          list[i].spaceAfter = list[old].spaceAfter;
          list[old] = list[i];       // new piece takes the earlier one's spot
          list.splice(i, 1);
          try { writePieces(list); } catch (e) {}
          showToast(`Replaced the earlier ${tool} piece.`);
        },
      });
    }
    showToast(`Added to the email — ${pieces.length} piece${pieces.length === 1 ? '' : 's'} so far.`, false, actions);
  };

  // ── Toast ────────────────────────────────────────────────────────────────
  let toastTimer;
  function showToast(message, isError, actions) {
    let el = document.getElementById('email-board-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'email-board-toast';
      el.style.cssText = 'position:fixed; right:20px; bottom:20px; z-index:1000; max-width:360px; background:#1a1a1a; color:#fff; font:13px/1.45 "Segoe UI", system-ui, sans-serif; padding:12px 14px; border-radius:8px; box-shadow:0 6px 24px rgba(0,0,0,0.25); display:flex; flex-direction:column; gap:8px;';
      document.body.appendChild(el);
    }
    el.style.borderLeft = '4px solid ' + (isError ? '#c60223' : '#1a7a3c');
    el.innerHTML = '';
    const msg = document.createElement('div');
    msg.textContent = message;
    el.appendChild(msg);

    const row = document.createElement('div');
    row.style.cssText = 'display:flex; gap:12px; flex-wrap:wrap;';
    const linkStyle = 'color:#ff8a9b; font-weight:600; text-decoration:none; background:none; border:none; padding:0; font:inherit; font-weight:600; cursor:pointer;';
    (actions || []).forEach(a => {
      const b = document.createElement('button');
      b.textContent = a.text;
      b.style.cssText = linkStyle;
      b.onclick = a.run;
      row.appendChild(b);
    });
    if (!isError) {
      const open = document.createElement('a');
      open.href = '../email-builder/index.html';
      open.textContent = 'Open Email Builder →';
      open.style.cssText = linkStyle;
      row.appendChild(open);
    }
    if (row.children.length) el.appendChild(row);

    el.style.display = 'flex';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.display = 'none'; }, actions && actions.length ? 9000 : 5000);
  }
})();
