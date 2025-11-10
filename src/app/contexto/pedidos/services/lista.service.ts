import { catchError } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { IRequestResult } from './../../../common/Interfaces/IRequestResult';
import { environment } from 'src/environments/environment';
import { HandleErrorService } from 'src/app/common/services/handle-error.service';
import { IPedido } from './../models/IPedido';

@Injectable({
  providedIn: 'root'
})
export class ListaService {

  private readonly urlCarrinhoV1 = `${environment.apiUrlBase}v1/Carrinho`;

  constructor(private readonly _httpClient: HttpClient,
              private readonly _handleErro: HandleErrorService) { }

  public obterTodosOsPedidosLista(): Observable<IRequestResult<Array<IPedido>>> {
    return this._httpClient.get<IRequestResult<Array<IPedido>>>(`${this.urlCarrinhoV1}/obterTodosOsPedidos`)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public ExpirarPedidos(): Observable<IRequestResult<number>> {
    return this._httpClient.post<IRequestResult<number>>(`${this.urlCarrinhoV1}/expirarPedidosForaDaValidade`, null)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }
}
