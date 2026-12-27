'use strict';

// All markup is authored here. Searches and address-bar input are never inserted as HTML.
const foundry = 'https://github.com/Sentralis-Labs/Lumenburrow-Foundry';
const revision = '0e3b724c9b347aeb29df0f5a23b863501f9861f0';
const source = foundry + '/blob/' + revision;
const marketParts = [
  ['canopy', 'Canopy', '0, 0, 0'],
  ['counter', 'Counter', '0, 0, 0.25'],
  ['apples', 'Apple tray', '0, 0.94, 0.25'],
  ['lantern', 'Lantern', '−0.8, 0.94, 0.25'],
  ['barrel', 'Barrel', '1.82, 0, 0.6']
];
const markers = ['inn', 'water', 'market', 'stable'];

function snippet(command) {
  return `<div class="code"><button type="button" data-copy>Copy</button><pre><code>${command}</code></pre></div>`;
}

const guides = [
  {
    slug: 'market-stall', product: 'Foundry', topic: 'Godot 3D', cover: 'cinderfair',
    title: 'Build a market stall in Godot',
    summary: 'Assemble five Cinderfair models and leave room to walk under the canopy.',
    body: `
      <div class="market">
        <figure class="model-frame">
          <canvas tabindex="0" aria-label="Cinderfair market stall. Drag sideways or use the left and right arrow keys to rotate."></canvas>
          <div class="model-controls">
            <button type="button" data-rotate="-1" aria-label="Rotate left" title="Rotate left">↶</button>
            <button type="button" data-rotate="1" aria-label="Rotate right" title="Rotate right">↷</button>
            <button type="button" data-reset>Reset view</button>
            <label><input type="checkbox" data-boxes> Canopy collisions</label>
          </div>
          <figcaption>Drag, use the arrow keys or choose a rotation button. The checkbox shows collision areas in this view only. <span data-view-status role="status"></span></figcaption>
        </figure>
        <h2>1. Import the five pieces</h2>
        <p>Download each GLB below and place all five in a folder inside your Godot 4.8 project. Once they appear in the FileSystem dock, create a 3D scene with a <code>Node3D</code> root named <code>Market</code>. Drag each model into the scene as a child of that root.</p>
        <table>
          <caption>Cinderfair · CC0 1.0 · 2,588 triangles</caption>
          <thead><tr><th>Download</th><th>Position in metres (X, Y, Z)</th></tr></thead>
          <tbody>${marketParts.map(([id, label, xyz]) =>
            `<tr><td><a href="models/${id}.glb" download="${id}.glb">${label} <small>GLB</small></a></td><td><code>${xyz}</code></td></tr>`
          ).join('')}</tbody>
        </table>
        <h2>2. Set the local positions</h2>
        <p>Keep the root at the origin and each model at its original scale. In the Inspector, enter the position from each row under Transform. The counter is 0.94 m high. The apple tray and lantern both rest at that height, with the lantern 0.8 m to the left of the tray.</p>
        <h2>3. Check the opening</h2>
        <p>Turn on <strong>Canopy collisions</strong> above. Four narrow boxes surround the posts and one spans the roof. A single solid box around the shelter would block the entire opening.</p>
        <p>In Godot, add a <code>StaticBody3D</code> under Market at the origin. Add five <code>CollisionShape3D</code> children with <code>BoxShape3D</code> resources. Use the <a href="#/engineering/canopy-collisions">box positions and sizes</a> for the canopy. The rest of the props are visual only in this exercise.</p>
        <p>Hide the counter while testing with a player controller. Walk through the centre and then directly into a post. You should pass through the centre and stop at the post.</p>
        <aside>The five files are static models. The village in the guide illustration is original cover art. Browse the <a href="${source}/docs/CINDERFAIR.md">full Cinderfair collection</a> for more props and <a href="${source}/LICENSING.md">reuse terms</a>.</aside>
      </div>`
  },
  {
    slug: 'pc-setup', product: 'Lumenburrow', topic: 'Windows', cover: 'workshop',
    title: 'Get your PC ready for Lumenburrow',
    summary: 'Check your Windows version, graphics memory and storage for local AI.',
    body: `
      <p>Lumenburrow runs AI models on your PC. While the Windows release is in development, you can compare your hardware with the published targets.</p>
      <h2>Find the two memory readings</h2>
      <p>Open <strong>Settings › System › About</strong> and look for the Windows edition, system type and installed RAM. Then press <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Esc</kbd> to open Task Manager. Under <strong>Performance › GPU</strong>, look for the name of your graphics card and its total dedicated GPU memory. On a laptop with two GPUs, check both.</p>
      <div id="checklist">
        <fieldset>
          <legend>PC checklist</legend>
          <label><input type="checkbox"> Windows 10 or 11, 64-bit</label>
          <label><input type="checkbox"> NVIDIA graphics with at least 8 GB of dedicated VRAM</label>
          <label><input type="checkbox"> 32 GB of system RAM for larger models</label>
          <label><input type="checkbox"> Enough space for your chosen model (some need tens of GB)</label>
        </fieldset>
        <div><output aria-live="polite">0 of 4 checked</output><button type="button" data-clear>Clear checklist</button></div>
      </div>
      <p>The checklist is manual and stays on this page. It never scans your computer. The memory figures are recommendations. A smaller model may fit even if you have less RAM.</p>
      <h2>Decide which tools you plan to use</h2>
      <p>3D, sound and animation currently need NVIDIA graphics. AMD and Intel graphics are untested. macOS and Linux are unsupported. Check the <a href="https://lumenburrow.com/#pc">current PC requirements</a> before buying hardware.</p>
      <h2>Before a long session</h2>
      <p>Keep the vents clear and graphics drivers up to date. Save a backup of any project you plan to edit. See <a href="https://lumenburrow.com/#safety">PC safety and backups</a> for details.</p>`
  },
  {
    slug: 'pixel-art', product: 'Foundry', topic: 'Godot 2D', cover: 'pixels',
    title: 'Keep pixel art sharp in Godot',
    summary: 'Compare two texture filters using a 32 × 32 Wayfinding icon.',
    body: `
      <p>Choose an icon and compare the same PNG at four times its original size. The left image blends neighbouring pixels. The right image keeps the edges of each pixel visible.</p>
      <figure class="pixels-demo">
        <div class="choices" role="group" aria-label="Choose an icon">
          ${markers.map(id => `<button type="button" data-icon="${id}" aria-pressed="${id === 'market'}">${id[0].toUpperCase()+id.slice(1)}</button>`).join('')}
        </div>
        <div class="pair"><div><img src="assets/market.png" alt="Market icon with smoothing">Linear</div>
        <div><img src="assets/market.png" alt="Market icon with sharp edges">Nearest</div></div>
        <a href="assets/market.png" download="market.png">Download market.png</a>
      </figure>
      <h2>1. Import the original PNG</h2>
      <p>Save the icon in your Godot project. Select the file in the FileSystem dock and check that the compression mode in the Import dock is <strong>Lossless</strong>. Choose Reimport if you changed it.</p>
      <h2>2. Choose nearest filtering</h2>
      <p>Assign the PNG to a <code>Sprite2D</code> node. Under <strong>CanvasItem › Texture › Filter</strong>, choose <strong>Nearest</strong>. Set both scale values to 4 and compare the sprite with the right-hand example.</p>
      <h2>3. Check the scale</h2>
      <p>At 4×, a 32-pixel side occupies 128 pixels. If edges look uneven, try whole-number positions and check the camera zoom. A fractional display scale can make some pixels wider than others.</p>
      <p>Using the atlas instead? The market icon starts at (64, 0) and covers 32 × 32 pixels. The <a href="${source}/catalog/wayfinding.json">Wayfinding catalog</a> lists the other regions. See <a href="https://docs.godotengine.org/en/stable/classes/class_canvasitem.html#enum-canvasitem-texturefilter">Godot’s texture filters</a> and the <a href="${source}/LICENSING.md">CC0 terms</a>.</p>`
  },
  {
    slug: 'asset-pack', product: 'Foundry', topic: 'Command line', cover: 'terminal',
    title: 'Pack a selection of Foundry assets',
    summary: 'Search the catalog and bundle models, sprites and their dependencies.',
    body: `
      <h2>1. Find an asset</h2>
      <p>Start in the root of a local <a href="${foundry}">Foundry checkout</a> with Python 3 installed. This example limits the search to three medieval food assets.</p>
      ${snippet('python3 foundry.py search medieval --category food --limit 3')}
      <p>Read the asset IDs in the results. For a different search, change the keyword or remove the category filter.</p>
      <h2>2. Bundle a selection</h2>
      <p>Pass one or more IDs to <code>pack</code>. This example combines a direction post, an inn icon and a crate. Pick a new output directory each time.</p>
      ${snippet('python3 foundry.py pack wayside.direction-post wayfinding.inn cinderfair.crate --out build/selection')}
      <h2>3. Inspect the output</h2>
      <p>The packer resolves dependencies and checks file hashes. Open <code>build/selection</code> and compare <code>manifest.json</code> for asset records with <code>pack.json</code> for the files in the bundle. Check <code>LICENSING.md</code> before sharing.</p>
      <p>See the <a href="${source}/docs/ARCHITECTURE.md">Foundry format and packaging notes</a> for more detail.</p>`
  }
];

