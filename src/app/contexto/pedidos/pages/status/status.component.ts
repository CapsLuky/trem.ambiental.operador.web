import { useLanguage } from 'src/app/language';
import { FinalizarPedidoModel } from './../../models/FinalizarPedido.model';
import { EStatusPedido } from './../../models/StatusPedido.enum';
import { IStatusPedido } from './../../models/IStatusPedido';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

import { isNullOrUndefined } from 'src/app/common/helper/util';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { ISituacaoPedido } from './../../models/ISituacaoPedido';
import { StatusService } from './../../services/status.service';

@Component({
  selector: 'app-status',
  templateUrl: './status.component.html',
  styleUrls: ['./status.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class StatusComponent implements OnInit, OnDestroy {
  readonly i18n = useLanguage('orders', () => this.refreshLabels());
  private _destroySubscribes$ = new Subject<void>();

  public idPedido?: number;
  public onBtnPesquisarPedidoDisabled = false;
  public onBtnPesquisarPedidoLoad = false;
  public onBtnFinalizarPedidoLoad = false;
  public onStatusLoad = false;
  public onBtnFecharPedidoDisable = true;
  public pedido: ISituacaoPedido = {
    idPedido: 0,
    idUsuario: 0,
    nomeUsuario: '',
    valorTotal: 0,
    pedidoStatus: 0,
    validade: '',
    dataPedido: '',
    items: [],
  };
  public statusLista: IStatusPedido[] = [];
  public statusSelecionado?: IStatusPedido = { valor: 0, nome: '' };

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly _statusService: StatusService,
    private readonly _notificao: NzNotificationService,
  ) {}

  private pendingStatus?: number;
  refreshLabels() {
    this.pendingStatus = this.statusSelecionado?.valor;
    this.buscarStatusPedido();
  }
  ngOnInit(): void {
    this.buscarStatusPedido();

    this.route.params.pipe(takeUntil(this._destroySubscribes$)).subscribe((params: Params) => {
      if (isNaN(+params['idPedido'])) {
        return;
      } else {
        this.idPedido = +params['idPedido'];
      }

      if (this.statusLista.length) this.buscarSituacaoPedido(this.idPedido);
    });
  }

  onBtnPesquisarPedido() {
    const temId = this.route.snapshot.paramMap.get('idPedido');

    if (isNullOrUndefined(temId)) {
      this.router.navigate(['../status', this.idPedido], { relativeTo: this.route });
    } else {
      this.router.navigate(['../', this.idPedido], { relativeTo: this.route });
    }
  }

  buscarSituacaoPedido(idPedido: number) {
    this.onBtnPesquisarPedidoLoad = true;
    this._statusService
      .BuscarSituacaoPedido(idPedido)
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.onBtnPesquisarPedidoLoad = false;
        }),
      )
      .subscribe((resp) => {
        if (resp.success) {
          this.pedido = { ...resp.payload };
          this.statusSelecionado = this.statusLista.find((item) => item.valor === (this.pendingStatus || this.pedido.pedidoStatus));
          this.pendingStatus = undefined;

          if (isNullOrUndefined(this.statusSelecionado)) {
            this.pedido = {
              idPedido: 0,
              idUsuario: 0,
              nomeUsuario: '',
              valorTotal: 0,
              pedidoStatus: 0,
              validade: '',
              dataPedido: '',
              items: [],
            };
          }

          if (resp.messages.length > 0)
            this._notificao.create(resp.messages[0].tipo, resp.messages[0].titulo, resp.messages[0].mensagem);
        } else {
          this._notificao.error(this.i18n.t('ERRO'), resp.errors[0].mensagem, { nzDuration: 0 });
        }
      });
  }

  buscarStatusPedido() {
    this.onStatusLoad = true;
    this._statusService
      .BuscarStatusPedido()
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.onStatusLoad = false;
        }),
      )
      .subscribe((resp) => {
        if (resp.success) {
          this.statusLista = [...resp.payload];
          if (this.idPedido) this.buscarSituacaoPedido(this.idPedido);
        } else {
          this.statusLista = [];
          this._notificao.error(this.i18n.t('ERRO'), resp.errors[0].mensagem, { nzDuration: 0 });
        }
      });
  }

  onStatusSelecionado() {
    switch (this.statusSelecionado?.valor) {
      case EStatusPedido.EmAberto:
        this.onBtnFecharPedidoDisable = true;
        break;
      case EStatusPedido.Entregue:
        this.onBtnFecharPedidoDisable = false;
        break;
      case EStatusPedido.Cancelado:
        this.onBtnFecharPedidoDisable = false;
        break;
      case EStatusPedido.Expirado:
        this.onBtnFecharPedidoDisable = false;
        break;
      default:
        this.onBtnFecharPedidoDisable = false;
        break;
    }
  }

  onFinalizarPedido() {
    if (this.onBtnFinalizarPedidoLoad) return;
    this.onBtnFinalizarPedidoLoad = true;
    this.onBtnPesquisarPedidoDisabled = true;
    const finalizarPedidoModel: FinalizarPedidoModel = {
      IdPedido: this.idPedido,
      PedidoStatus: this.statusSelecionado?.valor,
    };

    this._statusService
      .FinalizarPedido(finalizarPedidoModel)
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.onBtnFinalizarPedidoLoad = false;
          this.onBtnPesquisarPedidoDisabled = false;
        }),
      )
      .subscribe((resp) => {
        if (resp.success) {
          if (resp.payload && this.idPedido) {
            this.onBtnFecharPedidoDisable = true;
            this.buscarSituacaoPedido(this.idPedido);
          }
          if (resp.messages.length > 0)
            this._notificao.create(resp.messages[0].tipo, resp.messages[0].titulo, resp.messages[0].mensagem);
        } else {
          this._notificao.error(this.i18n.t('ERRO'), resp.errors[0].mensagem, { nzDuration: 0 });
        }
      });
  }

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }
}
