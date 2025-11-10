import { HandleErrorService } from './../../../common/services/handle-error.service';
import { ProdutoModel } from './../models/produto/Produto.model';
import { IProdutoTipo } from './../models/produto/IProdutoTipo';
import { catchError } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from 'src/environments/environment';
import { IRequestResult } from './../../../common/Interfaces/IRequestResult';
import { IProduto } from '../models/produto/IProduto';
import { UploadImagemModel } from '../models/produto/UploadImagemModel';

@Injectable({
  providedIn: 'root'
})
export class ProdutoService {

  private readonly urlCatalogo = `${environment.apiUrlBase}v1/Catalogo`;

  constructor(private readonly _httpClient: HttpClient,
              private readonly _handleErro: HandleErrorService) { }

  public buscarProdutoTipoLista(): Observable<IRequestResult<Array<IProdutoTipo>>>{
    return this._httpClient.get<IRequestResult<Array<IProdutoTipo>>>(`${this.urlCatalogo}/produto-tipo`)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public buscarProdutoLista(): Observable<IRequestResult<Array<IProduto>>>{
    return this._httpClient.get<IRequestResult<Array<IProduto>>>(`${this.urlCatalogo}/produto/operador`)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public atualizarProduto(produto: ProdutoModel): Observable<IRequestResult<boolean>>{
    return this._httpClient.put<IRequestResult<boolean>>(`${this.urlCatalogo}/produto`, produto)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public cadastrarProduto(produto: ProdutoModel): Observable<IRequestResult<boolean>>{
    return this._httpClient.post<IRequestResult<boolean>>(`${this.urlCatalogo}/produto`, produto)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public uploadFoto(uploadImagemModel: UploadImagemModel): Observable<IRequestResult<boolean>>{
    return this._httpClient.put<IRequestResult<boolean>>(`${this.urlCatalogo}/upload-foto`, uploadImagemModel)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }
}
