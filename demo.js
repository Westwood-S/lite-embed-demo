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
