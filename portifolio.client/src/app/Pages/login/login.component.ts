import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { ParticlesBackgroundComponent } from '../../Components/particles-background/particles-background.component';
import { AuthService } from '../../Services/auth.service';
import { siteConfig } from '../../site.config';

type Mode = 'login' | 'register';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, ParticlesBackgroundComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly brand = siteConfig.brand;

  mode: Mode = 'login';

  nameOrEmail = '';
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  showPassword = false;

  loading = false;
  error = '';

  setMode(mode: Mode): void {
    this.mode = mode;
    this.error = '';
  }

  submit(): void {
    if (this.loading) return;
    this.error = this.validate();
    if (this.error) return;

    this.loading = true;
    const request = this.mode === 'login'
      ? this.auth.login(this.nameOrEmail.trim(), this.password)
      : this.auth.register(this.name.trim(), this.email.trim(), this.password);

    request.subscribe({
      next: () => this.router.navigateByUrl('/'),
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.error = this.errorMessage(err);
      }
    });
  }

  private validate(): string {
    if (this.mode === 'login') {
      if (!this.nameOrEmail.trim() || !this.password) return 'Preencha usuário/e-mail e senha.';
      return '';
    }
    if (this.name.trim().length < 2) return 'Informe um nome de usuário.';
    if (this.name.includes('@')) return 'O nome de usuário não pode ser um e-mail.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) return 'Informe um e-mail válido.';
    if (this.password.length < 6) return 'A senha precisa ter pelo menos 6 caracteres.';
    if (this.password !== this.confirmPassword) return 'As senhas não conferem.';
    return '';
  }

  private errorMessage(err: HttpErrorResponse): string {
    switch (err.status) {
      case 0: return 'Não foi possível conectar ao servidor. Tente novamente.';
      case 403: return 'Senha incorreta.';
      case 404: return 'Usuário não encontrado.';
      case 429: return 'Muitas tentativas. Aguarde um pouco e tente de novo.';
      case 400:
        if (this.mode === 'register') {
          const msg = String(err.error ?? '');
          if (msg.includes('already exists')) return 'Já existe uma conta com esse nome ou e-mail.';
          if (msg.includes('Email')) return 'Esse e-mail não é válido.';
          if (msg.includes('Name')) return 'O nome de usuário não pode ser um e-mail.';
        }
        return 'Dados inválidos. Confira os campos.';
      default: return 'Ocorreu um erro inesperado. Tente novamente.';
    }
  }
}
