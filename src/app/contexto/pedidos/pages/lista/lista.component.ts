import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

import { NzNotificationService } from 'ng-zorro-antd/notification';
import * as XLSX from 'xlsx';
import * as moment from 'moment';

import { IPedido } from './../../models/IPedido';
import { ListaService } from '../../services/lista.service';

@Component({
  selector: 'app-lista',
  templateUrl: './lista.component.html',
  styleUrls: ['./lista.component.scss']
})
export class ListaComponent implements OnInit, OnDestroy {
  private _destroySubscribes$ = new Subject<void>();

  public pedidoLista: IPedido[] = [];
  public tabelaLoad = false;
  public searchValue = '';
  public visible = false;
  public onBtnExpirarPedidosLoad = false;

  constructor(private readonly _listaService: ListaService,
              private readonly _notificao: NzNotificationService) { }

  ngOnInit(): void {
    this.buscarTodosOsPedidos();
  }

  buscarTodosOsPedidos(){
    this.tabelaLoad = true;

    this._listaService.obterTodosOsPedidosLista()
    .pipe(
      takeUntil(this._destroySubscribes$),
      finalize(() => {
        this.tabelaLoad = false;
      })
    )
    .subscribe(
      resp => {
        if(resp.success){
          this.pedidoLista = [...resp.payload];
          this.pedidoLista.forEach(e => {
            e.validade = moment(e.validade).format('DD/MM/YYYY');
            e.dataPedido = e.dataPedido !== null ? moment(e.dataPedido).format('DD/MM/YYYY HH:mm') : '';
            e.dataFechamento = e.dataFechamento !== null ? moment(e.dataFechamento).format('DD/MM/YYYY HH:mm') : '';
           });
          if (resp.messages.length > 0)
            this._notificao.create(resp.messages[0].tipo, resp.messages[0].titulo, resp.messages[0].mensagem);
        }
        else {
          this.pedidoLista = [];
          this._notificao.error('ERRO', resp.errors[0].mensagem, {nzDuration: 0});
        }
      }
    );
  }

  public onBtnExpirarPedidos(){
    this.onBtnExpirarPedidosLoad = true;

    this._listaService.ExpirarPedidos()
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.onBtnExpirarPedidosLoad = false;
        })
      )
      .subscribe(
        resp => {
          if (resp.success) {
            if (resp.messages.length > 0)
              this._notificao.create(resp.messages[0].tipo, resp.messages[0].titulo, resp.messages[0].mensagem, { nzDuration: 6000 });
          }
          else {
            this._notificao.error('ERRO', resp.errors[0].mensagem, { nzDuration: 0 });
          }
        }
      );
  }

  public onExportarParaExcel(): void {
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(this.pedidoLista);
    const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
    XLSX.writeFile(workbook, 'HistoricoPedidos.xlsx');

    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  }

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }

}
