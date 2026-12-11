import { Component, EventEmitter, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { siteConfig } from '../../site.config';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {

  @Output() contactClick = new EventEmitter<void>();

  readonly brand = siteConfig.brand;
  readonly links = siteConfig.nav;

  scrollTo(event: Event, id: string): void {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  scrollToTop(event: Event): void {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
