import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzDropdownModule } from 'ng-zorro-antd/dropdown';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTypographyModule } from 'ng-zorro-antd/typography';
import { NzListModule } from 'ng-zorro-antd/list';
import { NzSpinModule } from 'ng-zorro-antd/spin';

import { PedidoRoutes } from './../routes/pedido.routes';
import { StatusComponent } from '../pages/status/status.component';
import { ListaComponent } from '../pages/lista/lista.component';


@NgModule({
  declarations: [
    StatusComponent,
    ListaComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(PedidoRoutes),
    FormsModule,
    NzInputModule,
    NzButtonModule,
    NzInputNumberModule,
    NzSelectModule,
    NzDropdownModule,
    NzIconModule,
    NzTableModule,
    NzTypographyModule,
    NzListModule,
    NzSpinModule
  ]
})
export class PedidoModule { }
