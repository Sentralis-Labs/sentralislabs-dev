/* Cinderfair • orthographic software renderer for the five original Foundry GLBs.
   No WebGL requirement, third-party scripts, continuous animation or tracking. */
(() => {
  'use strict';

  const placement = {
    canopy: [0, 0, 0],
    counter: [0, 0, 0.25],
    lantern: [-0.8, 0.94, 0.25],
    apples: [0, 0.94, 0.25],
    barrel: [1.82, 0, 0.6]
  };
  // Center and full dimensions, in meters, from catalog/assets.json.
  const boxes = [[0, 2.3, 0, 3.06, 0.44, 1.88]];
  for (const x of [-1.28, 1.28]) {
    for (const z of [-0.62, 0.62]) boxes.push([x, 1.1, z, 0.18, 2.2, 0.18]);
  }

  const srgb = v => Math.round(255 * Math.min(1, v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055));

  // These particular meshes each have one unindexed, flat-shaded primitive,
  // one identity node, and tightly packed VEC3 floats in an embedded buffer.
  function readMesh(file, name) {
    const header = new DataView(file);
    const jsonSize = header.getUint32(12, true);
    const bin = 28 + jsonSize;
    if (header.getUint32(0, true) !== 0x46546c67 || header.getUint32(4, true) !== 2 ||
        header.getUint32(bin - 4, true) !== 0x004e4942) throw Error('Unexpected GLB');
    const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 20, jsonSize)));
    const prim = doc.meshes[0].primitives[0];
    function values(key) {
      const a = doc.accessors[prim.attributes[key]];
      const v = doc.bufferViews[a.bufferView];
      if (a.type !== 'VEC3' || a.componentType !== 5126 || v.byteStride || v.buffer !== 0 ||
          prim.indices != null || a.count % 3 || a.count > 12000) throw Error('Unexpected mesh');
      return new Float32Array(file, bin + (v.byteOffset || 0) + (a.byteOffset || 0), a.count * 3);
    }
    const p = values('POSITION'), n = values('NORMAL'), c = values('COLOR_0');
    if (p.length !== n.length || p.length !== c.length) throw Error('Missing vertex data');
    const colors = new Uint8ClampedArray(p.length / 3);
    for (let i = 0; i < p.length; i += 3) {
      for (let k = 0; k < 3; k++) p[i + k] += placement[name][k];
    }
    for (let i = 0; i < p.length; i += 9) {
      // Warm directional sun and cool sky fill in linear light. The lantern
      // glass is emissive. Keep the painted palette unchanged on disk.
      const sun = Math.max(0, -0.47 * n[i] + 0.77 * n[i + 1] + 0.43 * n[i + 2]);
      const sky = 0.49 + 0.14 * n[i + 1];
      const flame = name === 'lantern' && c[i] > 0.9;
      colors[i / 3] = srgb(c[i] * (sky + sun * 0.91) + (flame ? 1 : 0));
      colors[i / 3 + 1] = srgb(c[i + 1] * (sky + sun * 0.79) + (flame ? 0.48 : 0));
      colors[i / 3 + 2] = srgb(c[i + 2] * (sky + 0.10 + sun * 0.55) + (flame ? 0.08 : 0));
    }
    return {p, colors, screen: new Float32Array(p.length)};
  }

  // Interpolate depth per pixel. Sorting by face centers would show the
  // wrong geometry where the roof, uprights and crossbeams intersect.
  function raster(mesh, image, depths) {
    const {screen: v, colors} = mesh;
    const {width, height, data} = image;
    for (let i = 0; i < v.length; i += 9) {
      const ax = v[i], ay = v[i + 1], az = v[i + 2];
      const bx = v[i + 3], by = v[i + 4], cx = v[i + 6], cy = v[i + 7];
      const dx = bx - ax, dy = by - ay, ex = cx - ax, ey = cy - ay;
      const area = dx * ey - dy * ex;
      if (area >= -0.001) continue;
      const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx)));
      const x1 = Math.min(width - 1, Math.floor(Math.max(ax, bx, cx)));
      const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy)));
      const y1 = Math.min(height - 1, Math.floor(Math.max(ay, by, cy)));
      const dz = (v[i + 5] - az) / area, ez = (v[i + 8] - az) / area;
      const rgb = i / 3;
      for (let y = y0; y <= y1; y++) {
        let b = (x0 - ax) * ey - (y - ay) * ex;
        let c = (y - ay) * dx - (x0 - ax) * dy;
        for (let x = x0, index = y * width + x0; x <= x1; x++, index++, b += ey, c -= dy) {
          if (b > 0 || c > 0 || b + c < area) continue;
          const z = az + b * dz + c * ez;
          if (depths[index] >= z) continue;
          depths[index] = z;
          const offset = index * 4;
          data[offset] = colors[rgb];
          data[offset + 1] = colors[rgb + 1];
          data[offset + 2] = colors[rgb + 2];
          data[offset + 3] = 255;
        }
      }
    }
  }

  function ground(ctx, point, scale) {
    const [ox, oy] = point(0, 0, 0);
    const [xx, xy] = point(1, 0, 0);
    const [zx, zy] = point(0, 0, 1);
    ctx.save();
    ctx.transform(xx - ox, xy - oy, zx - ox, zy - oy, ox, oy);
    const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 5.6);
    fade.addColorStop(0, 'rgba(138,205,221,.35)');
    fade.addColorStop(1, 'rgba(138,205,221,0)');
    ctx.lineWidth = 1.35 / scale;
    ctx.strokeStyle = fade;
    ctx.beginPath();
    for (let i = -5.5; i <= 5.5; i += 0.5) {
      ctx.moveTo(-6, i); ctx.lineTo(6, i);
      ctx.moveTo(i, -6); ctx.lineTo(i, 6);
    }
    ctx.stroke();
    function shadow(x, z, w, d) {
      ctx.save();
      ctx.translate(x, z);
      ctx.scale(w, d);
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      gradient.addColorStop(0, 'rgba(0,5,15,.78)');
      gradient.addColorStop(1, 'rgba(0,6,15,0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    shadow(0.22, -0.12, 2.4, 1.48);
    shadow(0, 0.25, 1.7, 0.8);
    shadow(1.9, 0.56, 0.63, 0.58);
    for (const [x, , z] of boxes.slice(1)) shadow(x, z, 0.23, 0.23);
    ctx.restore();
  }

  function collision(ctx, point) {
    ctx.save();
    ctx.lineJoin = 'round';
    for (const [x, y, z, w, h, d] of boxes) {
      const corners = Array.from({length: 8}, (_, i) =>
        point(x + (i & 1 ? w : -w) / 2, y + (i & 2 ? h : -h) / 2, z + (i & 4 ? d : -d) / 2));
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        for (const edge of [1, 2, 4]) {
          if (i & edge) continue;
          ctx.moveTo(...corners[i]); ctx.lineTo(...corners[i | edge]);
        }
      }
      ctx.strokeStyle = 'rgba(0,37,45,.7)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.strokeStyle = '#78f9e5';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  window.mountMarket = function mountMarket(root) {
    const canvas = root.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const status = root.querySelector('[data-view-status]');
    const toggle = root.querySelector('[data-boxes]');
    const layer = document.createElement('canvas');
    const buffer = layer.getContext('2d');
    const controller = new AbortController();
    const {signal} = controller;
    const initial = -0.43, pitch = 0.35, step = Math.PI / 8;
    let angle = initial, drag = null, meshes, image, depths, frame = 0;

    function draw() {
      frame = 0;
      if (!meshes || signal.aborted || !root.isConnected) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      const dpi = Math.min(window.devicePixelRatio || 1, 2);
      const scale = Math.min(w / 4.96, h / 4.28);
      const cs = Math.cos(angle), sn = Math.sin(angle);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      function point(x, y, z) {
        const u = (x - 0.22) * cs - (z - 0.14) * sn;
        const v = (x - 0.22) * sn + (z - 0.14) * cs;
        return [w / 2 + u * scale, h / 2 + (v * sp - (y - 1.45) * cp) * scale];
      }
      const width = Math.round(w * dpi), height = Math.round(h * dpi);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ground(ctx, point, scale);

      // Supersample the model only. Cap the backing store on wide screens.
      const samples = Math.min(2, 1500 / Math.max(w, h));
      const lw = Math.round(w * samples), lh = Math.round(h * samples);
      if (!image || image.width !== lw || image.height !== lh) {
        layer.width = lw;
        layer.height = lh;
        image = buffer.createImageData(lw, lh);
        depths = new Float32Array(lw * lh);
      }
      image.data.fill(0);
      depths.fill(-Infinity);
      for (const mesh of meshes) {
        const {p, screen} = mesh;
        for (let i = 0; i < p.length; i += 3) {
          const x = p[i] - 0.22, y = p[i + 1] - 1.45, z = p[i + 2] - 0.14;
          const v = x * sn + z * cs;
          screen[i] = lw / 2 + (x * cs - z * sn) * scale * samples;
          screen[i + 1] = lh / 2 + (v * sp - y * cp) * scale * samples;
          screen[i + 2] = v * cp + y * sp;
        }
        raster(mesh, image, depths);
      }
      buffer.putImageData(image, 0, 0);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(layer, 0, 0, w, h);
      if (toggle.checked) collision(ctx, point);
    }

    function refresh() {
      if (!frame && meshes && !signal.aborted && root.isConnected) frame = requestAnimationFrame(draw);
    }
    function rotate(next) { angle = next; refresh(); }
    function announce() {
      if (meshes) status.textContent = toggle.checked ? 'Showing 5 canopy collision boxes.' : '';
      refresh();
    }
    function on(element, type, fn) { element.addEventListener(type, fn, {signal}); }
    on(canvas, 'pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      drag = {id: e.pointerId, x: e.clientX, angle};
      canvas.setPointerCapture(e.pointerId);
    });
    on(canvas, 'pointermove', e => {
      if (drag && drag.id === e.pointerId) rotate(drag.angle - (e.clientX - drag.x) * 0.011);
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      on(canvas, event, e => { if (drag && e.pointerId === drag.id) drag = null; });
    }
    on(canvas, 'keydown', e => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const value = {ArrowLeft: angle + step, ArrowRight: angle - step, Home: initial}[e.key];
      if (typeof value === 'number') { e.preventDefault(); rotate(value); }
    });
    for (const button of root.querySelectorAll('[data-rotate]')) {
      on(button, 'click', () => rotate(angle - Number(button.dataset.rotate) * step));
    }
    on(root.querySelector('[data-reset]'), 'click', () => rotate(initial));
    on(toggle, 'change', announce);
    const observer = new ResizeObserver(refresh);
    observer.observe(canvas);
    on(window, 'resize', refresh);
    status.textContent = 'Loading the market…';
    Promise.all(Object.keys(placement).map(async name => {
      const link = root.querySelector('[download="' + name + '.glb"]');
      const res = await fetch(link.href, {signal});
      if (!res.ok) throw Error('Model unavailable');
      return readMesh(await res.arrayBuffer(), name);
    })).then(result => {
      if (signal.aborted || !root.isConnected) return;
      meshes = result;
      announce();
    }).catch(() => {
      if (signal.aborted || !root.isConnected) return;
      status.textContent = 'The 3D preview is unavailable. You can still use the model links below.';
    });

    return () => {
      controller.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      if (drag && canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id);
      meshes = image = depths = drag = null;
      layer.width = layer.height = 0;
    };
  };
})();
