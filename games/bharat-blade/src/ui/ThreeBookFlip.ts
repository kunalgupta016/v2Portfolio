import * as THREE from 'three';

export interface ThreeBookOptions {
  mount: HTMLElement;
  onPageChange?: (pageIndex: number, totalPages: number) => void;
}

const PAGE_W = 2.35;
const PAGE_H = 3.05;
const SPINE_GAP = 0.04;
const TOTAL_SPREADS = 5;

interface SpreadConfig {
  imageUrl: string;
  sceneLabel: string;
  title: string;
  caption: string;
  pageNum: string;
  moteColor: string;
  moteCount: number;
}

const SPREAD_CONFIGS: SpreadConfig[] = [
  {
    imageUrl: './assets/story/ch1.jpg',
    sceneLabel: 'Phase I • Chapter I',
    title: 'The Crimson Snow',
    caption: 'The sun died over the valley. Veer grips his Khanda as the first Eclipse Pillar freezes the rivers solid.',
    pageNum: 'Kashmir • I of V',
    moteColor: 'rgba(220, 38, 38, 0.72)',
    moteCount: 16,
  },
  {
    imageUrl: './assets/story/ch2.jpg',
    sceneLabel: 'Phase I • Chapter II',
    title: 'Hollow Shikaras',
    caption: 'Dead boatmen patrol the shattered Dal. Veer’s spinning Agni-Chakram melts a burning path through the howling mist.',
    pageNum: 'Kashmir • II of V',
    moteColor: 'rgba(186, 230, 253, 0.75)',
    moteCount: 20,
  },
  {
    imageUrl: './assets/story/ch3.jpg',
    sceneLabel: 'Phase I • Chapter III',
    title: 'The Yaksha’s Throne',
    caption: 'Mahabali Shishira, once guardian of the peaks, now serves the Eclipse. His roar splits the mountain pass.',
    pageNum: 'Kashmir • III of V',
    moteColor: 'rgba(103, 232, 249, 0.75)',
    moteCount: 22,
  },
  {
    imageUrl: './assets/story/ch4.jpg',
    sceneLabel: 'Phase I • Chapter IV',
    title: 'Fire Meets Permafrost',
    caption: 'Steel sings against eternal ice. Veer carves through the Yaksha’s frozen armor to shatter the black core within.',
    pageNum: 'Kashmir • IV of V',
    moteColor: 'rgba(251, 191, 36, 0.8)',
    moteCount: 18,
  },
  {
    imageUrl: './assets/story/ch5.jpg',
    sceneLabel: 'Phase I • Chapter V',
    title: 'The Melting Path',
    caption: 'The glacial seal breaks. Black meltwater surges down the Jhelum, pulling Veer south toward the flooded plains of Punjab.',
    pageNum: 'Kashmir • V of V',
    moteColor: 'rgba(253, 230, 138, 0.82)',
    moteCount: 18,
  },
];

function drawParchmentBase(ctx: CanvasRenderingContext2D, w: number, h: number, isLeft: boolean): void {
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  if (isLeft) {
    grad.addColorStop(0, '#d8c59d');
    grad.addColorStop(0.84, '#E5D5B1');
    grad.addColorStop(1, '#baa377');
  } else {
    grad.addColorStop(0, '#baa377');
    grad.addColorStop(0.16, '#E5D5B1');
    grad.addColorStop(1, '#d8c59d');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(138, 104, 37, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.strokeStyle = 'rgba(91, 69, 49, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(24, 24, w - 48, h - 48);
}

function drawRightCaptionPage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sceneLabel: string,
  title: string,
  caption: string,
  pageNum: string
): void {
  drawParchmentBase(ctx, w, h, false);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a581c';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(sceneLabel.toUpperCase(), w / 2, 118);

  ctx.fillStyle = '#2a1f16';
  ctx.font = '800 32px "Cinzel", Georgia, serif';
  ctx.fillText(title, w / 2, 174);

  ctx.strokeStyle = '#9c7432';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.25, 204);
  ctx.lineTo(w * 0.75, 204);
  ctx.stroke();

  ctx.fillStyle = '#8a6825';
  ctx.beginPath();
  ctx.arc(w / 2, 204, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3a2b1d';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  const words = caption.split(' ');
  let line = '';
  let y = 278;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w - 96) {
      ctx.fillText(line, w / 2, y);
      line = word;
      y += 34;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, w / 2, y);

  ctx.fillStyle = '#6c543b';
  ctx.font = '600 15px "Cinzel", serif';
  ctx.fillText(pageNum, w / 2, h - 44);
}

export class ThreeBookFlip {
  private readonly mount: HTMLElement;
  private readonly onPageChange?: (pageIndex: number, totalPages: number) => void;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly bookGroup: THREE.Group;

