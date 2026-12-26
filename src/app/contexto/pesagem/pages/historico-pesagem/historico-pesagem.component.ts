import { useLanguage } from 'src/app/language';
import { TableFilter } from '../../../../common/table-filter';
import { Component, OnDestroy, OnInit, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { takeUntil, finalize } from 'rxjs/operators';
import { Subject } from 'rxjs';

import { NzNotificationService } from 'ng-zorro-antd/notification';
import writeXlsxFile from 'write-excel-file/browser';
import moment from 'moment';

import { PesagemService } from './../../services/pesagem.service';
import { IPesagemHistorico } from './../../models/IPesagemHistorico';
import { AutenticacaoService } from '../../../../contexto/autenticacao/services/autenticacao.service';
import { EPermissaoAcesso } from '@EnumCommon';
import { NzModalService } from 'ng-zorro-antd/modal';

@Component({
    selector: 'page-historico-pesagem',
    templateUrl: './historico-pesagem.component.html',
    styleUrls: ['./historico-pesagem.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class HistoricoPesagemComponent implements OnInit, OnDestroy {
  readonly i18n = useLanguage('collections', () => this.onBuscarPesagemHistorico());

  public tabelaLoad = false;
  private btnModalConfirmarLoad = false;

  readonly table = new TableFilter<IPesagemHistorico>();
  public pesagemHistoricoLista: IPesagemHistorico[] = [];
  public listOfDisplayData: IPesagemHistorico[] = [];

  public adminLogado: boolean = false;
  private _destroySubscribes$ = new Subject<void>();

  public searchValue = '';
  public visible = false;

  constructor(private readonly modal: NzModalService,
              private readonly _pesagemService: PesagemService,
              private readonly _notificao: NzNotificationService,
              private readonly _autenticacaoService: AutenticacaoService) {
  }

  ngOnInit(): void {
    this.verificarPerfilLogado();
    this.onBuscarPesagemHistorico();
  }

  private verificarPerfilLogado(){
    const usuarioLogado = this._autenticacaoService.buscarInformacaoClienteLogado();
    this.adminLogado = usuarioLogado.role.includes(EPermissaoAcesso.Admin);
  }

  onBuscarPesagemHistorico(){
    this.tabelaLoad = true;

    this._pesagemService.buscarPesagemHistorico()
    .pipe(
      takeUntil(this._destroySubscribes$),
      finalize(() => {
        this.tabelaLoad = false;
      })
    )
    .subscribe(
      resp => {
        if(resp.success){

          this.pesagemHistoricoLista = [...resp.payload];
          this.listOfDisplayData= [...resp.payload];

          this.table.data = this.pesagemHistoricoLista;

          if (resp.messages.length > 0)
            this._notificao.create(resp.messages[0].tipo, resp.messages[0].titulo, resp.messages[0].mensagem);
        }
        else {
          this.pesagemHistoricoLista = [];
          this.table.data = this.pesagemHistoricoLista;
          this._notificao.error(this.i18n.t('ERRO'), resp.errors[0].mensagem, {nzDuration: 0});
        }
      }
    );
  }

  onBtnCancelarLancamento(lancamentoId: number): void {
    this.modal.confirm({
      nzTitle: this.i18n.t('Confirme'),
      nzContent: this.i18n.t('Deseja <b>cancelar</b> este lançamento?'),
      nzOkText: this.i18n.t('CONFIRMAR'),
      nzCancelText: this.i18n.t('CANCELAR'),
      nzOkLoading: this.btnModalConfirmarLoad,
      nzOnOk: () => this.btnConfirmarCancelamento(lancamentoId)
    });
  }

  private btnConfirmarCancelamento(lancamentoId: number){
    this.btnModalConfirmarLoad = true;

    this._pesagemService.atualizarHistorico(lancamentoId)
    .pipe(
      takeUntil(this._destroySubscribes$),
      finalize(() => {
        this.btnModalConfirmarLoad = false;
      })
    )
    .subscribe(
      resp => {
        if(resp.success && resp.payload){
          const index = this.pesagemHistoricoLista.findIndex(x => x.id === lancamentoId);
          this.pesagemHistoricoLista[index].cancelado = true;
          this.table.data = this.pesagemHistoricoLista;
          if (resp.messages.length > 0)
            this._notificao.create(resp.messages[0].tipo, resp.messages[0].titulo, resp.messages[0].mensagem);
        }
        else {
          this._notificao.error(this.i18n.t('ERRO'), resp.errors[0].mensagem, {nzDuration: 0});
        }
      }
    );
  }

  public async onExportarParaExcel(): Promise<void> {
    const fields = ['id', 'operador', 'cliente', 'reciclavel', 'peso', 'ponto', 'dataLancamento', 'cancelado', 'dataCancelado'] as const;
    const headers = ['Id', 'Operador', 'Cliente', 'Reciclável', 'Peso', 'Pontos', 'Data lançamento', 'Cancelado', 'Data de cancelamento'].map(h => this.i18n.t(h));
    const rows = this.table.rows.map(item => fields.map(field => {
      const value = item[field];
      if (field.startsWith('data') || String(field) === 'validade') return value ? this.i18n.date(String(value), 'dd/MM/yyyy HH:mm') : '';
      if (typeof value === 'boolean') return this.i18n.t(value ? 'Sim' : 'Não');
      return value;
    }));
    await writeXlsxFile([headers, ...rows]).toFile(this.i18n.t('HistoricoPesagem.xlsx'));
  }

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }


}
