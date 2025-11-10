import { Routes } from '@angular/router';

import { EPermissaoAcesso } from '@EnumCommon';
import { RotaGuardService } from './../../../common/services/rota-guard.service';
import { ColetaComponent } from '../pages/coleta/coleta.component';
import { HistoricoPesagemComponent } from '../pages/historico-pesagem/historico-pesagem.component';
import { RankingComponent } from '../pages/ranking/ranking.component';

export const PesagemRoutes: Routes = [
  {
    path: 'coleta', component: ColetaComponent,
    canActivate: [RotaGuardService],
    data: { permisoes: [EPermissaoAcesso.Operador] }
  },
  {
    path: 'historicopesagem', component: HistoricoPesagemComponent,
    canActivate: [RotaGuardService],
    data: { permisoes: [EPermissaoAcesso.Operador] }
  },
  {
    path: 'ranking', component: RankingComponent,
    canActivate: [RotaGuardService],
    data: { permisoes: [EPermissaoAcesso.Parceiro] }
  }
];
