import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild, inject } from '@angular/core';

type Firefly = {
  x: number;
  y: number;
  r: number;
  speedX: number;
  speedY: number;
  phase: number;
  blinkSpeed: number;
  pulseStart: number;
  nextNaturalAt: number; // randomized individual haki release timing
  isCollision: boolean;
  branchAngles: number[];
  isRed: boolean;
};

type WaveState = {
  startTime: number;
  nextAt: number;
};

@Component({
  selector: 'app-eyes',
  standalone: true,
  template: '<canvas #c aria-hidden="true"></canvas>',
  styles: `
    :host { display: contents !important; }
    canvas { position: absolute; pointer-events: none; z-index: 1; }
  `
})
export class EyesComponent implements AfterViewInit, OnDestroy {
  @ViewChild('c') ref!: ElementRef<HTMLCanvasElement>;
  private readonly zone = inject(NgZone);
  private frame = 0;
  private last = 0;
  private burst = false;
  private back?: HTMLCanvasElement;
  private footCanvas?: HTMLCanvasElement;
  private fireflies: Firefly[] = [];
  private navFireflies: Firefly[] = [];
  private footFireflies: Firefly[] = [];

  // Independent, randomized wave timers for page, navbar, and footer
  private pageWave: WaveState = { startTime: -9999, nextAt: 1800 };
  private navWave: WaveState = { startTime: -9999, nextAt: 2600 };
  private footWave: WaveState = { startTime: -9999, nextAt: 4100 };

