import { useLanguage } from 'src/app/language';
import { Router } from '@angular/router';
import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';

import { AutenticacaoService } from './../../../contexto/autenticacao/services/autenticacao.service';

@Component({
    selector: 'component-menu-superior',
    templateUrl: './menu-superior.component.html',
    styleUrls: ['./menu-superior.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class MenuSuperiorComponent implements OnInit {
  readonly i18n = useLanguage('common');
  public usuarioLogado: string;
  @Input() menuLateralFechadoInput = false;
  @Output() menuLateralAbertoClick = new EventEmitter<boolean>();


  constructor(private readonly _autenticacaoService: AutenticacaoService,
              private readonly _router: Router) {

    let tokenModel = _autenticacaoService.buscarInformacaoClienteLogado();
    this.usuarioLogado = tokenModel.nome;

   }

  ngOnInit(): void {

  }

  onAbrirFecharMenu(){
    this.menuLateralFechadoInput = !this.menuLateralFechadoInput;
    this.menuLateralAbertoClick.emit(this.menuLateralFechadoInput);
  }

  public onSair() {
    this._autenticacaoService.logout();
    window.location.href = '/';
  }

  public onTrocarSenha(){
    this._router.navigate(['login/trocar-senha']);
  }


}
