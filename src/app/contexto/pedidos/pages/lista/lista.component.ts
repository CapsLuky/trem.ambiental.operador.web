import { TableFilter } from '../../../../common/table-filter';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

import { NzNotificationService } from 'ng-zorro-antd/notification';
import writeXlsxFile from 'write-excel-file/browser';
import moment from 'moment';

import { IPedido } from './../../models/IPedido';
import { ListaService } from '../../services/lista.service';

@Component({
  selector: 'app-lista',
  templateUrl: './lista.component.html',
  styleUrls: ['./lista.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ListaComponent implements OnInit, OnDestroy {
  private _destroySubscribes$ = new Subject<void>();

  from = '';
  to = '';
  counts: [string, number][] = [];
  urgent = new Set<number>();
  range() {
    this.table.data = this.pedidoLista.filter((p) => {
      const day = moment(p.dataPedido, 'DD/MM/YYYY HH:mm').format('YYYY-MM-DD');
      return (!this.from || day >= this.from) && (!this.to || day <= this.to);
    });
  }
  readonly table = new TableFilter<IPedido>();
  public pedidoLista: IPedido[] = [];
  public tabelaLoad = false;
  public searchValue = '';
  public visible = false;
  public onBtnExpirarPedidosLoad = false;

  constructor(
    private readonly _listaService: ListaService,
    private readonly _notificao: NzNotificationService,
  ) {}

  ngOnInit(): void {
    this.buscarTodosOsPedidos();
  }

  buscarTodosOsPedidos() {
    this.tabelaLoad = true;

    this._listaService
      .obterTodosOsPedidosLista()
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.tabelaLoad = false;
        }),
      )
      .subscribe((resp) => {
        if (resp.success) {
          this.pedidoLista = [...resp.payload];
          this.urgent.clear();
          this.counts = Object.entries(
            this.pedidoLista.reduce<Record<string, number>>((acc, e) => {
              acc[e.status] = (acc[e.status] || 0) + 1;
              return acc;
            }, {}),
          );
          this.pedidoLista.forEach((e) => {
            if (e.status === 'Em aberto' && moment(e.validade).isBefore(moment().add(3, 'days')))
              this.urgent.add(e.id);
            e.validade = moment(e.validade).format('DD/MM/YYYY');
            e.dataPedido = e.dataPedido !== null ? moment(e.dataPedido).format('DD/MM/YYYY HH:mm') : '';
            e.dataFechamento =
              e.dataFechamento !== null ? moment(e.dataFechamento).format('DD/MM/YYYY HH:mm') : '';
          });
          this.range();
          if (resp.messages.length > 0)
            this._notificao.create(resp.messages[0].tipo, resp.messages[0].titulo, resp.messages[0].mensagem);
        } else {
          this.pedidoLista = [];
          this.range();
          this._notificao.error('ERRO', resp.errors[0].mensagem, { nzDuration: 0 });
        }
      });
  }

  public onBtnExpirarPedidos() {
    this.onBtnExpirarPedidosLoad = true;

    this._listaService
      .ExpirarPedidos()
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.onBtnExpirarPedidosLoad = false;
        }),
      )
      .subscribe((resp) => {
        if (resp.success) {
          this.buscarTodosOsPedidos();
          if (resp.messages.length > 0)
            this._notificao.create(
              resp.messages[0].tipo,
              resp.messages[0].titulo,
              resp.messages[0].mensagem,
              { nzDuration: 6000 },
            );
        } else {
          this._notificao.error('ERRO', resp.errors[0].mensagem, { nzDuration: 0 });
        }
      });
  }

  public async onExportarParaExcel(): Promise<void> {
    const fields = [
      'id',
      'nome',
      'email',
      'status',
      'valorTotal',
      'dataCadastro',
      'validade',
      'dataPedido',
      'dataFechamento',
    ] as const;
    const rows = this.table.rows.map((item) => fields.map((field) => item[field]));
    await writeXlsxFile([[...fields], ...rows]).toFile('HistoricoPedidos.xlsx');
  }

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }
}
