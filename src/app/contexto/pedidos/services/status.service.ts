import { FinalizarPedidoModel } from './../models/FinalizarPedido.model';
import { IStatusPedido } from './../models/IStatusPedido';
import { catchError } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { HandleErrorService } from './../../../common/services/handle-error.service';
import { IRequestResult } from './../../../common/Interfaces/IRequestResult';
import { environment } from 'src/environments/environment';
import { ISituacaoPedido } from '../models/ISituacaoPedido';

@Injectable({
  providedIn: 'root'
})
export class StatusService {
  private readonly urlCarrinhoV1 = `${environment.apiUrlBase}v1/Carrinho`;

  constructor(private readonly _httpClient: HttpClient,
              private readonly _handleErro: HandleErrorService) { }

  public BuscarSituacaoPedido(idPedido: number): Observable<IRequestResult<ISituacaoPedido>> {
    return this._httpClient.get<IRequestResult<ISituacaoPedido>>(`${this.urlCarrinhoV1}/situacaoPedido/${idPedido}`)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public BuscarStatusPedido(): Observable<IRequestResult<Array<IStatusPedido>>> {
    return this._httpClient.get<IRequestResult<Array<IStatusPedido>>>(`${this.urlCarrinhoV1}/statusPedido`)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public FinalizarPedido(finalizarPedidoModel: FinalizarPedidoModel): Observable<IRequestResult<boolean>> {
    return this._httpClient.post<IRequestResult<boolean>>(`${this.urlCarrinhoV1}/finalizarPedido`, finalizarPedidoModel)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }
}