  ngAfterViewInit(): void {
    if (typeof window === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = this.ref.nativeElement;
    this.burst = !!c.closest('.portal'); // contact page
    c.style.cssText = this.burst
      ? 'left:-35%;top:-35%;width:170%;height:170%'
      : 'left:0;top:0;width:100%;height:100%'; // stays inside navbar

    if (!this.burst) {
      document.body.style.isolation = 'isolate';
      this.back = document.createElement('canvas');
      this.back.setAttribute('aria-hidden', 'true');
      this.back.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
      document.body.appendChild(this.back);

      const footer = document.querySelector('footer');
      if (footer && !footer.querySelector(':scope > canvas.footer-haki')) {
        if (getComputedStyle(footer).position === 'static') {
          footer.style.position = 'relative';
        }
        footer.style.overflow = 'hidden';
        this.footCanvas = document.createElement('canvas');
        this.footCanvas.className = 'footer-haki';
        this.footCanvas.setAttribute('aria-hidden', 'true');
        this.footCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
        footer.appendChild(this.footCanvas);
      }
    }

    this.zone.runOutsideAngular(() => (this.frame = requestAnimationFrame(this.tick)));
  }

  ngOnDestroy(): void {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.back?.remove();
    this.footCanvas?.remove();
  }

  private tick = (time: number) => {
    this.frame = requestAnimationFrame(this.tick);

    // Check if the main red/black navbar haki is currently active (t <= 1500ms of its 4500ms cycle)
    const navRedActive = !this.burst && (time % 4500) <= 1500;

    if (this.back) {
      this.renderField(this.back, time, this.fireflies, this.pageWave, 26, false, false);
    }
    if (this.footCanvas) {
      // Footer pauses its haki releases while the navbar red haki is firing, and runs on its own random schedule
      this.renderField(this.footCanvas, time, this.footFireflies, this.footWave, 14, true, navRedActive);
    }

    const c = this.ref.nativeElement;
    const w = c.clientWidth, h = c.clientHeight;
    if (w === 0 || h === 0) return;
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
    }

    const g = c.getContext('2d')!;
    g.clearRect(0, 0, w, h);

    // Navbar fireflies & haki wave only release when main red haki is NOT active
    if (!this.burst) {
      this.renderField(c, time, this.navFireflies, this.navWave, 12, true, navRedActive);
    }

    if (time - this.last < 70) {
      if (!this.burst) this.drawNavbarBolts(g, w, h, this.last);
      return;
    }
    this.last = time;

    const t = time % (this.burst ? 2800 : 4500);
    const box = c.getBoundingClientRect();
    if (t > 1300 || box.bottom < 0 || box.top > innerHeight) return;

    const fade = 1 - t / 1300;
    if (this.burst) {
      this.glow(g, w / 2, h / 2, w * 0.45, 0.22 * fade);
      g.globalAlpha = 1 - t / 2200;
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + Math.random() * 0.6;
        const r = w * (0.28 + Math.random() * 0.2);
        this.bolt(g, w / 2, h / 2, w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 6 + Math.random() * 4);
      }
      g.globalAlpha = 1;
    } else {
      this.drawNavbarBolts(g, w, h, time);
    }
  };

  private drawNavbarBolts(g: CanvasRenderingContext2D, w: number, h: number, time: number): void {
    const t = time % 4500;
    if (t > 1300) return;

    const fade = 1 - t / 1300;
    for (const origin of [0.08, 0.5, 0.92]) {
      this.glow(g, w * origin, h * 0.35, 180, 0.16 * fade);
    }

    g.save();
    g.globalAlpha = 0.72 * (1 - t / 2200);
    for (const origin of [0.08, 0.5, 0.92]) {
      for (const side of [-1, 1]) {
        const x = w * origin;
        this.bolt(g, x, h * 0.35, x + side * w * (0.14 + Math.random() * 0.14), h * Math.random(), 4 + Math.random() * 3);
      }
    }
    g.restore();
  }

  private renderField(
    c: HTMLCanvasElement,
    time: number,
    pool: Firefly[],
    wave: WaveState,
    count: number,
    isBar: boolean,
    suppressHaki: boolean
  ): void {
    const w = c.clientWidth, h = c.clientHeight;
    if (w === 0 || h === 0) return;
    if (c !== this.ref.nativeElement && (c.width !== w || c.height !== h)) {
      c.width = w;
      c.height = h;
    }

    if (pool.length === 0) {
      for (let idx = 0; idx < count; idx++) {
        pool.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: isBar ? 1.45 + Math.random() * 1.15 : 1.5 + Math.random() * 1.3,
          speedX: (Math.random() - 0.5) * (isBar ? 0.38 : 0.32),
          speedY: isBar ? (Math.random() - 0.5) * 0.24 : -0.14 - Math.random() * 0.26,
          phase: Math.random() * Math.PI * 2,
          blinkSpeed: 0.0012 + Math.random() * 0.0008,
          pulseStart: -9999,
          nextNaturalAt: time + 1200 + Math.random() * 5500, // staggered random initial release
          isCollision: false,
          branchAngles: [0, 2.1, 4.2],
          isRed: idx % 3 === 0
        });
      }
    }

    const g = c.getContext('2d')!;
    if (c !== this.ref.nativeElement) g.clearRect(0, 0, w, h);

    const dark = document.body.classList.contains('dark-theme');
    const blueRgb = dark || isBar ? '74, 168, 255' : '21, 101, 216';
    const blueCoreRgb = dark || isBar ? '205, 238, 255' : '70, 145, 245';
    const redRgb = dark || isBar ? '255, 65, 85' : '215, 25, 45';
    const redCoreRgb = dark || isBar ? '255, 195, 202' : '245, 95, 115';
    const blackRgb = dark || isBar ? '10, 12, 20' : '18, 18, 24';

    const cx = w / 2;
    const cy = h / 2;

    // 1. Randomized soft wave + Black, Red & Blue haki releases
    const pulseDuration = 3400;
    if (time >= wave.nextAt) {
      if (suppressHaki) {
        // Delay slightly until after the navbar red haki finishes
        wave.nextAt = time + 400 + Math.random() * 600;
      } else {
        wave.startTime = time;
        wave.nextAt = time + pulseDuration + 2400 + Math.random() * 3400; // random 5.8s - 9.2s interval
      }
    }

    const t = time - wave.startTime;
    let mainWaveR = -1;

    if (t >= 0 && t < pulseDuration) {
      const progress = t / pulseDuration;
      const easeOut = 1 - Math.pow(1 - progress, 2.4);
      // Fade down immediately if navbar red haki takes over
      const suppressFade = suppressHaki ? 0.15 : 1.0;
      const mainFade = Math.sin(Math.PI * progress) * suppressFade;
      const maxR = isBar ? w * 0.55 : Math.hypot(w, h) * 0.55;
      mainWaveR = maxR * easeOut;

      const innerLightR = Math.max(0, mainWaveR - (isBar ? 30 : 50));
      const outerLightR = mainWaveR + (isBar ? 25 : 40);
      const waveLight = g.createRadialGradient(cx, cy, innerLightR, cx, cy, outerLightR);
      waveLight.addColorStop(0, `rgba(${blueRgb}, 0)`);
      waveLight.addColorStop(0.55, `rgba(${blueRgb}, ${mainFade * (isBar ? 0.08 : dark ? 0.055 : 0.04)})`);
      waveLight.addColorStop(1, `rgba(${blueRgb}, 0)`);
      g.fillStyle = waveLight;
      g.fillRect(0, 0, w, h);

      for (let wIdx = 0; wIdx < 2; wIdx++) {
        const lag = wIdx * 0.16;
        const wProg = Math.max(0, Math.min(1, (progress - lag) / (1 - lag)));
        if (wProg <= 0) continue;

        const wEase = 1 - Math.pow(1 - wProg, 2.4);
        const wFade = Math.sin(Math.PI * wProg) * suppressFade;
        const r = maxR * wEase;

        this.drawSoftWave(
          g,
          cx,
          cy,
          r,
          time * 0.001 + wIdx * 2.2,
          isBar ? 3.5 : 6 - wIdx * 1.5,
          `rgba(${blueRgb}, ${wFade * (isBar ? 0.11 - wIdx * 0.03 : dark ? 0.075 - wIdx * 0.025 : 0.055 - wIdx * 0.018)})`,
          isBar ? 7.5 : 11 - wIdx * 2.5
        );
      }

      const seed = Math.floor(wave.startTime);
      const spotCount = isBar ? 5 : 7;
      for (let i = 0; i < spotCount; i++) {
        const angle = (i * (Math.PI * 2) / spotCount) + seed * 0.01 + Math.sin(progress * 2.5 + i) * 0.18;
        const rSpot = mainWaveR * (0.94 + Math.sin(i * 3 + seed) * 0.05);
        const sx = cx + Math.cos(angle) * rSpot;
        const sy = cy + Math.sin(angle) * rSpot;

        if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;

        const isRed = (i + seed) % 2 === 0;
        const auraRgb = isRed ? redRgb : blueRgb;
        const branchLen = (isBar ? 13 : 18) + (i % 3) * (isBar ? 3.5 : 5);
        const waveAlpha = mainFade * (isBar ? 0.44 : dark ? 0.34 : 0.28);

        for (let b = -1; b <= 1; b += 2) {
          const bAngle = angle + b * 0.72 + Math.sin(progress * 4 + i) * 0.15;
          const ex = sx + Math.cos(bAngle) * branchLen;
          const ey = sy + Math.sin(bAngle) * branchLen;

          this.drawHakiArc(g, sx, sy, ex, ey, waveAlpha, auraRgb, blackRgb, isBar ? 0.9 : 1.0);

          const mx = (sx + ex) / 2;
          const my = (sy + ey) / 2;
          const tx = mx + Math.cos(bAngle - b * 0.52) * (branchLen * 0.55);
          const ty = my + Math.sin(bAngle - b * 0.52) * (branchLen * 0.55);
          this.drawHakiArc(g, mx, my, tx, ty, waveAlpha * 0.8, auraRgb, blackRgb, isBar ? 0.65 : 0.72);
        }
      }
    }

    // 2. Move fireflies & detect collisions
    const pad = isBar ? 8 : 15;
    for (let i = 0; i < pool.length; i++) {
      const f = pool[i];
      f.x += f.speedX + Math.sin(time * 0.0009 + f.phase) * 0.15;
      f.y += f.speedY + (isBar ? Math.cos(time * 0.0011 + f.phase) * 0.12 : 0);

      if (f.y < -pad) { f.y = h + pad; f.x = Math.random() * w; }
      if (isBar && f.y > h + pad) { f.y = -pad; f.x = Math.random() * w; }
      if (f.x < -pad) f.x = w + pad;
      if (f.x > w + pad) f.x = -pad;
    }

    const collideDist = isBar ? 20 : 26;
    for (let i = 0; i < pool.length; i++) {
      for (let j = i + 1; j < pool.length; j++) {
        const a = pool[i];
        const b = pool[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 0 && dist < collideDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (collideDist - dist) * 0.5;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          const tempVx = a.speedX;
          a.speedX = b.speedX;
          b.speedX = tempVx;

          if (!suppressHaki) {
            if (time - a.pulseStart > 1600 || !a.isCollision) {
              this.triggerFireflyHaki(a, time, true);
            }
            if (time - b.pulseStart > 1600 || !b.isCollision) {
              this.triggerFireflyHaki(b, time, true);
            }
          }
        }
      }
    }

    // 3. Render glow-in / glow-out fireflies & their randomized haki branches
    for (const f of pool) {
      const rawWave = 0.5 + 0.5 * Math.sin(time * f.blinkSpeed + f.phase);
      const naturalGlow = Math.pow(rawWave, dark || isBar ? 2.2 : 2.1);

      const distFromCenter = Math.hypot(f.x - cx, f.y - cy);
      const hitByWave = !suppressHaki && mainWaveR > 0 && Math.abs(distFromCenter - mainWaveR) < (isBar ? 24 : 35);
      const randomReady = !suppressHaki && time >= f.nextNaturalAt && naturalGlow > 0.7;

      if ((hitByWave || randomReady) && time - f.pulseStart > 2200) {
        this.triggerFireflyHaki(f, time, false);
        f.nextNaturalAt = time + 3200 + Math.random() * 6800; // randomized next release
      }

      const fElapsed = time - f.pulseStart;
      const fPulseDur = f.isCollision ? 1500 : 1250;
      let sparkBoost = 0;

      // Only draw firefly haki sparks when not suppressed by navbar red haki
      if (!suppressHaki && fElapsed >= 0 && fElapsed < fPulseDur) {
        const fp = fElapsed / fPulseDur;
        const fEase = 1 - Math.pow(1 - fp, 2.5);
        const sparkFade = Math.sin(Math.PI * fp);

        const strengthMult = f.isCollision ? 1.38 : 1.0;
        sparkBoost = sparkFade * (isBar ? 0.48 : 0.35) * strengthMult;

        const baseLen = isBar ? 13 + 11 * fEase : 18 + 16 * fEase;
        const sparkLen = baseLen * (f.isCollision ? 1.32 : 1.0);
        const alphaMult = (isBar ? 0.62 : dark ? 0.44 : 0.34) * (f.isCollision ? 1.3 : 1.0);
        const lineW = (isBar ? 0.85 : 0.85) * (f.isCollision ? 1.2 : 1.0);

        for (let bIdx = 0; bIdx < f.branchAngles.length; bIdx++) {
          const branchIsRed = f.isRed ? bIdx !== 1 : bIdx === 1;
          const bRgb = branchIsRed ? redRgb : blueRgb;
          const bCore = branchIsRed ? redCoreRgb : blueCoreRgb;

          const a = f.branchAngles[bIdx] + fp * 0.28;
          const mx = f.x + Math.cos(a) * (sparkLen * 0.55);
          const my = f.y + Math.sin(a) * (sparkLen * 0.55);
          const ex = f.x + Math.cos(a + 0.16) * sparkLen;
          const ey = f.y + Math.sin(a + 0.16) * sparkLen;

          this.drawHakiArc(g, f.x, f.y, ex, ey, Math.min(0.92, sparkFade * alphaMult), bRgb, bCore, lineW);

          const forkAngle = a - 0.52;
          const fx = mx + Math.cos(forkAngle) * (sparkLen * 0.52);
          const fy = my + Math.sin(forkAngle) * (sparkLen * 0.52);
          this.drawHakiArc(g, mx, my, fx, fy, Math.min(0.82, sparkFade * alphaMult * 0.78), bRgb, bCore, lineW * 0.76);
        }
      } else if (fElapsed >= fPulseDur) {
        f.isCollision = false;
      }

      // Slightly brighter glow in navbar & footer
      const baseStrength = isBar ? 0.92 : dark ? 0.72 : 0.62;
      const intensity = Math.min(1, naturalGlow * baseStrength + sparkBoost);
      if (intensity <= 0.01) continue;

      const fRgb = f.isRed ? redRgb : blueRgb;
      const fCore = f.isRed ? redCoreRgb : blueCoreRgb;
      const glowRadius = f.r * (isBar ? 4.2 + intensity * 5.2 : dark ? 3.5 + intensity * 4.5 : 3.8 + intensity * 4.2);

      const grad = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, glowRadius);
      grad.addColorStop(0, `rgba(${fRgb}, ${intensity * (isBar ? 0.76 : dark ? 0.55 : 0.52)})`);
      grad.addColorStop(0.5, `rgba(${fRgb}, ${intensity * (isBar ? 0.34 : dark ? 0.2 : 0.22)})`);
      grad.addColorStop(1, `rgba(${fRgb}, 0)`);

      g.fillStyle = grad;
      g.beginPath();
      g.arc(f.x, f.y, glowRadius, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = `rgba(${dark || isBar ? fCore : fRgb}, ${Math.min(1, intensity * (isBar ? 0.96 : dark ? 0.85 : 0.78))})`;
      g.beginPath();
      g.arc(f.x, f.y, f.r * (isBar ? 0.52 + intensity * 0.36 : dark ? 0.45 + intensity * 0.3 : 0.5 + intensity * 0.32), 0, Math.PI * 2);
      g.fill();
    }
  }

  private triggerFireflyHaki(f: Firefly, time: number, isCollision: boolean): void {
    f.pulseStart = time;
    f.isCollision = isCollision;
    const base = Math.random() * Math.PI * 2;
    if (isCollision) {
      f.branchAngles = [
        base,
        base + Math.PI * 0.5 + (Math.random() - 0.5) * 0.35,
        base + Math.PI + (Math.random() - 0.5) * 0.35,
        base + Math.PI * 1.5 + (Math.random() - 0.5) * 0.35
      ];
    } else {
      f.branchAngles = [
        base,
        base + (Math.PI * 2) / 3 + (Math.random() - 0.5) * 0.5,
        base + (Math.PI * 4) / 3 + (Math.random() - 0.5) * 0.5
      ];
    }
  }

  private drawSoftWave(
    g: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    phase: number,
    amp: number,
    color: string,
    lineWidth: number
  ): void {
    g.save();
    g.strokeStyle = color;
    g.lineWidth = lineWidth;
    g.lineCap = 'round';
    g.beginPath();

    const segments = 72;
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const wave =
        Math.sin(a * 6 + phase) * amp * 0.6 +
        Math.cos(a * 3 - phase * 1.3) * amp * 0.4;
      const r = Math.max(0, radius + wave);
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }

    g.closePath();
    g.stroke();
    g.restore();
  }

  private drawHakiArc(
    g: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    alpha: number,
    rgb: string,
    coreRgb: string,
    width: number
  ): void {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    if (dist < 3) return;
    const pts = this.points(x1, y1, x2, y2, dist * 0.28);

    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';

    g.strokeStyle = `rgba(${rgb}, ${alpha * 0.48})`;
    g.lineWidth = width * 2.8;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();

    g.strokeStyle = `rgba(${coreRgb}, ${alpha})`;
    g.lineWidth = width;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();

    g.restore();
  }

  private glow(g: CanvasRenderingContext2D, x: number, y: number, radius: number, strength: number): void {
    const light = g.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, `rgba(255, 0, 35, ${strength})`);
    light.addColorStop(1, 'rgba(255, 0, 35, 0)');
    g.globalAlpha = 1;
    g.shadowBlur = 0;
    g.fillStyle = light;
    g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  private points(x1: number, y1: number, x2: number, y2: number, jag: number): number[][] {
    if (jag < 4) return [[x1, y1], [x2, y2]];
    const mx = (x1 + x2) / 2 + (Math.random() - 0.5) * jag;
    const my = (y1 + y2) / 2 + (Math.random() - 0.5) * jag;
    return [...this.points(x1, y1, mx, my, jag / 2), ...this.points(mx, my, x2, y2, jag / 2).slice(1)];
  }

  private bolt(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, size: number): void {
    const pts = this.points(x1, y1, x2, y2, Math.hypot(x2 - x1, y2 - y1) * 0.35);
    const draw = (extra: number, scale: number, color: string, glow: number) => {
      g.strokeStyle = color;
      g.shadowColor = '#ff001e';
      g.shadowBlur = glow;
      g.lineCap = 'round';
      for (let i = 1; i < pts.length; i++) {
        g.beginPath();
        g.moveTo(pts[i - 1][0], pts[i - 1][1]);
        g.lineTo(pts[i][0], pts[i][1]);
        g.lineWidth = (size * (1 - i / pts.length) + 0.4) * scale + extra;
        g.stroke();
      }
    };

    draw(4, 1, '#d9001b', 18);
    draw(0, 1, '#050001', 0);
    draw(0, 0.12, '#ffb3bb', 4);

    if (size > 2) {
      for (let i = 0; i < 2; i++) {
        const [x, y] = pts[1 + Math.floor(Math.random() * (pts.length - 1))];
        this.bolt(g, x, y, x + (Math.random() - 0.5) * 140, y + (Math.random() - 0.5) * 100, size * 0.4);
      }
    }
  }
}
