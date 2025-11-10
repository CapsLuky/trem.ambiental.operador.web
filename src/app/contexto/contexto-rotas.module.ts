import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';

import { InicioComponent } from './inicio/page/inicio/inicio.component';

const contextoRotas: Routes = [
  {
    path: '', component: InicioComponent, children:
    [
      {
        path: 'pesagem',
        loadChildren: () =>
        import('src/app/contexto/pesagem/modules/coleta.module').then(module => module.ColetaModule)
      },
      {
        path: 'cadastro',
        loadChildren: () =>
        import('src/app/contexto/cadastro/modules/cadastro.module').then(module => module.CadastroModule)
      },
      {
        path: 'pedido',
        loadChildren: () =>
        import('src/app/contexto/pedidos/modules/pedido.module').then(module => module.PedidoModule)
      }
    ]
  }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(contextoRotas)
  ],
  exports:[RouterModule]
})
export class ContextoRotasModule { }
