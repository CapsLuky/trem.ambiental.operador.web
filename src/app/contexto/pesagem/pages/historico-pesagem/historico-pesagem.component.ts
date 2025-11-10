import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { takeUntil, finalize } from 'rxjs/operators';
import { Subject } from 'rxjs';

import { NzNotificationService } from 'ng-zorro-antd/notification';
import * as XLSX from 'xlsx';
import * as moment from 'moment';

import { PesagemService } from './../../services/pesagem.service';
import { IPesagemHistorico } from './../../models/IPesagemHistorico';
import { AutenticacaoService } from '../../../../contexto/autenticacao/services/autenticacao.service';
import { EPermissaoAcesso } from '@EnumCommon';
import { NzModalService } from 'ng-zorro-antd/modal';
import { Table } from 'primeng/table';

@Component({
  selector: 'page-historico-pesagem',
  templateUrl: './historico-pesagem.component.html',
  styleUrls: ['./historico-pesagem.component.scss']
})
export class HistoricoPesagemComponent implements OnInit, OnDestroy {

  public tabelaLoad = false;
  private btnModalConfirmarLoad = false;

  public pesagemHistoricoLista: IPesagemHistorico[] = [];
  public listOfDisplayData: IPesagemHistorico[] = [];

  public adminLogado: boolean = false;
  private _destroySubscribes$ = new Subject<void>();

  public searchValue = '';
  public visible = false;
  @ViewChild('dt') dt: Table | undefined;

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
          this.pesagemHistoricoLista.forEach(e => {
           e.dataLancamento = moment(e.dataLancamento).format('DD/MM/YYYY HH:mm');
           e.dataCancelado = moment(e.dataCancelado).format('DD/MM/YYYY HH:mm');
          });

          if (resp.messages.length > 0)
            this._notificao.create(resp.messages[0].tipo, resp.messages[0].titulo, resp.messages[0].mensagem);
        }
        else {
          this.pesagemHistoricoLista = [];
          this._notificao.error('ERRO', resp.errors[0].mensagem, {nzDuration: 0});
        }
      }
    );
  }

  onBtnCancelarLancamento(lancamentoId: number): void {
    this.modal.confirm({
      nzTitle: 'Confirme',
      nzContent: 'Deseja <b>cancelar</b> este lançamento?',
      nzOkText: 'CONFIRMAR',
      nzCancelText: 'CANCELAR',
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
          if (resp.messages.length > 0)
            this._notificao.create(resp.messages[0].tipo, resp.messages[0].titulo, resp.messages[0].mensagem);
        }
        else {
          this._notificao.error('ERRO', resp.errors[0].mensagem, {nzDuration: 0});
        }
      }
    );
  }

  public onExportarParaExcel(): void {
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.pesagemHistoricoLista);
    const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
    XLSX.writeFile(workbook, 'HistoricoPesagem.xlsx');

    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  }

  // onResetarPesquisaPorOperador(): void {
  //   this.searchValue = '';
  //   this.onPesquisarPorOperador();
  // }

  // onPesquisarPorOperador(): void {
  //   this.visible = false;
  //   this.pesagemHistoricoLista = this.listOfDisplayData.filter((item: IPesagemHistorico) => item.operador.indexOf(this.searchValue) !== -1);
  // }

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }


}