  private readonly leftCanvas: HTMLCanvasElement;
  private readonly leftCtx: CanvasRenderingContext2D;
  private readonly leftTex: THREE.CanvasTexture;

  private readonly rightCtx: CanvasRenderingContext2D;
  private readonly rightTex: THREE.CanvasTexture;

  private readonly flipFrontCtx: CanvasRenderingContext2D;
  private readonly flipFrontTex: THREE.CanvasTexture;

  private readonly flipBackCtx: CanvasRenderingContext2D;
  private readonly flipBackTex: THREE.CanvasTexture;

  private readonly flipGeo: THREE.PlaneGeometry;
  private readonly flipBasePos: Float32Array;
  private readonly flipPivot: THREE.Group;
  private readonly flipMesh: THREE.Mesh;

  private readonly loadedImages: (HTMLImageElement | null)[] = [];
  private fallbackImage: HTMLImageElement | null = null;

  private currentSpread = 0;
  private targetSpread = 0;
  private isFlipping = false;
  private flipDirection: 1 | -1 = 1;
  private flipProgress = 0;

  private rafId: number | null = null;
  private lastTime = performance.now();
  private elapsed = 0;
  private disposed = false;

  private readonly resizeObserver: ResizeObserver;

  constructor(options: ThreeBookOptions) {
    this.mount = options.mount;
    this.onPageChange = options.onPageChange;

    this.preloadStoryImages();

    const width = Math.max(320, this.mount.clientWidth || 760);
    const height = Math.max(240, this.mount.clientHeight || 420);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.mount.replaceChildren(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 30);
    this.camera.position.set(0, -1.65, 5.85);
    this.camera.lookAt(0, 0.05, 0);

    const ambient = new THREE.AmbientLight(0xffe9c2, 0.95);
    const keyLight = new THREE.DirectionalLight(0xffeed0, 1.35);
    keyLight.position.set(2.5, -2.5, 6);
    const rimLight = new THREE.DirectionalLight(0x7aa6e8, 0.45);
    rimLight.position.set(-4, 3, 3);
    this.scene.add(ambient, keyLight, rimLight);

    this.bookGroup = new THREE.Group();
    this.bookGroup.rotation.x = 0.08;
    this.scene.add(this.bookGroup);

    const coverGeo = new THREE.BoxGeometry(PAGE_W * 2 + 0.36, PAGE_H + 0.24, 0.12);
    const coverMat = new THREE.MeshStandardMaterial({
      color: 0x26170e,
      roughness: 0.72,
      metalness: 0.15,
    });
    const coverMesh = new THREE.Mesh(coverGeo, coverMat);
    coverMesh.position.z = -0.09;
    this.bookGroup.add(coverMesh);

    const spineGeo = new THREE.BoxGeometry(0.16, PAGE_H + 0.26, 0.18);
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xb88b32,
      roughness: 0.38,
      metalness: 0.75,
    });
    const spineMesh = new THREE.Mesh(spineGeo, brassMat);
    spineMesh.position.z = -0.06;
    this.bookGroup.add(spineMesh);

    const createCanvasTex = (): {
      canvas: HTMLCanvasElement;
      ctx: CanvasRenderingContext2D;
      tex: THREE.CanvasTexture;
    } => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 660;
      const ctx = canvas.getContext('2d')!;
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      return { canvas, ctx, tex };
    };

    const l = createCanvasTex();
    this.leftCanvas = l.canvas;
    this.leftCtx = l.ctx;
    this.leftTex = l.tex;

    const r = createCanvasTex();
    this.rightCtx = r.ctx;
    this.rightTex = r.tex;

    const ff = createCanvasTex();
    this.flipFrontCtx = ff.ctx;
    this.flipFrontTex = ff.tex;

    const fb = createCanvasTex();
    this.flipBackCtx = fb.ctx;
    this.flipBackTex = fb.tex;

    const staticGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H);
    const leftMesh = new THREE.Mesh(
      staticGeo,
      new THREE.MeshStandardMaterial({ map: this.leftTex, roughness: 0.85 })
    );
    leftMesh.position.set(-PAGE_W / 2 - SPINE_GAP / 2, 0, 0.01);

    const rightMesh = new THREE.Mesh(
      staticGeo,
      new THREE.MeshStandardMaterial({ map: this.rightTex, roughness: 0.85 })
    );
    rightMesh.position.set(PAGE_W / 2 + SPINE_GAP / 2, 0, 0.01);

    this.bookGroup.add(leftMesh, rightMesh);

    this.flipPivot = new THREE.Group();
    this.flipPivot.position.set(0, 0, 0.025);
    this.bookGroup.add(this.flipPivot);

    this.flipGeo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, 24, 10);
    this.flipGeo.translate(PAGE_W / 2 + SPINE_GAP / 2, 0, 0);
    this.flipBasePos = new Float32Array(this.flipGeo.attributes.position.array);

    const frontMat = new THREE.MeshStandardMaterial({
      map: this.flipFrontTex,
      roughness: 0.82,
      side: THREE.FrontSide,
    });
    const backMat = new THREE.MeshStandardMaterial({
      map: this.flipBackTex,
      roughness: 0.82,
      side: THREE.BackSide,
    });

    this.flipMesh = new THREE.Mesh(this.flipGeo, frontMat);
    const flipBackMesh = new THREE.Mesh(this.flipGeo, backMat);
    this.flipPivot.add(this.flipMesh, flipBackMesh);
    this.flipPivot.visible = false;

    this.renderer.domElement.addEventListener('click', this.handleCanvasClick);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.mount);

    this.onPageChange?.(this.currentSpread, TOTAL_SPREADS);
    this.animate();
  }

  private preloadStoryImages(): void {
    const fb = new Image();
    fb.src = './assets/kashmir-bg.jpg';
    fb.onload = () => {
      this.fallbackImage = fb;
    };

    for (let i = 0; i < SPREAD_CONFIGS.length; i++) {
      this.loadedImages.push(null);
      const img = new Image();
      img.src = SPREAD_CONFIGS[i].imageUrl;
      img.onload = () => {
        this.loadedImages[i] = img;
      };
    }
  }

  private drawLeftArtworkPage(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    spreadIndex: number,
    t: number
  ): void {
    drawParchmentBase(ctx, w, h, true);
    const cfg = SPREAD_CONFIGS[spreadIndex];
    const fx = 42;
    const fy = 52;
    const fw = w - 84;
    const fh = h - 104;

    ctx.save();
    ctx.beginPath();
    ctx.rect(fx, fy, fw, fh);
    ctx.clip();

    const img = this.loadedImages[spreadIndex] ?? this.fallbackImage;
    if (img && img.complete && img.naturalWidth > 0) {
      // Cover-fit painted illustration inside the brass portrait frame
      const scale = Math.max(fw / img.naturalWidth, fh / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = fx + (fw - dw) / 2;
      const dy = fy + (fh - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);
    } else {
      ctx.fillStyle = '#141a2b';
      ctx.fillRect(fx, fy, fw, fh);
    }

    // Subtle atmospheric vignette + live drifting snow/embers over the painting
    const vig = ctx.createRadialGradient(
      fx + fw / 2,
      fy + fh / 2,
      fw * 0.25,
      fx + fw / 2,
      fy + fh / 2,
      fh * 0.72
    );
    vig.addColorStop(0, 'rgba(12, 10, 18, 0)');
    vig.addColorStop(1, 'rgba(12, 10, 18, 0.45)');
    ctx.fillStyle = vig;
    ctx.fillRect(fx, fy, fw, fh);

    ctx.fillStyle = cfg.moteColor;
    for (let i = 0; i < cfg.moteCount; i++) {
      const sx = fx + (((i * 61 + t * (28 + (i % 4) * 9)) % fw) + fw) % fw;
      const sy = fy + (((i * 47 + t * (34 + (i % 3) * 12)) % fh) + fh) % fh;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.6 + (i % 3) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Ornate hammered-brass picture frame
    ctx.strokeStyle = '#8a6825';
    ctx.lineWidth = 4;
    ctx.strokeRect(fx, fy, fw, fh);
    ctx.strokeStyle = '#e8c472';
    ctx.lineWidth = 1;
    ctx.strokeRect(fx + 4, fy + 4, fw - 8, fh - 8);
  }

  private drawRightSpreadPage(ctx: CanvasRenderingContext2D, w: number, h: number, spreadIndex: number): void {
    const cfg = SPREAD_CONFIGS[spreadIndex];
    drawRightCaptionPage(ctx, w, h, cfg.sceneLabel, cfg.title, cfg.caption, cfg.pageNum);
  }

  private handleCanvasClick = (e: MouseEvent): void => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
    if (relX >= 0.5) {
      this.nextPage();
    } else {
      this.prevPage();
    }
  };

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(320, this.mount.clientWidth || 760);
    const height = Math.max(240, this.mount.clientHeight || 420);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  public getCurrentPage(): number {
    return this.currentSpread;
  }

  public getPageCount(): number {
    return TOTAL_SPREADS;
  }

  public nextPage(): void {
    if (this.isFlipping || this.currentSpread >= TOTAL_SPREADS - 1) return;
    this.isFlipping = true;
    this.flipDirection = 1;
    this.targetSpread = this.currentSpread + 1;
    this.flipProgress = 0;
    this.flipPivot.visible = true;
  }

  public prevPage(): void {
    if (this.isFlipping || this.currentSpread <= 0) return;
    this.isFlipping = true;
    this.flipDirection = -1;
    this.targetSpread = this.currentSpread - 1;
    this.flipProgress = 0;
    this.flipPivot.visible = true;
  }

  private updateFlipGeometry(progress: number): void {
    const pos = this.flipGeo.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const curl = Math.sin(progress * Math.PI) * 0.42;

    for (let i = 0; i < pos.count; i++) {
      const ix = i * 3;
      const bx = this.flipBasePos[ix];
      const by = this.flipBasePos[ix + 1];
      const u = Math.max(0, Math.min(1, (bx - SPINE_GAP / 2) / PAGE_W));

      const bendZ = Math.sin(u * Math.PI) * curl + u * u * 0.08 * Math.sin(progress * Math.PI);
      const bendX = bx - Math.sin(u * Math.PI * 0.5) * curl * 0.14;

      arr[ix] = bendX;
      arr[ix + 1] = by;
      arr[ix + 2] = this.flipBasePos[ix + 2] + bendZ;
    }
    pos.needsUpdate = true;
    this.flipGeo.computeVertexNormals();

    const angle =
      this.flipDirection === 1
        ? -progress * Math.PI
        : -(1 - progress) * Math.PI;
    this.flipPivot.rotation.y = angle;
  }

  private paintCanvases(t: number): void {
    const lw = this.leftCanvas.width;
    const lh = this.leftCanvas.height;

    if (!this.isFlipping) {
      this.drawLeftArtworkPage(this.leftCtx, lw, lh, this.currentSpread, t);
      this.drawRightSpreadPage(this.rightCtx, lw, lh, this.currentSpread);
      this.leftTex.needsUpdate = true;
      this.rightTex.needsUpdate = true;
      return;
    }

    if (this.flipDirection === 1) {
      this.drawLeftArtworkPage(this.leftCtx, lw, lh, this.currentSpread, t);
      this.drawRightSpreadPage(this.rightCtx, lw, lh, this.targetSpread);
      this.drawRightSpreadPage(this.flipFrontCtx, lw, lh, this.currentSpread);

      this.flipBackCtx.save();
      this.flipBackCtx.translate(lw, 0);
      this.flipBackCtx.scale(-1, 1);
      this.drawLeftArtworkPage(this.flipBackCtx, lw, lh, this.targetSpread, t);
      this.flipBackCtx.restore();
    } else {
      this.drawLeftArtworkPage(this.leftCtx, lw, lh, this.targetSpread, t);
      this.drawRightSpreadPage(this.rightCtx, lw, lh, this.currentSpread);
      this.drawRightSpreadPage(this.flipFrontCtx, lw, lh, this.targetSpread);

      this.flipBackCtx.save();
      this.flipBackCtx.translate(lw, 0);
      this.flipBackCtx.scale(-1, 1);
      this.drawLeftArtworkPage(this.flipBackCtx, lw, lh, this.currentSpread, t);
      this.flipBackCtx.restore();
    }

    this.leftTex.needsUpdate = true;
    this.rightTex.needsUpdate = true;
    this.flipFrontTex.needsUpdate = true;
    this.flipBackTex.needsUpdate = true;
  }

  private animate = (): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.elapsed += dt;

    this.bookGroup.position.y = Math.sin(this.elapsed * 1.4) * 0.035;

    if (this.isFlipping) {
      this.flipProgress = Math.min(1, this.flipProgress + dt * 1.45);
      const eased =
        this.flipProgress < 0.5
          ? 4 * this.flipProgress * this.flipProgress * this.flipProgress
          : 1 - Math.pow(-2 * this.flipProgress + 2, 3) / 2;

      this.updateFlipGeometry(eased);

      if (this.flipProgress >= 1) {
        this.isFlipping = false;
        this.currentSpread = this.targetSpread;
        this.flipPivot.visible = false;
        this.onPageChange?.(this.currentSpread, TOTAL_SPREADS);
      }
    }

    this.paintCanvases(this.elapsed);
    this.renderer.render(this.scene, this.camera);
  };

  public destroy(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.resizeObserver.disconnect();
    this.renderer.domElement.removeEventListener('click', this.handleCanvasClick);

    this.leftTex.dispose();
    this.rightTex.dispose();
    this.flipFrontTex.dispose();
    this.flipBackTex.dispose();
    this.flipGeo.dispose();

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });

    this.renderer.dispose();
    this.mount.replaceChildren();
  }
}
