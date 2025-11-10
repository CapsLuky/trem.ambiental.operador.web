import { catchError } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { HandleErrorService } from './../../../common/services/handle-error.service';
import { IRequestResult } from './../../../common/Interfaces/IRequestResult';
import { IPerfil } from './../models/consumidor/IPerfil';
import { environment } from 'src/environments/environment';
import { IUsuario } from '../models/consumidor/IUsuario';
import { UsuarioCadastroModel } from '../models/consumidor/UsuarioCadastro.model';
import { UsuarioAtualizacaoModel } from '../models/consumidor/UsuarioAtualizacao.model';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {
  private readonly urlCadastro = `${environment.apiUrlBase}v1/Cadastro`;

  constructor(private readonly _httpClient: HttpClient,
    private readonly _handleErro: HandleErrorService) { }

  public BuscarUsuarioLista(): Observable<IRequestResult<Array<IUsuario>>> {
    return this._httpClient.get<IRequestResult<Array<IUsuario>>>(`${this.urlCadastro}/usuario`)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public cadastrarUsuario(usuario: UsuarioCadastroModel): Observable<IRequestResult<boolean>>{
    return this._httpClient.post<IRequestResult<boolean>>(`${this.urlCadastro}/usuario`, usuario)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public atualizarUsuario(usuario: UsuarioAtualizacaoModel): Observable<IRequestResult<boolean>>{
    return this._httpClient.patch<IRequestResult<boolean>>(`${this.urlCadastro}/usuario`, usuario)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }

  public buscarPerfilLista(): Observable<IRequestResult<Array<IPerfil>>>{
    return this._httpClient.get<IRequestResult<Array<IPerfil>>>(`${this.urlCadastro}/perfil`)
    .pipe(
      catchError(errorRes => {
        return this._handleErro.handleError(errorRes);
      })
    );
  }
}
