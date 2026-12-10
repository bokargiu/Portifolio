import { Component, HostListener } from '@angular/core';
import { HeaderComponent } from '../../Components/header/header.component';
import { HeroComponent } from '../../Components/hero/hero.component';
import { TechnologiesComponent } from '../../Components/technologies/technologies.component';
import { ProjectsComponent } from '../../Components/projects/projects.component';
import { ContactDialogComponent } from '../../Components/contact-dialog/contact-dialog.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    HeaderComponent,
    HeroComponent,
    TechnologiesComponent,
    ProjectsComponent,
    ContactDialogComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {

  headerHidden = false;
  contactOpen = false;
  private lastPositionMouse = 0;

  @HostListener('window:scroll')
  onScroll(): void {
    const currentScrollPosition = window.scrollY;

    if (currentScrollPosition > this.lastPositionMouse) {
      this.headerHidden = true;
    } else {
      this.headerHidden = false;
    }

    this.lastPositionMouse = currentScrollPosition;
  }
}
