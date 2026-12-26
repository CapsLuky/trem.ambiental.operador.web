import { useLanguage } from 'src/app/language';
import { ReciclavelModel } from './../../models/reciclavel/Reciclavel.model';
import { ReciclavelService } from './../../services/reciclavel.service';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';

import { NzNotificationService } from 'ng-zorro-antd/notification';

@Component({
    selector: 'component-cadastro-reciclavel-form',
    templateUrl: './cadastro-reciclavel-form.component.html',
    styleUrls: ['./cadastro-reciclavel-form.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class CadastroReciclavelFormComponent implements OnInit, OnDestroy {
  readonly i18n = useLanguage('collections');

  @Input() visivel = false;
  @Output() visivelEvent = new EventEmitter<boolean>();
  @Output() atualizarTabelaEvent = new EventEmitter<boolean>();
  @ViewChild('cadastroForm') cadastroForm!: NgForm;
  public processando = false;
  public formInvalido = false;
  private _destroySubscribes$ = new Subject<void>();
  public reciclavel = new ReciclavelModel('', 0, 0, true);

  constructor(private readonly _reciclavelSerivce: ReciclavelService,
              private readonly _notificao: NzNotificationService) { }

  ngOnInit(): void {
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
      this.cadastroForm.controls.ponto.markAsDirty();
      this.cadastroForm.controls.ponto.updateValueAndValidity();
      return;
    }

    this.processando = true;

    this._reciclavelSerivce.cadastrarReciclavel(this.reciclavel)
    .pipe(
      takeUntil(this._destroySubscribes$),
      finalize(() => {
        this.processando = false,
        this.cadastroForm.reset()
      })
    )
    .subscribe(result => {
      if (result.success) {
        this.visivelEvent.emit(false);
        this.atualizarTabelaEvent.emit(true);
        //this._notificao.success(this.i18n.t('Sucesso'), `${this.reciclavel.nome} cadastrado`);
        if (result.messages.length > 0)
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

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }

}
