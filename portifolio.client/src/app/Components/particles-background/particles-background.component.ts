import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';
import * as THREE from 'three';

interface TetraAnimation {
  mesh: THREE.Mesh;
  initialPosition: THREE.Vector3;
  rotationSpeed: THREE.Vector3;
  floatSpeed: number;
  floatAmplitude: number;
  phase: number;
}

/**
 * Fundo animado com tetraedros conectados (mesmo visual do hero da home).
 * Ocupa a tela inteira, fica atrás do conteúdo e se limpa ao sair da página.
 */
@Component({
  selector: 'app-particles-background',
  standalone: true,
  template: '<div #canvasContainer class="bg"></div>',
  styles: [`
    :host { position: fixed; inset: 0; z-index: 0; pointer-events: none; }
    .bg {
      width: 100%;
      height: 100%;
      background: radial-gradient(circle, #1b042c79 0%, #16042348 90%, #00000042 100%);
    }
  `]
})
export class ParticlesBackgroundComponent implements AfterViewInit, OnDestroy {

  @ViewChild('canvasContainer', { static: true })
  private canvasContainer!: ElementRef<HTMLDivElement>;

  private scene!: THREE.Scene;
  private cam!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;

  private tetraAnimations: TetraAnimation[] = [];
  private connectionLines!: THREE.LineSegments;
  private readonly connectionRadius = 2;

  private readonly frameInterval = 1000 / 25;
  private lastFrameTime = 0;
  private frameId = 0;

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void {
    // Fora da zona do Angular para a animação não disparar detecção de mudanças a cada frame
    this.zone.runOutsideAngular(() => {
      this.initThree();
      window.addEventListener('resize', this.onResize);
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.onResize);
    this.scene?.traverse(obj => {
      const o = obj as THREE.Mesh;
      o.geometry?.dispose();
      (o.material as THREE.Material | undefined)?.dispose?.();
    });
    this.renderer?.dispose();
  }

  private initThree(): void {
    const container = this.canvasContainer.nativeElement;

    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(80, container.clientWidth / container.clientHeight, 0.1, 0);
    this.cam.position.setZ(5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(this.renderer.domElement);

    this.scene.add(this.createTetrahedrons());
    this.connectionLines = new THREE.LineSegments(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: 0x16773c, transparent: true, opacity: 0.25 })
    );
    this.updateConnections();
    this.scene.add(this.connectionLines);

    this.frameId = requestAnimationFrame(this.animate);
  }

  private createTetrahedrons(): THREE.Group {
    const group = new THREE.Group();
    const geometry = new THREE.TetrahedronGeometry(0.3, 1);
    const material = new THREE.MeshBasicMaterial({ color: 0x025623 });

    for (let i = 0; i < 1000; i++) {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(
        (Math.random() - 0.5) * 21,
        (Math.random() - 0.5) * 21,
        (Math.random() - 0.5) * 21
      );
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      mesh.scale.setScalar(0.15);

      this.tetraAnimations.push({
        mesh,
        initialPosition: mesh.position.clone(),
        rotationSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.02
        ),
        floatSpeed: 0.5 + Math.random() * 0.5,
        floatAmplitude: 0.1 + Math.random() * 0.3,
        phase: Math.random() * Math.PI * 0.5
      });

      group.add(mesh);
    }
    return group;
  }

  private updateTetrahedrons(time: number): void {
    for (const { mesh, initialPosition, rotationSpeed, floatSpeed, floatAmplitude, phase } of this.tetraAnimations) {
      mesh.rotation.x += rotationSpeed.x;
      mesh.rotation.y += rotationSpeed.y;
      mesh.rotation.z += rotationSpeed.z;
      mesh.position.y = initialPosition.y + Math.sin(time * floatSpeed + phase) * floatAmplitude;
      mesh.position.x = initialPosition.x + Math.cos(time * floatSpeed * 0.7 + phase) * floatAmplitude * 0.4;
    }
  }

  private updateConnections(): void {
    const positions: number[] = [];
    const r2 = this.connectionRadius * this.connectionRadius;

    for (let i = 0; i < this.tetraAnimations.length; i++) {
      const a = this.tetraAnimations[i].mesh.position;
      for (let j = i + 1; j < this.tetraAnimations.length; j++) {
        const b = this.tetraAnimations[j].mesh.position;
        if (a.distanceToSquared(b) <= r2) {
          positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
        }
      }
    }

    this.connectionLines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  }

  private animate = (currentTime: number): void => {
    this.frameId = requestAnimationFrame(this.animate);

    const delta = currentTime - this.lastFrameTime;
    if (delta < this.frameInterval) return;
    this.lastFrameTime = currentTime - (delta % this.frameInterval);

    this.updateTetrahedrons(currentTime * 0.001);
    this.updateConnections();
    this.renderer.render(this.scene, this.cam);
  };

  private onResize = (): void => {
    const container = this.canvasContainer.nativeElement;
    this.cam.aspect = container.clientWidth / container.clientHeight;
    this.cam.updateProjectionMatrix();
    this.renderer.setSize(container.clientWidth, container.clientHeight);
  };
}
