import { Component, OnDestroy, OnInit, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize, takeUntil } from 'rxjs/operators';

import { NzModalRef, NzModalService } from 'ng-zorro-antd/modal';
import { NzNotificationService } from 'ng-zorro-antd/notification';

import { AutenticacaoService } from './../../../autenticacao/services/autenticacao.service';
import { IPesquisaUsuario } from './../../models/IPesquisaUsuario';
import { PesagemService } from './../../services/pesagem.service';
import { IItemReciclavel } from '../../models/IItemReciclavel';
import { PesagemHistoricoModel } from '../../models/pesagemHistorico.model';

@Component({
    selector: 'app-coleta',
    templateUrl: './coleta.component.html',
    styleUrls: ['./coleta.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ColetaComponent implements OnInit, OnDestroy {
  public confirmModal?: NzModalRef;
  public btnConfirmarLoading = false;
  public reciclavelLista: IItemReciclavel[] = [];
  public reciclavelLoad = false;
  public reciclavelSelecionado: IItemReciclavel = {id:0, nome: '', ponto: 0};
  public pesquisaUsuario: IPesquisaUsuario[] = [];
  public procurandoUsuarioLoad = false;
  public usuarioSelecionado: IPesquisaUsuario = { id:0, email:'', apelido: '', nome: '' };
  public peso = 0;
  public pontos = 0;
  private _destroySubscribes$ = new Subject<void>();
  private _searchDecouncer$: Subject<string> = new Subject();
  private _pesagemHistorico: PesagemHistoricoModel | undefined;

  constructor(private readonly modal: NzModalService,
              private readonly _notificao: NzNotificationService,
              private readonly _pesagemService: PesagemService,
              private readonly _autenticacaoService: AutenticacaoService) { }

  ngOnInit(): void {
    this.buscarReciclavelLista();
    this.setupSearchDebouncer();
  }

  buscarReciclavelLista(){
    this.reciclavelLoad = true;

    this._pesagemService.buscarReciclavelLista()
    .pipe(
      takeUntil(this._destroySubscribes$),
      finalize(() => {
        this.reciclavelLoad = false;
      })
    )
    .subscribe(
      resp => {
        if(resp.success){
          this.reciclavelLista = [...resp.payload];
          if (resp.messages.length > 0)
            this._notificao.create(resp.messages[0].tipo, resp.messages[0].titulo, resp.messages[0].mensagem);
        }
        else {
          this.reciclavelLista = [];
          this._notificao.error('ERRO', resp.errors[0].mensagem, {nzDuration: 0});
        }
      }
    );
  }

  onPocurarUsuario(term: string): void {
    this._searchDecouncer$.next(term);
  }

  private setupSearchDebouncer(): void {
    this._searchDecouncer$.pipe(
      takeUntil(this._destroySubscribes$),
      debounceTime(1000),
      distinctUntilChanged(),
    ).subscribe((term: string) => {
      this.search(term);
    });
  }

  private search(value: string): void {

    if (value === "" || value.length < 2) {
      return;
    }

    this.procurandoUsuarioLoad = true;

    this._pesagemService.pesquisarUsuario(value)
    .pipe(
      takeUntil(this._destroySubscribes$),
      finalize(() => {
        this.procurandoUsuarioLoad = false;
      })
    )
   .subscribe(
      (resp) => {
        if(resp.success){
          this.pesquisaUsuario = [...resp.payload];
        }
        else {
          this._notificao.error('ERRO', resp.errors[0].mensagem, {nzDuration: 0});
        }
      }
    );
  }

  onBtnContinuar(tplTitle: TemplateRef<{}>, tplContent: TemplateRef<{}>, tplFooter: TemplateRef<{}>): void {

    if (this.peso === 0 || this.peso === null || this.reciclavelSelecionado.id === 0 || this.usuarioSelecionado.id === 0) {
      this._notificao.warning('Atenção', 'Selecione material, consumidor e o peso para continuar');
      return;
    }

    this.modal.create({
      nzTitle: tplTitle,
      nzContent: tplContent,
      nzFooter: tplFooter,
      nzMaskClosable: false,
      nzClosable: false,
    });
  }

  onConfirmarPesagem(modelRef: NzModalRef): void {

    this.btnConfirmarLoading = true;

    const usuarioLogado = this._autenticacaoService.buscarInformacaoClienteLogado();

    this._pesagemHistorico = {
      id: 0,
      idUsuarioOperador: Number(usuarioLogado.usuarioId),
      idUsuarioCliente: this.usuarioSelecionado.id,
      idReciclavel: this.reciclavelSelecionado.id,
      peso: this.peso,
      ponto: this.pontos,
      cancelado: false
    }

    this._pesagemService.gravarHistoricoPesagem(this._pesagemHistorico)
    .pipe(
      takeUntil(this._destroySubscribes$),
      finalize(() => {
        this.btnConfirmarLoading = false;
        modelRef.destroy();
        this.peso = 0;
        this.pontos = 0;
      })
    )
    .subscribe(
      (resp) => {
        if(resp.success && resp.payload){
          this._notificao.info('Sucesso', `Os pontos foram creditados para ${this.usuarioSelecionado.nome}`);
        }
        else {
          resp.errors.forEach(e => {
            this._notificao.create(e.tipo, e.titulo, e.mensagem, { nzDuration: 0 });
          });
        }
      }
    );
  }

  onReciclavelSelecionado(){
    this.calcularResultadoPesagem();
  }

  onPesoKeyUp(){
    this.calcularResultadoPesagem();
  }

  private calcularResultadoPesagem(){
    if(this.peso !== 0 || this.peso !== null){
      const pontosCalculado = this.reciclavelSelecionado.ponto * this.peso;
      const pontosArredondados = Math.round(pontosCalculado);
      this.pontos = pontosArredondados;
    }
  }

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }
}
