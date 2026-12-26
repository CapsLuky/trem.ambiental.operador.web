import { useLanguage } from 'src/app/language';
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
  readonly i18n = useLanguage('orders', () => this.buscarTodosOsPedidos());
  private _destroySubscribes$ = new Subject<void>();

  from = '';
  to = '';
  counts: [string, number][] = [];
  urgent = new Set<number>();
  range() {
    this.table.data = this.pedidoLista.filter((p) => {
      const day = moment(p.dataPedido).format('YYYY-MM-DD');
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
            if (e.pedidoStatus === 1 && moment(e.validade).isBefore(moment(this.i18n.saoPauloNow()).add(3, 'days')))
              this.urgent.add(e.id);
          });
          this.range();
          if (resp.messages.length > 0)
            this._notificao.create(resp.messages[0].tipo, resp.messages[0].titulo, resp.messages[0].mensagem);
        } else {
          this.pedidoLista = [];
          this.range();
          this._notificao.error(this.i18n.t('ERRO'), resp.errors[0].mensagem, { nzDuration: 0 });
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
          this._notificao.error(this.i18n.t('ERRO'), resp.errors[0].mensagem, { nzDuration: 0 });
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
    const headers = ['Id', 'Nome', 'Email', 'Status', 'Valor total', 'Data de cadastro', 'Validade', 'Data pedido', 'Data fechamento'].map(h => this.i18n.t(h));
    const rows = this.table.rows.map(item => fields.map(field => {
      const value = item[field];
      if (field.startsWith('data') || String(field) === 'validade') return value ? this.i18n.date(String(value), 'dd/MM/yyyy HH:mm') : '';
      if (typeof value === 'boolean') return this.i18n.t(value ? 'Sim' : 'Não');
      return value;
    }));
    await writeXlsxFile([headers, ...rows]).toFile(this.i18n.t('HistoricoPedidos.xlsx'));
  }

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }
}
