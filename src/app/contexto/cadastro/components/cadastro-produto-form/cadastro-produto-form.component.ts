import { useLanguage } from 'src/app/language';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { takeUntil, finalize } from 'rxjs/operators';
import { Subject } from 'rxjs';

import { NzNotificationService } from 'ng-zorro-antd/notification';

import { IProdutoTipo } from './../../models/produto/IProdutoTipo';
import { ProdutoModel } from './../../models/produto/Produto.model';
import { ProdutoService } from '../../services/produto.service';
import { IProduto } from '../../models/produto/IProduto';

@Component({
    selector: 'component-cadastro-produto-form',
    templateUrl: './cadastro-produto-form.component.html',
    styleUrls: ['./cadastro-produto-form.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class CadastroProdutoFormComponent implements OnInit, OnDestroy {
  readonly i18n = useLanguage('rewards');

  @Input() visivel = false;
  @Input() produtoTipoLista: IProdutoTipo[] = [];
  @Output() visivelEvent = new EventEmitter<boolean>();
  @Output() atualizarTabelaEvent = new EventEmitter<boolean>();
  @ViewChild('cadastroForm') cadastroForm!: NgForm;

  private _destroySubscribes$ = new Subject<void>();

  public processando = false;
  public formInvalido = false;
  public produto = new ProdutoModel(0, '', '', true, 0, 1, undefined, 0, 0);
  public onStatusCombobox = '';

  constructor(private readonly _produtoService: ProdutoService,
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
      this.cadastroForm.controls.valorPontos.markAsDirty();
      this.cadastroForm.controls.valorPontos.updateValueAndValidity();
      this.cadastroForm.controls.validade.markAsDirty();
      this.cadastroForm.controls.validade.updateValueAndValidity();
      this.cadastroForm.controls.quantidadeEstoque.markAsDirty();
      this.cadastroForm.controls.quantidadeEstoque.updateValueAndValidity();
      this.cadastroForm.controls.quantidadeEstoqueBaixo.markAsDirty();
      this.cadastroForm.controls.quantidadeEstoqueBaixo.updateValueAndValidity();
      this.cadastroForm.controls.tipo.markAsDirty();
      this.cadastroForm.controls.tipo.updateValueAndValidity();
      return;
    }

    this.processando = true;

    let produto: ProdutoModel = new ProdutoModel(
      0,
      this.cadastroForm.controls.nome.value,
      this.cadastroForm.controls.descricao.value,
      false,
      this.cadastroForm.controls.valorPontos.value,
      this.cadastroForm.controls.validade.value,
      this.cadastroForm.controls.tipo.value,
      this.cadastroForm.controls.quantidadeEstoque.value,
      this.cadastroForm.controls.quantidadeEstoqueBaixo.value
      );

    produto.nomeEn = this.produto.nomeEn;
    produto.descricaoEn = this.produto.descricaoEn;
    this._produtoService.cadastrarProduto(produto)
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
        if(result.messages.length > 0)
          this._notificao.create(result.messages[0].tipo, result.messages[0].titulo, result.messages[0].mensagem);
      }
      else {
        this._notificao.error(this.i18n.t('Erro'), result.errors[0].mensagem, {nzDuration: 0} );
      }
    });
  }

  onProdutoTipoSelecionado(valor:number): void {
    this.onStatusCombobox = 'success';
    this.formInvalido = false;
    this.produto.tipo = valor;
  }

  onKeyupEnter(){
    this.onBtnSalvar();
  }

  ngOnDestroy(): void {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }

}
