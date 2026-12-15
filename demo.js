// Never evaluate pasted markup. Only the public installation ID may vary.
(() => {
  const slot = 'ochre-chat';
  const valid = /^pk_[A-Za-z0-9_-]{20,40}$/;
  const loader = 'https://agentforce-lite.com/embed/';
  const panel = document.createElement('details');
  panel.innerHTML = `<summary>Try a chat installation</summary>
    <p>Use a disposable demo agent with synthetic data and no real actions. Add <strong></strong> under Where it appears and enable Web chat. This allows the whole origin, including other projects on this host.</p>
    <form><label>Paste the public installation tag or public pk_ identifier only<textarea rows="3" required maxlength="512" autocomplete="off"></textarea></label>
    <button>Load chat</button> <button type="button">Disconnect</button></form>
    <p role="status"></p>`;
  document.body.append(panel);
  panel.querySelector('strong').textContent = location.origin;
  const status = panel.querySelector('[role=status]');
  const input = panel.querySelector('textarea');
  let id;
  try { id = sessionStorage.getItem(slot); } catch { status.textContent = 'Allow tab storage to test chat.'; }
  panel.open = !id;
  panel.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const raw = input.value.trim();
    const match = raw.match(/^<script\s+src="https:\/\/agentforce-lite\.com\/embed\/(pk_[A-Za-z0-9_-]{20,40})\.js"\s+async><\/script>$/) ||
      raw.match(/^<script\s+src="https:\/\/agentforce-lite\.com\/embed\.js"\s+data-key="(pk_[A-Za-z0-9_-]{20,40})"\s+async><\/script>$/);
    const key = match ? match[1] : raw;
    if (!valid.test(key)) { status.textContent = 'Use the standard agentforce-lite.com tag or its public pk_ identifier.'; return; }
    try { sessionStorage.setItem(slot, key); input.value = ''; location.reload(); }
    catch { status.textContent = 'Allow tab storage to test chat.'; }
  };
  panel.querySelector('[type=button]').onclick = () => { sessionStorage.removeItem(slot); location.reload(); };
  if (!valid.test(id)) return;
  status.textContent = 'Waiting for chat…';
  const script = document.createElement('script');
  script.src = loader + id + '.js';
  script.async = true;
  document.body.append(script);
  setTimeout(() => {
    const ok = !!document.querySelector('iframe[src^="https://agentforce-lite.com/embed/"]');
    panel.open = !ok;
    status.textContent = ok ? 'Chat loaded. Ask a question, then switch pages to check the history.' :
      'No chat detected yet. Check your domain, Web chat switch and browser content policy.';
  }, 6000);
})();

// Offline preview only. A connected Agentforce agent supplies its own launcher.
if (!document.querySelector('script[src^="https://agentforce-lite.com/embed/"]')) {
  const preview = document.createElement('aside');
  preview.className = 'chat-preview';
  preview.setAttribute('aria-label', 'Ochre House demo chat');
  preview.innerHTML = `
    <div id="chat-panel" hidden>
      <strong>Ochre House · Local demo</strong>
      <p>Ask about shipping, returns, lamp care or price. This demo uses preset answers.</p>
      <div role="log" aria-label="Conversation"></div>
      <form><input required maxlength="200" aria-label="Question" placeholder="Ask a question…" autocomplete="off">
      <button>Send</button></form>
    </div>
    <button type="button" aria-controls="chat-panel" aria-expanded="false" aria-label="Open demo chat">
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
        <path d="M21 11a9 9 0 0 1-13 8l-5 2 1.5-5A9 9 0 1 1 21 11Z"/>
        <path d="M8 10h8M8 14h5"/>
      </svg>
    </button>`;
  document.body.append(preview);
  const toggle = preview.querySelector('[aria-controls]');
  const panel = preview.querySelector('#chat-panel');
  const input = preview.querySelector('input');
  const log = preview.querySelector('[role=log]');
  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close demo chat' : 'Open demo chat');
    if (open) log.scrollTop = log.scrollHeight;
    (open ? input : toggle).focus();
  }
  toggle.onclick = () => setOpen(panel.hidden);
  preview.onkeydown = event => {
    if (event.key === 'Escape' && !panel.hidden) setOpen(false);
  };

  function answer(question) {
    if (/return|refund/i.test(question)) return 'Return unused items in their original packaging within 30 days of delivery.';
    if (/ship|deliver|arriv/i.test(question)) return 'Standard delivery takes 3–5 business days. Shipping is free on orders over $100.';
    if (/care|dust|clean/i.test(question)) return 'Dust the linen shade and ceramic base with a dry microfiber cloth.';
    if (/cost|price|how much/i.test(question)) return 'The Cove table lamp costs $148.';
    return 'Try asking “How long does shipping take?” or “How do I clean the lamp?”';
  }
  const historyKey = 'ochre-preview-questions';
  function show(question) {
    for (const line of ['You: ' + question, 'Demo: ' + answer(question)]) {
      const message = document.createElement('p');
      message.textContent = line;
      log.append(message);
    }
    log.scrollTop = log.scrollHeight;
  }
  let questions = [];
  try {
    const saved = JSON.parse(sessionStorage.getItem(historyKey));
    if (Array.isArray(saved)) questions = saved.filter(q => typeof q === 'string').slice(-10);
  } catch { /* The preview also works without storage. */ }
  questions.forEach(show);
  preview.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) return;
    show(question);
    questions = [...questions, question].slice(-10);
    try { sessionStorage.setItem(historyKey, JSON.stringify(questions)); } catch { /* Tab storage unavailable. */ }
    input.value = '';
    input.focus();
  };
}
