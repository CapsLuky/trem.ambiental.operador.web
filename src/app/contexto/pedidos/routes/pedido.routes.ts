import { Routes } from '@angular/router';

import { EPermissaoAcesso } from '@EnumCommon';
import { RotaGuardService } from './../../../common/services/rota-guard.service';
import { ListaComponent } from './../pages/lista/lista.component';
import { StatusComponent } from './../pages/status/status.component';

export const PedidoRoutes: Routes = [
  {
    path: 'lista', component: ListaComponent,
    canActivate: [RotaGuardService],
    data: { permisoes: [EPermissaoAcesso.Operador, EPermissaoAcesso.Parceiro] }
  },
  {
    path: 'status', component: StatusComponent,
    canActivate: [RotaGuardService],
    data: { permisoes: [EPermissaoAcesso.Operador, EPermissaoAcesso.Parceiro] }
  },
  {
    path: 'status/:idPedido', component: StatusComponent,
    canActivate: [RotaGuardService],
    data: { permisoes: [EPermissaoAcesso.Operador, EPermissaoAcesso.Parceiro] }
  }

];
