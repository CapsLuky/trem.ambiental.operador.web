import { Injectable } from '@angular/core';
import { MenuModel } from '../model/menu.model';

import { AutenticacaoService } from './../../autenticacao/services/autenticacao.service';
import { EPermissaoAcesso } from '@EnumCommon';

@Injectable({
  providedIn: 'root'
})
export class MenuLateralService {
  menu = new Array<MenuModel>();

  constructor(private readonly _autenticacaoService: AutenticacaoService) { }

  construirMenu() {
    return this.menu = [
      {
        label: 'Pesagem',
        visualizar: this._autenticacaoService.temAcesso([EPermissaoAcesso.Operador]),
        url: '/pesagem/coleta'
      },
      {
        label: 'Historico pesagem',
        visualizar: this._autenticacaoService.temAcesso([EPermissaoAcesso.Operador]),
        url: '/pesagem/historicopesagem'
      },
      {
        label: 'Cliente',
        visualizar: this._autenticacaoService.temAcesso([EPermissaoAcesso.Operador]),
        url: '/cadastro/consumidor'
      },
      {
        label: 'Produtos da loja',
        visualizar: this._autenticacaoService.temAcesso([EPermissaoAcesso.Admin]),
        url: '/cadastro/produto'
      },
      {
        label: 'Pedidos',
        visualizar: this._autenticacaoService.temAcesso([EPermissaoAcesso.Operador, EPermissaoAcesso.Parceiro]),
        url: '/pedido/lista'
      },
      {
        label: 'Status do Pedido',
        visualizar: this._autenticacaoService.temAcesso([EPermissaoAcesso.Operador, EPermissaoAcesso.Parceiro]),
        url: '/pedido/status'
      },
      {
        label: 'Reciclavel',
        visualizar: this._autenticacaoService.temAcesso([EPermissaoAcesso.Admin]),
        url: '/cadastro/reciclavel'
      },
      {
        label: 'Ranking',
        visualizar: this._autenticacaoService.temAcesso([EPermissaoAcesso.Parceiro]),
        url: '/pesagem/ranking'
      }
    ];
  }
}
