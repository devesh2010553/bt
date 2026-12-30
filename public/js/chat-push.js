(() => {
  const admin = document.currentScript.dataset.role === 'admin';
  if (!('Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window)) return;
  const ready = navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready);
  ready.catch(console.warn);
  let queue = Promise.resolve();
  function sync() {
    if (Notification.permission !== 'granted') return;
    queue = queue.then(async () => {
      const reg = await ready;
      const { publicKey } = await (await fetch('/vapid-public-key')).json();
      if (!publicKey) throw Error('Push key missing');
      const key = Uint8Array.from(atob(publicKey.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0));
      const sub = await reg.pushManager.getSubscription() ||
        await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:key});
      const headers = {'Content-Type':'application/json'};
      if (!admin && localStorage.bt_chat_active) headers['X-Chat-Key'] = localStorage.bt_chat_key;
      const res = await fetch('/subscribe', { method:'POST', headers,
        body:JSON.stringify({...sub.toJSON(), role:admin ? 'admin' : 'customer'}) });
      if (!res.ok) throw Error('Push registration returned ' + res.status);
    }).catch(console.warn);
    return queue;
  }
  window.syncChatPush = sync;
  if (Notification.permission === 'granted') { sync(); return; }
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby','alertHeading');
  dialog.style.cssText='margin:auto;padding:26px;width:min(390px,90vw);border:none;border-radius:20px;background:white;color:#122322;box-shadow:0 14px 60px #102a2050;font:15px/1.5 inherit';
  dialog.innerHTML = '<img width="42" alt="" src="/images/favicon.png"><h2 id="alertHeading" style="margin:12px 0 6px;font-size:21px"></h2><p style="line-height:1.55;color:#465957;margin:0 0 20px"></p><button style="background:#007966;color:white;border:0;border-radius:9px;padding:12px 17px;font-weight:700;cursor:pointer">Allow notifications</button> <button style="border:0;background:white;color:#36514c;padding:12px;cursor:pointer">Later</button>';
  document.body.append(dialog);
  const [enable, later] = dialog.querySelectorAll('button');
  function refresh() {
    if (Notification.permission === 'granted') { dialog.close(); sync(); return; }
    const blocked = Notification.permission === 'denied';
    dialog.querySelector('h2').textContent = blocked ? 'Notifications are blocked' : 'Allow notifications?';
    dialog.querySelector('p').textContent = blocked
      ? 'Open the site settings beside the address bar, set Notifications to Allow, then reload this page.'
      : admin ? 'Get an alert when a customer sends a message or makes a booking.' : 'Get an alert when Brajwasi replies to your chat.';
    enable.hidden = blocked;
    later.textContent = blocked ? 'Got it' : 'Later';
  }
  later.onclick = () => dialog.close();
  enable.onclick = async () => {
    try { await Notification.requestPermission(); } catch (err) { console.warn(err); }
    if (Notification.permission === 'default') dialog.close();
    else refresh();
  };
  refresh();
  if (Notification.permission !== 'granted') dialog.showModal();
  window.addEventListener('focus', () => { if (dialog.open) refresh(); });
})();
