import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzDropDownModule } from 'ng-zorro-antd/dropdown';
import {TableModule} from 'primeng/table';

// USADO NA PÁGINA DE HISTORICO
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
// ----------------------------

import { ColetaComponent } from '../pages/coleta/coleta.component';
import { HistoricoPesagemComponent } from '../pages/historico-pesagem/historico-pesagem.component';
import { PesagemRoutes } from '../routes/pesagem.routes';
import { RankingComponent } from '../pages/ranking/ranking.component';



@NgModule({
  declarations: [
    ColetaComponent,
    HistoricoPesagemComponent,
    RankingComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(PesagemRoutes),
    FormsModule,
    NzInputModule,
    NzButtonModule,
    NzSelectModule,
    NzRadioModule,
    NzGridModule,
    NzModalModule,
    NzIconModule,
    NzSpinModule,
    NzTableModule,
    NzCheckboxModule,
    NzDatePickerModule,
    NzDropDownModule,
    TableModule
  ]
})
export class ColetaModule { }
