import { Routes } from '@angular/router';

import { EPermissaoAcesso } from '@EnumCommon';
import { RotaGuardService } from './../../../common/services/rota-guard.service';
import { ConsumidorComponent } from '../pages/consumidor/consumidor.component';
import { ReciclavelComponent } from '../pages/reciclavel/reciclavel.component';
import { ProdutoComponent } from '../pages/produto/produto.component';


export const CadastroRoutes: Routes = [
  {
    path: 'consumidor', component: ConsumidorComponent,
    canActivate: [RotaGuardService],
    data: { permisoes: [EPermissaoAcesso.Operador] }
  },
  {
    path: 'reciclavel', component: ReciclavelComponent,
    canActivate: [RotaGuardService],
    data: { permisoes: [EPermissaoAcesso.Admin] }
  },
  {
    path: 'produto', component: ProdutoComponent,
    canActivate: [RotaGuardService],
    data: { permisoes: [EPermissaoAcesso.Admin] }
  }
];
