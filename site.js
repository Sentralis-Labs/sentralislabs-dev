'use strict';

const main = document.querySelector('main');
const dialog = document.querySelector('dialog');
const input = document.querySelector('#search');
const results = document.querySelector('#results');
const navLinks = document.querySelectorAll('nav a');
let releaseViewer;

function publicPath(hash) {
  return hash === '#/' ? '/' : hash.slice(1) + '/';
}

// Accept only known legacy routes. A hash must never become an arbitrary redirect.
function followBookmark() {
  const hash = location.hash;
  if (hash === '#/' || Object.keys(sections).some(k=>hash === '#/'+k) ||
      articles.some(a=>articleURL(a) === hash)) {
    location.replace(publicPath(hash) + location.search);
  }
}

function render(moveFocus) {
  releaseViewer?.();
  releaseViewer = null;
  if (dialog.open) dialog.close();
  if (window.localFiles) {
    const hash = location.hash || '#/';
    const a = articles.find(item => articleURL(item) === hash);
    const section = a?.section || Object.keys(sections).find(id => hash === '#/'+id);
    navLinks.forEach(link => {
      const active = link.getAttribute('href') === (section ? '#/'+section : hash);
      if (active) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    });
    if (a) main.innerHTML = article(a);
    else if (section) main.innerHTML = listing(section);
    else if (hash === '#/') main.innerHTML = home();
    else main.innerHTML = '<div class="wrap section"><h1>Page not found</h1><p><a href="#/">Return to the Developer Hub</a></p></div>';
    document.title = main.querySelector('h1').textContent + ' · Sentralis Labs';
    // Only the downloadable standalone preview defines this map.
    main.querySelectorAll('img, a[download]').forEach(el=>{
      const key = el.tagName === 'IMG' ? 'src' : 'href';
      const url = window.localFiles[el.getAttribute(key)];
      if (url) el.setAttribute(key, url);
    });
  }
  if (moveFocus) {
    main.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  const model = main.querySelector('.market');
  if (model) releaseViewer = window.mountMarket(model);
  const form = main.querySelector('#checklist');
  if (form) {
    const update = () => {
      form.querySelector('output').textContent = form.querySelectorAll('input:checked').length + ' of 4 checked';
    };
    form.addEventListener('change', update);
    form.querySelector('[data-clear]').addEventListener('click', () => {
      form.querySelectorAll('input').forEach(box => { box.checked = false; });
      update();
    });
  }
}

async function copyCode(button) {
  const code = button.nextElementSibling.querySelector('code');
  try {
    await navigator.clipboard.writeText(code.textContent);
    button.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    button.textContent = 'Selected';
  }
  setTimeout(()=>{ button.textContent = 'Copy'; }, 1800);
}

main.addEventListener('click',event=>{
  const button = event.target.closest('button');
  if (!button) return;
  if (button.matches('[data-copy]')) copyCode(button);
  const group = button.closest('.choices');
  if (!group) return;
  group.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b === button)));
  if (button.matches('[data-filter]')) {
    const type = button.dataset.filter;
    main.querySelectorAll('.card').forEach(card=>{card.hidden = !!type && card.dataset.product !== type;});
    const count = main.querySelectorAll('.card:not([hidden])').length;
    main.querySelector('#guide-count').textContent = count + (count === 1 ? ' guide' : ' guides');
  } else if (button.matches('[data-icon]')) {
    const name = button.dataset.icon;
    const path = 'assets/' + name + '.png';
    const url = window.localFiles?.[path] || '/' + path;
    main.querySelectorAll('.pair img').forEach((img,i)=>{
      img.src = url;
      img.alt = button.textContent + ' icon with ' + (i ? 'sharp edges' : 'smoothing');
    });
    const download = main.querySelector('a[download]');
    download.href = url;
    download.download = name + '.png';
    download.textContent = 'Download ' + download.download;
  }
});

// Search human-readable article text, excluding source markup and URLs.
function normalize(text) {
  return text.toLowerCase().replace(/(\d),(?=\d)/g,'$1').replace(/[-–—]/g,' ');
}
const searchIndex = articles.map(a=>{
  const node = document.createElement('template');
  node.innerHTML = a.body;
  return normalize([a.section,a.product,a.topic,a.title,a.summary,node.content.textContent].join(' '));
});
function search() {
  const words = normalize(input.value).trim().split(/\s+/);
  const matches = articles.filter((a,i)=>words.every(w=>searchIndex[i].includes(w)));
  document.querySelector('#results-status').textContent = matches.length ?
    (matches.length === 1 ? '1 result' : matches.length+' results') : 'No matches. Try “Godot”, “Windows” or “canopy”.';
  results.innerHTML = matches.map(a=>`<a href="${window.localFiles ? articleURL(a) : publicPath(articleURL(a))}"><span>${sections[a.section]} · ${a.topic}</span>${a.title}</a>`).join('');
}
function openSearch() {
  input.value = '';
  search();
  dialog.showModal();
  input.focus();
}

document.querySelector('.search-trigger').addEventListener('click', openSearch);
document.querySelector('#close').addEventListener('click', ()=>dialog.close());
dialog.addEventListener('click',event=>{
  if (event.target.closest('a')) dialog.close();
  if (event.target===dialog) {
    const r = dialog.getBoundingClientRect();
    if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close();
  }
});
input.addEventListener('input', search);
dialog.addEventListener('keydown',e=>{
  if (e.key === 'Escape') {
    e.preventDefault();
    dialog.close();
  } else if (e.key === 'Enter' && e.target===input) {
    e.preventDefault();
    results.querySelector('a')?.click();
  } else if (['ArrowDown','ArrowUp'].includes(e.key)) {
    e.preventDefault();
    const links = [input,...results.querySelectorAll('a')];
    const i = links.indexOf(document.activeElement);
    links[(i+(e.key==='ArrowDown'?1:-1)+links.length)%links.length].focus();
  }
});
document.addEventListener('keydown',e=>{
  if (dialog.open || e.altKey || e.isComposing || e.target.matches('input,textarea,[contenteditable]')) return;
  if ((e.key.toLowerCase()==='k' && (e.ctrlKey || e.metaKey))) {
    e.preventDefault();
    openSearch();
  }
});
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault(); main.focus();});
if (window.localFiles) {
  window.addEventListener('hashchange',()=>render(true));
} else {
  followBookmark();
  window.addEventListener('hashchange', followBookmark);
}
render(false);
