import { Component, ElementRef, HostListener, inject, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ProjectsService } from '../../Services/projects.service';
import { Router } from '@angular/router';

interface Project {
  id: string;
  name: string;
  description: string;
  url: string;
  imageUrl: string;
  type: number;
  start: string;
  end: string;
  iconsTech: string[];
}

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss'
})
export class ProjectsComponent implements OnInit, OnDestroy {

  private proj = inject(ProjectsService);
  private router = inject(Router);
  private zone = inject(NgZone);
  projects: Project[] = [];
  selectedProject: Project | null = null;

  // Tempo (ms) com o mouse parado em cima do projeto para abrir o overlay
  private readonly hoverDelay = 1200;
  private hoverTimer: ReturnType<typeof setTimeout> | null = null;
  private sourceCard: HTMLElement | null = null;
  private closing = false;
  // Depois de fechar, o hover só reabre quando o mouse sair do card e voltar
  private hoverLockedCard: HTMLElement | null = null;
  private panelEl: HTMLElement | null = null;
  private backdropEl: HTMLElement | null = null;

  @ViewChild('backdrop') set backdropRef(ref: ElementRef<HTMLElement> | undefined) {
    this.backdropEl = ref?.nativeElement ?? null;
  }

  @ViewChild('panel') set panelRef(ref: ElementRef<HTMLElement> | undefined) {
    const el = ref?.nativeElement ?? null;
    if (el && el !== this.panelEl) {
      this.panelEl = el;
      this.animateOpen(el);
    } else if (!el) {
      this.panelEl = null;
    }
  }

  ngOnInit(): void {
    this.proj.getProjects().subscribe((data: any) => {
      this.projects = data;
    });
  }
  openProject(url: string): void {
    window.open(url);
  }

  openOverlay(project: Project, card?: HTMLElement | null): void {
    this.cancelHover();
    if (this.selectedProject || this.closing) {
      return;
    }
    this.sourceCard = card ?? null;
    this.selectedProject = project;
  }

  closeOverlay(): void {
    this.cancelHover();
    if (!this.selectedProject || this.closing) {
      return;
    }
    this.closing = true;

    const panel = this.panelEl;
    const finish = () => {
      this.showSourceCard();
      this.hoverLockedCard = this.sourceCard;
      this.closing = false;
      this.selectedProject = null;
      this.sourceCard = null;
    };

    if (!panel || this.prefersReducedMotion()) {
      finish();
      return;
    }

    panel.getAnimations({ subtree: true }).forEach(a => a.cancel());
    panel.classList.remove('is-open');

    const anim = panel.animate(this.flightKeyframes(panel).reverse().map(k => ({ ...k, offset: k.offset != null ? 1 - k.offset : undefined })), {
      duration: 650,
      easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
      fill: 'forwards'
    });
    this.backdropEl?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, fill: 'forwards' });
    this.coverEl(panel)?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: 'forwards' });
    // onfinish roda fora da zona do Angular; volta para ela para atualizar a tela
    anim.onfinish = () => this.zone.run(finish);
  }

  startHover(project: Project, card: HTMLElement): void {
    this.cancelHover();
    if (card === this.hoverLockedCard) {
      return;
    }
    this.hoverTimer = setTimeout(() => this.openOverlay(project, card), this.hoverDelay);
  }

  leaveCard(): void {
    this.cancelHover();
    this.hoverLockedCard = null;
  }

  cancelHover(): void {
    if (this.hoverTimer) {
      clearTimeout(this.hoverTimer);
      this.hoverTimer = null;
    }
  }

  // Animação personalizada: o card "levanta", voa até o centro e se abre no overlay
  private animateOpen(panel: HTMLElement): void {
    const cover = this.coverEl(panel);

    if (!this.sourceCard || this.prefersReducedMotion()) {
      cover?.remove();
      panel.classList.add('is-open');
      return;
    }

    this.sourceCard.style.visibility = 'hidden';
    this.backdropEl?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, fill: 'both' });

    const anim = panel.animate(this.flightKeyframes(panel), {
      duration: 1100,
      easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
      fill: 'both'
    });
    anim.onfinish = () => {
      if (this.closing) {
        return;
      }
      cover?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
      panel.classList.add('is-open');
    };
  }

  private flightKeyframes(panel: HTMLElement): Keyframe[] {
    const source = this.sourceCard?.getBoundingClientRect();
    const target = panel.getBoundingClientRect();
    if (!source || !target.width || !target.height) {
      return [{ opacity: 0, transform: 'scale(0.9)' }, { opacity: 1, transform: 'none' }];
    }
    const dx = source.left + source.width / 2 - (target.left + target.width / 2);
    const dy = source.top + source.height / 2 - (target.top + target.height / 2);
    const sx = source.width / target.width;
    const sy = source.height / target.height;

    return [
      { offset: 0, transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, boxShadow: '0 0 0 rgba(0,0,0,0)' },
      { offset: 0.25, transform: `translate(${dx}px, ${dy - 18}px) scale(${sx * 1.06}, ${sy * 1.06}) rotate(-1.5deg)`, boxShadow: '0 20px 40px rgba(0,0,0,0.5)' },
      { offset: 0.6, transform: `translate(0px, 0px) scale(${sx * 1.06}, ${sy * 1.06}) rotate(0deg)`, boxShadow: '0 20px 40px rgba(0,0,0,0.5)' },
      { offset: 0.85, transform: 'translate(0px, 0px) scale(1.02, 1.02)', boxShadow: '0 0 30px rgba(179,0,255,0.35)' },
      { offset: 1, transform: 'none', boxShadow: '0 0 20px rgba(0,0,0,0.214)' }
    ];
  }

  private coverEl(panel: HTMLElement): HTMLElement | null {
    return panel.querySelector('.flight-cover');
  }

  private showSourceCard(): void {
    if (this.sourceCard) {
      this.sourceCard.style.visibility = '';
    }
  }

  private prefersReducedMotion(): boolean {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.selectedProject) {
      this.closeOverlay();
    }
  }

  formatPeriod(project: Project): string {
    const start = this.formatDate(project.start);
    if (!start) {
      return '';
    }
    const end = this.formatDate(project.end);
    return `${start} - ${end || 'Atual'}`;
  }

  private formatDate(value: string | null | undefined): string {
    if (!value) {
      return '';
    }
    const [year, month] = value.split('-');
    if (!year || !month) {
      return '';
    }
    return `${month}/${year}`;
  }

  ngOnDestroy(): void {
    this.cancelHover();
    this.showSourceCard();
  }
}
