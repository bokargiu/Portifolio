import { Component, EventEmitter, HostListener, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { siteConfig, whatsappLink } from '../../site.config';

const LAST_SENT_KEY = 'contact:lastSent';

@Component({
  selector: 'app-contact-dialog',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './contact-dialog.component.html',
  styleUrl: './contact-dialog.component.scss'
})
export class ContactDialogComponent implements OnInit {

  @Output() closed = new EventEmitter<void>();

  readonly config = siteConfig;
  readonly limits = siteConfig.antiSpam;

  name = '';
  subject = siteConfig.contact.subjects[0].id;
  message = '';
  /** Campo invisível: pessoas não preenchem, bots costumam preencher */
  website = '';

  notRobot = false;
  challengeA = 0;
  challengeB = 0;
  challengeAnswer: number | null = null;

  error = '';
  sent = false;

  private openedAt = Date.now();

  ngOnInit(): void {
    this.newChallenge();
  }

  @HostListener('document:keydown.escape')
  close(): void {
    this.closed.emit();
  }

  newChallenge(): void {
    this.challengeA = 1 + Math.floor(Math.random() * 9);
    this.challengeB = 1 + Math.floor(Math.random() * 9);
    this.challengeAnswer = null;
  }

  onRobotToggle(): void {
    if (this.notRobot) this.newChallenge();
  }

  get challengeOk(): boolean {
    return this.notRobot && Number(this.challengeAnswer) === this.challengeA + this.challengeB;
  }

  get formOk(): boolean {
    const msg = this.message.trim();
    return this.name.trim().length >= 2
      && msg.length >= this.limits.minMessageLength
      && msg.length <= this.limits.maxMessageLength
      && this.challengeOk;
  }

  send(): void {
    this.error = '';

    if (!this.formOk) {
      this.error = 'Preencha todos os campos e confirme que você não é um robô.';
      return;
    }

    // Honeypot preenchido: finge que deu certo e não envia nada
    if (this.website) {
      this.sent = true;
      return;
    }

    if ((Date.now() - this.openedAt) / 1000 < this.limits.minSecondsBeforeSend) {
      this.error = 'Muito rápido! Revise sua mensagem e tente de novo.';
      return;
    }

    const wait = this.cooldownRemaining();
    if (wait > 0) {
      this.error = `Você já enviou uma mensagem há pouco. Aguarde ${wait}s para enviar outra.`;
      return;
    }

    const subjectLabel = this.config.contact.subjects.find(s => s.id === this.subject)?.label ?? this.subject;
    const text = this.config.contact.buildMessage(this.name.trim(), subjectLabel, this.message.trim());

    localStorage.setItem(LAST_SENT_KEY, String(Date.now()));
    window.open(whatsappLink(text), '_blank', 'noopener');
    this.sent = true;
  }

  private cooldownRemaining(): number {
    const last = Number(localStorage.getItem(LAST_SENT_KEY) ?? 0);
    const elapsed = (Date.now() - last) / 1000;
    return Math.max(0, Math.ceil(this.limits.cooldownSeconds - elapsed));
  }
}
