'use strict';

const main = document.querySelector('main');
const dialog = document.querySelector('dialog');
const input = document.querySelector('#search');
const results = document.querySelector('#results');
const navLinks = document.querySelectorAll('nav a');
const sections = {guides: 'Guides', engineering: 'Engineering'};
let releaseViewer;

function icon(name) {
  const paths = {
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    code: 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
    cube: 'M12 2 3 7v10l9 5 9-5V7l-9-5ZM3 7l9 5 9-5M12 12v10',
    pc: 'M3 4h18v13H3zM8 21h8M12 17v4',
    pixels: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    terminal: 'm4 5 7 7-7 7m9-1h7',
    file: 'M5 2h9l5 5v15H5ZM13 2v6h6M9 12h6M9 16h5'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"></path></svg>`;
}

function cover(id) {
  if (id === 'pixels') {
    return `<div class="art sprite-art" aria-hidden="true">${['water','market','stable'].map(id=>`<img alt="" src="assets/${id}.png">`).join('')}</div>`;
  }
  if (id === 'terminal') {
    return `<div class="art cli-art" aria-hidden="true"><span>${icon('terminal')} foundry.py <b>pack</b></span></div>`;
  }
  return `<div class="art"><img src="assets/${id}.webp" alt=""></div>`;
}

const articleURL = a => `#/${a.section}/${a.slug}`;
function guideCard(a, heading = 'h3') {
  const glyph = {cinderfair:'cube', workshop:'pc', pixels:'pixels', terminal:'terminal'}[a.cover];
  return `<a class="card ${a.cover}" href="${articleURL(a)}" data-product="${a.product}">
    ${cover(a.cover)}
    <div class="card-text"><div class="meta"><span>${icon(glyph)}${a.product}</span>${a.topic}</div>
    <${heading} class="entry-title">${a.title}</${heading}><p>${a.summary}</p></div>
  </a>`;
}

function noteRow(a, heading = 'h3') {
  return `<a class="note" href="${articleURL(a)}">
    <span class="note-topic">${icon('file')}${a.topic}</span>
    <div><${heading} class="entry-title">${a.title}</${heading}><p>${a.summary}</p></div>
  </a>`;
}

function home() {
  return `<section class="hero">
    <div class="wrap"><div class="intro">
      <h1>Developer Hub<span class="cursor" aria-hidden="true"></span></h1>
      <p>Hands-on guides for Lumenburrow and Foundry, plus engineering notes from Sentralis Labs.</p>
      <div class="actions">
        <a class="btn primary" href="#/guides">${icon('book')}Browse guides</a>
        <a class="btn" href="#/engineering">${icon('code')}Engineering</a>
      </div>
    </div></div>
  </section>
  <div class="wrap">
    <section class="section">
      <div class="section-heading"><h2>Featured guides</h2><a href="#/guides">View all guides</a></div>
      <div class="cards">${articles.slice(0,3).map(a=>guideCard(a)).join('')}</div>
    </section>
    <section class="section engineering">
      <div class="section-heading"><h2>Engineering notes</h2><a href="#/engineering">View all notes</a></div>
      ${articles.filter(a=>a.section==='engineering').slice(0,2).map(a=>noteRow(a)).join('')}
    </section>
  </div>`;
}

function listing(section) {
  const isGuide = section === 'guides';
  const list = articles.filter(a=>a.section===section);
  const intro = isGuide ? 'Start with a Windows PC check or take a Foundry asset into Godot.' :
    'Design decisions, test results and open questions from the tools we build.';
  return `<div class="wrap library">
    <div class="page-title"><h1>${sections[section]}<span class="cursor" aria-hidden="true"></span></h1><p>${intro}</p></div>
    ${isGuide ? `<div class="choices filters" role="group" aria-label="Filter guides by product">
      ${['All guides','Lumenburrow','Foundry'].map((name,i)=>`<button type="button" data-filter="${i ? name : ''}" aria-pressed="${!i}">${name}</button>`).join('')}
      <span class="sr" id="guide-count" role="status"></span>
      </div><div class="cards">${list.map(a=>guideCard(a, 'h2')).join('')}</div>` :
    `<div class="notes">${list.map(a=>noteRow(a, 'h2')).join('')}</div>
      <aside>Explore the assets, test scripts and individual records in the <a href="${foundry}">public Foundry repository</a>.</aside>`}
  </div>`;
}

function article(a) {
  return `<article class="reader">
    <div class="trail"><a href="#/${a.section}">${sections[a.section]}</a><span>/</span>${a.product}<span>/</span>${a.topic}</div>
    <h1>${a.title}</h1>
    <p class="lead">${a.summary}</p>
    ${a.body.trim()}
    <div class="end-link"><a href="#/${a.section}">All ${a.section === 'guides' ? 'guides' : 'engineering notes'}</a></div>
  </article>`;
}

function render(moveFocus) {
  releaseViewer?.();
  releaseViewer = null;
  if (dialog.open) dialog.close();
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
  if (window.localFiles) {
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
    const url = window.localFiles?.[path] || path;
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
  results.innerHTML = matches.map(a=>`<a href="${articleURL(a)}"><span>${sections[a.section]} · ${a.topic}</span>${a.title}</a>`).join('');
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
  if ((e.key==='/' && !e.metaKey && !e.ctrlKey) || (e.key.toLowerCase()==='k' && (e.ctrlKey || e.metaKey))) {
    e.preventDefault();
    openSearch();
  }
});
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault(); main.focus();});
window.addEventListener('hashchange',()=>render(true));
render(false);
