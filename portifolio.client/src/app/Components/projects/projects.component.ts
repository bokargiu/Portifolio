import { Component, HostListener, inject, OnDestroy, OnInit } from '@angular/core';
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
  projects: Project[] = [];
  selectedProject: Project | null = null;

  // Tempo (ms) com o mouse parado em cima do projeto para abrir o overlay
  private readonly hoverDelay = 1200;
  private hoverTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.proj.getProjects().subscribe((data: any) => {
      this.projects = data;
    });
  }
  openProject(url: string): void {
    window.open(url);
  }

  openOverlay(project: Project): void {
    this.cancelHover();
    if (this.selectedProject?.id !== project.id) {
      this.selectedProject = project;
    }
  }

  closeOverlay(): void {
    this.cancelHover();
    this.selectedProject = null;
  }

  startHover(project: Project): void {
    this.cancelHover();
    this.hoverTimer = setTimeout(() => this.openOverlay(project), this.hoverDelay);
  }

  cancelHover(): void {
    if (this.hoverTimer) {
      clearTimeout(this.hoverTimer);
      this.hoverTimer = null;
    }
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
  }
}
