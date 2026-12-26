import { HandleErrorService } from './../../../common/services/handle-error.service';
import { catchError, map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { IRequestResult } from './../../../common/Interfaces/IRequestResult';
import { IItemReciclavel } from '../models/IItemReciclavel';
import { environment } from 'src/environments/environment';
import { IPesquisaUsuario } from '../models/IPesquisaUsuario';
import { IPesagemHistorico } from './../models/IPesagemHistorico';
import { PesagemHistoricoModel } from '../models/pesagemHistorico.model';

@Injectable({
  providedIn: 'root'
})
export class PesagemService {
  private readonly urlPesagem = `${environment.apiUrlBase}v1/Pesagem`;

  constructor(private readonly _httpClient: HttpClient,
    private readonly _handleErro: HandleErrorService) { }

  public buscarReciclavelLista(): Observable<IRequestResult<Array<IItemReciclavel>>> {
    return this._httpClient.get<IRequestResult<Array<IItemReciclavel>>>(`${this.urlPesagem}/listaReciclavel`)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public pesquisarUsuario(textoPesquisa: string): Observable<IRequestResult<Array<IPesquisaUsuario>>> {
    return this._httpClient.get<IRequestResult<Array<IPesquisaUsuario>>>(`${this.urlPesagem}/pesquisarUsuario/${encodeURIComponent(textoPesquisa)}`)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public gravarHistoricoPesagem(pesagem: PesagemHistoricoModel | undefined): Observable<IRequestResult<boolean>> {
    return this._httpClient.post<IRequestResult<boolean>>(`${this.urlPesagem}/HistoricoPesagem`, pesagem, {observe:'response'})
    .pipe(
      map(response=>{
        if(pesagem && response.headers.has('X-Pontos'))pesagem.ponto=Number(response.headers.get('X-Pontos'));
        return response.body!;
      }),
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public buscarPesagemHistorico(idUsuarioCliente: number = 0): Observable<IRequestResult<Array<IPesagemHistorico>>> {

    let historicoPesagem = `/HistoricoPesagem`;

    if(idUsuarioCliente !== 0){
      historicoPesagem = historicoPesagem + "/" + idUsuarioCliente;
    }

    return this._httpClient.get<IRequestResult<Array<IPesagemHistorico>>>(`${this.urlPesagem}${historicoPesagem}`)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public atualizarHistorico(pesagemId: number): Observable<IRequestResult<boolean>> {
    return this._httpClient.patch<IRequestResult<boolean>>(`${this.urlPesagem}/HistoricoPesagemCancelarLancameno`, pesagemId)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }
}
