import { HandleErrorService } from './../../../common/services/handle-error.service';
import { catchError } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from 'src/environments/environment';

import { IRequestResult } from './../../../common/Interfaces/IRequestResult';
import { IRanking } from '../models/IRanking';

@Injectable({
  providedIn: 'root'
})
export class RankingService {

  private readonly urlPesagem = `${environment.apiUrlBase}v1/Pontuacao`;

  constructor(private readonly _httpClient: HttpClient,
    private readonly _handleErro: HandleErrorService) { }

    public buscarRankingLista(): Observable<IRequestResult<Array<IRanking>>> {
      return this._httpClient.get<IRequestResult<Array<IRanking>>>(`${this.urlPesagem}/BuscarRanking`)
      .pipe(
        catchError(errorRes => {
          return this._handleErro.handleError(errorRes);
        })
      );
    }
}
