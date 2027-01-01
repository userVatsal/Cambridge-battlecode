// Counts visits. Vercel's counter sets no cookies, so it always runs. Google Analytics does, so it waits for a yes.
const ID = 'G-VVCVS38Q84', VERCEL = 'goldrush-bot.vercel.app', CLOUDFLARE = /^goldrush-bot\.[a-z0-9-]+\.workers\.dev$/, KEY = 'analytics';
const live = location.hostname === VERCEL || CLOUDFLARE.test(location.hostname); // test copies of the site don't count as visits
const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const load = (src) => document.head.append(el('script', { src, async: true }));
let choice = null, loaded = false;
try { choice = localStorage.getItem(KEY); } catch { /* storage is blocked, so the choice lasts for this visit */ }

function start() {
  window[`ga-disable-${ID}`] = false;
  if (loaded || !live) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  window.gtag('js', new Date());
  window.gtag('config', ID, { allow_google_signals: false });
  load(`https://www.googletagmanager.com/gtag/js?id=${ID}`);
}
function stop() {
  window[`ga-disable-${ID}`] = true;
  for (const c of document.cookie.split('; ')) {
    const name = c.split('=')[0];
    if (name.startsWith('_ga')) for (const where of ['', `; domain=${location.hostname}`]) document.cookie = `${name}=; path=/; max-age=0${where}`;
  }
}
function choose(next) {
  choice = next;
  try { localStorage.setItem(KEY, next); } catch { /* as above */ }
  document.querySelector('.consent')?.remove();
  if (next === 'yes') start(); else stop();
}
function ask() {
  if (document.querySelector('.consent')) return;
  const button = (text, answer) => el('button', { type: 'button', textContent: text, onclick: () => choose(answer) });
  const box = el('section', { className: 'consent' }, el('p', {}, 'Can we use Google Analytics cookies to see how people use this page?'), el('div', {}, button('No thanks', 'no'), button("Yes, that's fine", 'yes')));
  box.setAttribute('aria-label', 'Analytics cookies');
  document.body.append(box);
}

// Pages call window.track?.(), so they still work when a blocker stops this file. Never pass what someone typed or pasted.
window.track = (name, params) => { if (loaded && choice === 'yes') window.gtag('event', name, params); };

if (location.hostname === VERCEL) { window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); }; load('/_vercel/insights/script.js'); }
document.querySelector('#cookies').addEventListener('click', ask);
if (choice === 'yes') start(); else if (choice !== 'no') ask();
