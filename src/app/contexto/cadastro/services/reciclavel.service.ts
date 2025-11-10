import { catchError } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { IRequestResult } from './../../../common/Interfaces/IRequestResult';
import { IReciclavel } from './../models/reciclavel/IReciclavel';
import { environment } from 'src/environments/environment';
import { ReciclavelModel } from '../models/reciclavel/Reciclavel.model';
import { HandleErrorService } from 'src/app/common/services/handle-error.service';

@Injectable({
  providedIn: 'root'
})
export class ReciclavelService {
  private readonly urlReciclavel = `${environment.apiUrlBase}v1/Cadastro/reciclavel`;

  constructor(private readonly _httpClient: HttpClient,
    private readonly _handleErro: HandleErrorService) { }

  public buscarReciclavelLista(): Observable<IRequestResult<Array<IReciclavel>>> {
    return this._httpClient.get<IRequestResult<Array<IReciclavel>>>(this.urlReciclavel)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public atualizarReciclavel(reciclavel: IReciclavel): Observable<IRequestResult<boolean>>{
    return this._httpClient.put<IRequestResult<boolean>>(this.urlReciclavel, reciclavel)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public cadastrarReciclavel(reciclavel: ReciclavelModel): Observable<IRequestResult<boolean>> {
    return this._httpClient.post<IRequestResult<boolean>>(this.urlReciclavel, reciclavel)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public deletarReciclavel(id: number): Observable<IRequestResult<boolean>> {
    return this._httpClient.delete<IRequestResult<boolean>>(`${this.urlReciclavel}/${id}`)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }
}
