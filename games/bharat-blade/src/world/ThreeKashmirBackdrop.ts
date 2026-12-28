import * as THREE from 'three';
import type { LevelTheme } from '../types/game';

/**
 * Real-time Three.js 3D Himalayan mountain ridges, Kala-Graha Eclipse orb,
 * and 3D depth-sorted snow/ash/ember particles rendered behind the Phaser canvas.
 */
export class ThreeKashmirBackdrop {
  private static instance: ThreeKashmirBackdrop | null = null;

  private readonly mount: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;

  private readonly ridgeNear: THREE.Mesh;
  private readonly ridgeMid: THREE.Mesh;
  private readonly ridgeFar: THREE.Mesh;
  private readonly eclipseRing: THREE.Mesh;
  private readonly eclipseCore: THREE.Mesh;
  private readonly particles: THREE.Points;
  private readonly particlePositions: Float32Array;
  private readonly ambientLight: THREE.AmbientLight;
  private readonly rimLight: THREE.DirectionalLight;

  private windX = -1.2;
  private fallSpeed = 2.4;
  private elapsed = 0;

  private constructor(mount: HTMLElement) {
    this.mount = mount;
    const w = mount.clientWidth || window.innerWidth || 1280;
    const h = mount.clientHeight || window.innerHeight || 720;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.replaceChildren(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0b1020, 0.032);

    this.camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 120);
    this.camera.position.set(0, 2.2, 16);
    this.camera.lookAt(0, 1.4, 0);

    this.ambientLight = new THREE.AmbientLight(0x8fa8d6, 0.75);
    this.rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.25);
    this.rimLight.position.set(6, 10, 8);
    this.scene.add(this.ambientLight, this.rimLight);

    // 3D Displaced Himalayan Mountain Ridges
    this.ridgeFar = this.createMountainRidge(76, 14, 48, 4.8, 0x162038, -22, 0.2);
    this.ridgeMid = this.createMountainRidge(66, 11, 44, 3.6, 0x1d2b48, -13, -0.8);
    this.ridgeNear = this.createMountainRidge(58, 9, 40, 2.6, 0x11192c, -6, -1.8);
    this.scene.add(this.ridgeFar, this.ridgeMid, this.ridgeNear);

    // 3D Kala-Graha Black Eclipse Sun & Corona Ring
    this.eclipseCore = new THREE.Mesh(
      new THREE.CircleGeometry(2.2, 32),
      new THREE.MeshBasicMaterial({ color: 0x05060c })
    );
    this.eclipseCore.position.set(4.5, 6.2, -28);

    this.eclipseRing = new THREE.Mesh(
      new THREE.RingGeometry(2.22, 2.55, 48),
      new THREE.MeshBasicMaterial({
        color: 0xe89f3c,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.72,
      })
    );
    this.eclipseRing.position.set(4.5, 6.2, -28.1);
    this.scene.add(this.eclipseCore, this.eclipseRing);

    // 3D Depth-Sorted Snow / Ash / Ember Particle Cloud
    const count = 260;
    this.particlePositions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      this.particlePositions[i * 3] = (Math.random() - 0.5) * 34;
      this.particlePositions[i * 3 + 1] = Math.random() * 14 - 2;
      this.particlePositions[i * 3 + 2] = Math.random() * 16 - 8;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(this.particlePositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xe0f2fe,
      size: 0.14,
      transparent: true,
      opacity: 0.78,
    });
    this.particles = new THREE.Points(pGeo, pMat);
    this.scene.add(this.particles);

    window.addEventListener('resize', this.handleResize);
  }

  public static getOrCreate(): ThreeKashmirBackdrop | null {
    if (ThreeKashmirBackdrop.instance) return ThreeKashmirBackdrop.instance;
    const mount = document.getElementById('three-bg-root');
    if (!mount) return null;
    ThreeKashmirBackdrop.instance = new ThreeKashmirBackdrop(mount);
    return ThreeKashmirBackdrop.instance;
  }

  private createMountainRidge(
    width: number,
    height: number,
    segX: number,
    amp: number,
    color: number,
    z: number,
    y: number
  ): THREE.Mesh {
    const geo = new THREE.PlaneGeometry(width, height, segX, 8);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const py = pos.getY(i);
      if (py > 0) {
        const ridge =
          Math.abs(Math.sin(x * 0.24 + z)) * amp +
          Math.abs(Math.cos(x * 0.55 - z)) * (amp * 0.45);
        pos.setY(i, py + ridge * (py / (height * 0.5)));
        pos.setZ(i, Math.sin(x * 0.3) * 1.1);
      }
    }
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.88,
      metalness: 0.08,
      flatShading: true,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0, y, z);
    return mesh;
  }

  private handleResize = (): void => {
    const w = this.mount.clientWidth || window.innerWidth || 1280;
    const h = this.mount.clientHeight || window.innerHeight || 720;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  public setTheme(theme?: LevelTheme): void {
    const fogColor = theme?.threeFogColor ?? theme?.scrimTop ?? 0x0b1020;
    const mtnColor = theme?.threeMountainColor ?? 0x1d2b48;
    const accentColor = theme?.threeAccentColor ?? 0xe89f3c;
    const snowColor = theme?.snowTint ?? 0xe0f2fe;

    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.setHex(fogColor);
    }

    (this.ridgeFar.material as THREE.MeshStandardMaterial).color.setHex(mtnColor).multiplyScalar(0.75);
    (this.ridgeMid.material as THREE.MeshStandardMaterial).color.setHex(mtnColor);
    (this.ridgeNear.material as THREE.MeshStandardMaterial).color.setHex(mtnColor).multiplyScalar(0.55);

    (this.eclipseRing.material as THREE.MeshBasicMaterial).color.setHex(accentColor);
    this.rimLight.color.setHex(accentColor);

    const pMat = this.particles.material as THREE.PointsMaterial;
    pMat.color.setHex(snowColor);

    const mode = theme?.threeParticleMode ?? 'snow';
    this.windX = (theme?.snowWindX ?? -16) * 0.08;
    this.fallSpeed = mode === 'embers' || mode === 'ash' ? -1.4 : 2.3;
    pMat.size = mode === 'shards' ? 0.18 : 0.13;
  }

  public update(cameraX: number, cameraY: number, dtSec: number): void {
    const dt = Math.min(0.05, dtSec);
    this.elapsed += dt;

    // Parallax shift the 3D mountain ridges with Phaser camera
    const normX = (cameraX - 1200) * 0.0022;
    this.ridgeFar.position.x = -normX * 0.4;
    this.ridgeMid.position.x = -normX * 0.9;
    this.ridgeNear.position.x = -normX * 1.5;

    this.camera.position.y = 2.2 - (cameraY - 200) * 0.0015;
    this.eclipseRing.rotation.z = this.elapsed * 0.15;

    const pos = this.particles.geometry.attributes.position as THREE.BufferAttribute;
    const count = pos.count;
    for (let i = 0; i < count; i++) {
      let x = this.particlePositions[i * 3] + (this.windX + Math.sin(this.elapsed + i) * 0.35) * dt;
      let y = this.particlePositions[i * 3 + 1] - this.fallSpeed * dt;

      if (x < -17) x = 17;
      if (x > 17) x = -17;
      if (y < -2) y = 12;
      if (y > 12) y = -2;

      this.particlePositions[i * 3] = x;
      this.particlePositions[i * 3 + 1] = y;
    }
    pos.needsUpdate = true;

    this.renderer.render(this.scene, this.camera);
  }
}
