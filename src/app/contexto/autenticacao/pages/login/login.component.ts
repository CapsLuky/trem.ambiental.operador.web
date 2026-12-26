import { useLanguage } from 'src/app/language';
import { EPermissaoAcesso } from './../../../../common/enum/permissao-acesso.enum';
import { AutenticacaoService } from './../../services/autenticacao.service';
import { NgForm } from '@angular/forms';
import { Component, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';

import { UsuarioOutputModel } from '../../models/usuarioOutput.model';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

//import { } from '../../../../../assets/img/';
//import { } from 'src/assets/img';

@Component({
  selector: 'page-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LoginComponent implements OnInit, OnDestroy {
  readonly i18n = useLanguage('authentication');
  public usuario: UsuarioOutputModel = new UsuarioOutputModel('', '');
  public processando = false;
  public mensagemError!: string;
  public loginFormInvalido = false;
  public passwordVisible = false;
  public password?: string;
  private _destroySubscribes$ = new Subject<void>();

  @ViewChild('loginForm') loginForm!: NgForm;

  constructor(
    private readonly router: Router,
    private readonly autenticacaoService: AutenticacaoService,
  ) {}

  ngOnInit(): void {}

  public onKeyupLogarComEnter() {
    this.onClickLogar();
  }

  public onClickLogar() {
    if (!this.loginForm.valid) {
      this.loginFormInvalido = true;
      this.loginForm.controls.email.markAsDirty();
      this.loginForm.controls.email.updateValueAndValidity();
      this.loginForm.controls.senha.markAsDirty();
      this.loginForm.controls.senha.updateValueAndValidity();
      return;
    }

    if (this.processando) return;
    this.processando = true;
    this.mensagemError = '';

    this.autenticacaoService
      .logar(this.usuario)
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.processando = false;
        }),
      )
      .subscribe((result) => {
        if (result.success) {
          let perfil = result.payload.idValorPerfil;

          if (perfil === +EPermissaoAcesso.Operador || perfil === +EPermissaoAcesso.Admin) {
            this.router.navigate(['dashboard']);
          } else {
            this.autenticacaoService.logout();
            this.mensagemError = 'Acesso exclusivo para administradores e operadores.';
          }
        } else {
          this.mensagemError = this.i18n.notification(result.errors[0]);
        }
      });
  }

  public onClickIrParaEsqueceuSenha() {
    this.router.navigate(['/login/recuperar-senha'], {
      queryParams: { email: encodeURI(this.usuario.email) },
    });
  }

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }
}
