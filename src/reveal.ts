// if (typeof window !== 'undefined' && 'IntersectionObserver' in window) {
//   const io = new IntersectionObserver(list => list.forEach(e => {
//     if (e.intersectionRatio >= 0.1) e.target.classList.add('on');
//     else if (!e.isIntersecting) e.target.classList.remove('on');
//   }), { threshold: [0, 0.1] });

//   const seen = new WeakSet<Element>();
//   const scan = () => document.querySelectorAll('.rv').forEach(el => {
//     if (!seen.has(el)) { seen.add(el); io.observe(el); }
//   });

//   new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
//   scan();
// }















if (typeof window !== 'undefined' && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (e.intersectionRatio >= 0.1) e.target.classList.add('on');
    else if (!e.isIntersecting) e.target.classList.remove('on');
  }), { threshold: [0, 0.1] });

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAD = 18; // matches inset: -18px

  // Renders sleek Conqueror's Haki energy ribbons coiling/wrapping around the box border
  const drawHakiWrap = (c: HTMLCanvasElement, time: number) => {
    const w = c.clientWidth;
    const h = c.clientHeight;
    if (w === 0 || h === 0) return;
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }

    const g = c.getContext('2d')!;
    g.clearRect(0, 0, w, h);

    const bw = w - PAD * 2;
    const bh = h - PAD * 2;
    const perim = bw * 2 + bh * 2;
    if (perim <= 0) return;

    // Maps perimeter distance d to [x, y, outwardNormalX, outwardNormalY]
    const pointAt = (d: number): [number, number, number, number] => {
      const p = ((d % perim) + perim) % perim;
      if (p < bw) return [PAD + p, PAD, 0, -1]; // top edge
      if (p < bw + bh) return [PAD + bw, PAD + (p - bw), 1, 0]; // right edge
      if (p < bw * 2 + bh) return [PAD + bw - (p - bw - bh), PAD + bh, 0, 1]; // bottom edge
      return [PAD, PAD + bh - (p - bw * 2 - bh), -1, 0]; // left edge
    };

    // Slightly slower crackle & flow speed
    const tick = Math.floor(time / 95);
    const phase = time * 0.0018;

    // Draw 3 intertwining haki strands wrapping continuously around the entire box perimeter
    for (let strand = 0; strand < 3; strand++) {
      const freq = 14 + strand * 4;
      const amp = strand === 0 ? 4.2 : 3.2;
      const dir = strand === 1 ? -1 : 1;
      const steps = Math.max(90, Math.floor(perim / 8));
      const pts: [number, number][] = [];

      for (let i = 0; i <= steps; i++) {
        const frac = i / steps;
        const d = frac * perim;
        const [bx, by, nx, ny] = pointAt(d);

        // Smooth coiling wave + subtle sharp haki kinks so it wraps over & under the border edge
        const angle = frac * Math.PI * 2 * freq + phase * dir + strand * 2.1;
        const hash = Math.sin(i * 19.31 + tick * 47.13 + strand * 11.7) * 43758.5453;
        const kink = (hash - Math.floor(hash) - 0.5) * 2.4;
        const offset = Math.sin(angle) * amp + kink;

        pts.push([bx + nx * offset, by + ny * offset]);
      }

      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';

      // 1. Outer crimson haki aura
      g.shadowColor = 'rgba(245, 55, 85, 0.85)';
      g.shadowBlur = 10;
      g.strokeStyle = strand === 0 ? 'rgba(235, 52, 80, 0.65)' : 'rgba(215, 45, 72, 0.45)';
      g.lineWidth = strand === 0 ? 3.2 : 2.2;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.stroke();

      // 2. Dark black Conqueror's Haki core filament
      g.shadowBlur = 0;
      g.strokeStyle = strand === 0 ? 'rgba(18, 3, 7, 0.82)' : 'rgba(24, 5, 10, 0.65)';
      g.lineWidth = strand === 0 ? 1.35 : 0.95;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.stroke();

      // 3. Sharp bright rose-red inner highlight on the primary strand
      if (strand === 0) {
        g.strokeStyle = 'rgba(255, 165, 180, 0.72)';
        g.lineWidth = 0.5;
        g.beginPath();
        pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.closePath();
        g.stroke();
      }

      g.restore();
    }

    // Add 8 sleek, tapered haki arcs flicking off the wrapping coils around the box
    const arcCount = 8;
    for (let aIdx = 0; aIdx < arcCount; aIdx++) {
      const seed = aIdx * 31.7 + tick * 13.3;
      const rand = (n: number) => {
        const v = Math.sin(seed + n * 17.1) * 43758.5453;
        return v - Math.floor(v);
      };

      const d = ((aIdx / arcCount) * perim + time * 0.022) % perim;
      const [sx, sy, nx, ny] = pointAt(d);
      const tangentX = -ny;
      const tangentY = nx;
      const sweep = (rand(1) > 0.5 ? 1 : -1) * (10 + rand(2) * 10);
      const reach = 7 + rand(3) * 7;

      const mx = sx + tangentX * (sweep * 0.5) + nx * (reach * 0.65);
      const my = sy + tangentY * (sweep * 0.5) + ny * (reach * 0.65);
      const ex = sx + tangentX * sweep + nx * reach;
      const ey = sy + tangentY * sweep + ny * reach;

      g.save();
      g.lineCap = 'round';
      g.shadowColor = 'rgba(245, 55, 85, 0.8)';
      g.shadowBlur = 8;
      g.strokeStyle = 'rgba(235, 52, 80, 0.62)';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(mx, my);
      g.lineTo(ex, ey);
      g.stroke();

      g.shadowBlur = 0;
      g.strokeStyle = 'rgba(18, 3, 7, 0.8)';
      g.lineWidth = 0.9;
      g.stroke();
      g.restore();
    }
  };

  // Track active hovered box with instant pointerover/pointerout response (zero delay)
  let activeBox: HTMLElement | null = null;
  let activeCanvas: HTMLCanvasElement | null = null;
  let raf = 0;

  const loop = (time: number) => {
    if (!activeBox || !activeCanvas || !activeBox.matches(':hover')) {
      if (activeCanvas) {
        const g = activeCanvas.getContext('2d');
        if (g) g.clearRect(0, 0, activeCanvas.width, activeCanvas.height);
      }
      activeBox = null;
      activeCanvas = null;
      raf = 0;
      return;
    }
    drawHakiWrap(activeCanvas, time);
    raf = requestAnimationFrame(loop);
  };

  const ensureCanvas = (box: HTMLElement): HTMLCanvasElement => {
    let c = box.querySelector(':scope > canvas.box-haki-wrap') as HTMLCanvasElement | null;
    if (!c) {
      c = document.createElement('canvas');
      c.className = 'box-haki-wrap';
      c.setAttribute('aria-hidden', 'true');
      box.appendChild(c);
    }
    return c;
  };

  if (!reduced) {
    document.addEventListener('pointerover', e => {
      const box = (e.target as Element | null)?.closest('.storm .box') as HTMLElement | null;
      if (!box || box === activeBox) return;

      if (activeCanvas) {
        const prevG = activeCanvas.getContext('2d');
        if (prevG) prevG.clearRect(0, 0, activeCanvas.width, activeCanvas.height);
      }

      activeBox = box;
      activeCanvas = ensureCanvas(box);
      drawHakiWrap(activeCanvas, performance.now());
      if (!raf) raf = requestAnimationFrame(loop);
    });

    document.addEventListener('pointerout', e => {
      if (!activeBox) return;
      const nextBox = (e.relatedTarget as Element | null)?.closest('.storm .box') as HTMLElement | null;
      if (nextBox === activeBox) return;

      if (activeCanvas) {
        const g = activeCanvas.getContext('2d');
        if (g) g.clearRect(0, 0, activeCanvas.width, activeCanvas.height);
      }
      activeBox = null;
      activeCanvas = null;
    });
  }

  const seen = new WeakSet<Element>();
  const scan = () => {
    document.querySelectorAll('.rv').forEach(el => {
      if (!seen.has(el)) { seen.add(el); io.observe(el); }
    });
    if (!reduced) {
      document.querySelectorAll<HTMLElement>('.storm .box').forEach(box => ensureCanvas(box));
    }
  };

  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
}