const notes = [
  {
    slug: 'canopy-collisions', topic: 'Physics', product: 'Foundry',
    title: 'Why a market canopy needs five collision boxes',
    summary: 'How the Cinderfair shelter keeps its entrance clear while the posts stay solid.',
    body: `
      <p>From the outside, a canopy looks like a box. From the player’s point of view, most of that box is walkable space. Building a collider from the overall bounds would turn an open stall into an invisible wall.</p>
      <h2>Represent the solid parts</h2>
      <p>The <a href="${source}/catalog/assets.json">Cinderfair catalog</a> describes four upright supports and one overhead box. These are the coordinates for <code>cinderfair.canopy</code> version 0.1.0. Each position is local to the ground pivot. All sizes are full dimensions.</p>
      <table><caption>Metres · X, Y, Z</caption>
      <thead><tr><th>Part</th><th>Centre</th><th>Size</th></tr></thead>
      <tbody>${[-1.28,1.28].flatMap(x=>[-0.62,0.62].map(z=>`<tr><td>Post</td><td>${x}, 1.1, ${z}</td><td>0.18, 2.2, 0.18</td></tr>`)).join('')}
      <tr><td>Roof</td><td>0, 2.3, 0</td><td>3.06, 0.44, 1.88</td></tr></tbody></table>
      <h2>Check a player-sized gap</h2>
      <p>The bottom of the roof box sits at 2.30 − 0.22 = <strong>2.08 m</strong>. A 1.80 m character standing on level ground has 28 cm of headroom. A raised floor, a taller player capsule or a step can change that result.</p>
      <p>Try <strong>Canopy collisions</strong> in the <a href="#/guides/market-stall">interactive stall guide</a>. The overlay draws catalog shapes. Test the player’s actual collision body in the engine before relying on the clearance.</p>`
  },
  {
    slug: 'catalog-audit', topic: 'Testing', product: 'Foundry',
    title: 'What the 5,958-asset audit actually tested',
    summary: 'A look at Godot import checks, sprite comparisons and the limits of gameplay coverage.',
    body: `
      <p>The <a href="${foundry}/actions/runs/50391811797">catalog audit</a> covered 733 collections at <a href="${foundry}/commit/7e5f1af0a0d8f377d263417d598c74ddbbdf8815">revision 7e5f1af0</a>. The count is a snapshot of the files tested on that run.</p>
      <h2>3,330 models</h2>
      <p>In Godot 4.8 stable the GLBs passed import, instantiation, material, transform, bounds and shape checks. Gameplay checks covered selected assemblies, including the Modular Timber Buildings doorway and Griffin Courier Roost stairs.</p>
      <h2>2,628 images</h2>
      <p>The PNGs matched their atlas regions. Recipe checks covered 256 frames in 64 strips, comparing frame order and playback settings against the source art.</p>
      <h2>What to check in your project</h2>
      <p>Verify the asset version and hash against the catalog, then try the asset in your own scene. A successful import can still leave you with a doorway your character cannot pass through or an animation that plays at the wrong speed for your project.</p>
      <p>Read the <a href="${source}/docs/RESULTS.md">test results</a> and the <a href="${source}/quality/README.md">quality checks</a>.</p>`
  },
  {
    slug: 'studio-import', topic: 'Compatibility', product: 'Foundry',
    title: 'What one Roblox Studio import tells us',
    summary: 'Tracing a canopy test back to the exact version that was opened in Studio.',
    body: `
      <p>On December 16, 2026, a manual test inserted one older Cinderfair canopy into a blank Roblox Studio place with cloud upload disabled. Its striped fabric, posts and coloured trim appeared in the preview and viewport.</p>
      <h2>Where the evidence ends</h2>
      <p>The session used Studio 0.751.0.7511587 with Meter, Anchored and Set Pivot to Scene Origin. Numeric scale, pivot offsets and physics were never measured. The canopy’s support beams have since changed. That earlier observation only applies to the original file.</p>
      <h2>How to assess a later version</h2>
      <p>Match the file hash to the <a href="${source}/docs/RESULTS.md">recorded result</a>. If it differs, record the Studio build and import settings, compare the dimensions and pivot with the catalog, and test passage under the roof. Keep each observation tied to the file you opened.</p>
      <p>The catalog’s <code>targets</code> field names intended platforms. Check <code>tested</code> for builds tied to a particular file. See the <a href="${source}/docs/STUDIO_SAMPLE.md">Studio sample</a>.</p>`
  }
];

const articles = [...guides.map(a => ({...a, section:'guides'})), ...notes.map(a => ({...a, section:'engineering'}))];

// Share the same page templates with the offline preview and static site builder.
const sections = {guides: 'Guides', engineering: 'Engineering'};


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


if (typeof module !== 'undefined' && module.exports) {
  module.exports = {articles, sections, home, listing, article, articleURL};
}
