import { RouterModule } from '@angular/router';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { NzTableModule } from 'ng-zorro-antd/table';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzDrawerModule } from 'ng-zorro-antd/drawer';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzDropdownModule } from 'ng-zorro-antd/dropdown';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzInputNumberModule } from 'ng-zorro-antd/input-number';
import { NzSelectModule } from 'ng-zorro-antd/select';

import { ConsumidorComponent } from '../pages/consumidor/consumidor.component';
import { CadastroRoutes } from '../routes/cadastro.routes';
import { ReciclavelComponent } from '../pages/reciclavel/reciclavel.component';
import { CadastroUsuarioFormComponent } from '../components/cadastro-usuario-form/cadastro-usuario-form.component';
import { CadastroReciclavelFormComponent } from '../components/cadastro-reciclavel-form/cadastro-reciclavel-form.component';
import { ProdutoComponent } from '../pages/produto/produto.component';
import { CadastroProdutoFormComponent } from '../components/cadastro-produto-form/cadastro-produto-form.component';

@NgModule({
  declarations: [
    ConsumidorComponent,
    ReciclavelComponent,
    CadastroUsuarioFormComponent,
    CadastroReciclavelFormComponent,
    ProdutoComponent,
    CadastroProdutoFormComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(CadastroRoutes),
    FormsModule,
    NzInputModule,
    NzTableModule,
    NzButtonModule,
    NzDrawerModule,
    NzFormModule,
    NzDropdownModule,
    NzIconModule,
    NzCheckboxModule,
    NzInputNumberModule,
    NzSelectModule
  ]
})
export class CadastroModule { }
