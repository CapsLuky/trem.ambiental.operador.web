import { useLanguage } from 'src/app/language';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

import { NzNotificationService } from 'ng-zorro-antd/notification';

import { IPerfil } from './../../models/consumidor/IPerfil';
import { EPermissaoAcesso } from './../../../../common/enum/permissao-acesso.enum';
import { UsuarioCadastroModel } from '../../models/consumidor/UsuarioCadastro.model';
import { UsuarioService } from '../../services/usuario.service';
import { AutenticacaoService } from 'src/app/contexto/autenticacao/services/autenticacao.service';


@Component({
    selector: 'component-cadastro-usuario-form',
    templateUrl: './cadastro-usuario-form.component.html',
    styleUrls: ['./cadastro-usuario-form.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class CadastroUsuarioFormComponent implements OnInit, OnDestroy {
  readonly i18n = useLanguage('participants');

  @Input() visivel = false;
  @Input() perfilLista: IPerfil[] = [];
  @Output() visivelEvent = new EventEmitter<boolean>();
  @Output() atualizarTabelaEvent = new EventEmitter<boolean>();
  @ViewChild('cadastroForm') cadastroForm!: NgForm;
  public processando = false;
  public formInvalido = false;
  private _destroySubscribes$ = new Subject<void>();
  public usuario = new UsuarioCadastroModel();
  public adminLogado = false;
  public onStatusCombobox = '';

  constructor(private readonly _usuarioService: UsuarioService,
              private readonly _notificao: NzNotificationService,
              private readonly _autenticacaoService: AutenticacaoService) {
  }

  ngOnInit(): void {
    this.mostrarPerfilLista();
  }

  onFechar(): void {
    this.visivelEvent.emit(false);
    this.formInvalido = false;
  }

  onBtnSalvar(): void {

    if (!this.cadastroForm.valid) {
      this.formInvalido = true;
      this.cadastroForm.controls.nome.markAsDirty();
      this.cadastroForm.controls.nome.updateValueAndValidity();
      this.cadastroForm.controls.email.markAsDirty();
      this.cadastroForm.controls.email.updateValueAndValidity();
      return;
    }

    if(this.adminLogado && !this.usuario.idValorPerfil){
      this.formInvalido = true;
      this.onStatusCombobox = 'error';
      return;
    }

    this.processando = true;

    this._usuarioService.cadastrarUsuario(this.usuario)
    .pipe(
      takeUntil(this._destroySubscribes$),
      finalize(() => {
        this.processando = false,
        this.cadastroForm.reset(new UsuarioCadastroModel())
      })
    )
    .subscribe(result => {
      if (result.success) {
        this.visivelEvent.emit(false);
        this.atualizarTabelaEvent.emit(true);
        if(result.messages.length > 0)
          this._notificao.create(result.messages[0].tipo, result.messages[0].titulo, result.messages[0].mensagem);
      }
      else {
        this._notificao.error(this.i18n.t('ERRO'), result.errors[0].mensagem, {nzDuration: 0} );
      }
    });
  }

  onKeyupEnter(){
    this.onBtnSalvar();
  }

  mostrarPerfilLista(){
    const usuarioLogado = this._autenticacaoService.buscarInformacaoClienteLogado();
    this.adminLogado = usuarioLogado.role.includes(EPermissaoAcesso.Admin);
  }

  onPerfilSelecionado(idValorPerfil: number) {
    this.onStatusCombobox = 'success';
    this.formInvalido = false;
    this.usuario.idValorPerfil = idValorPerfil;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  compareFn = (o1: any, o2: any) => (o1 && o2 ? o1.value === o2.value : o1 === o2);

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }
}
