import { useLanguage } from 'src/app/language';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';

import { MenuModel } from 'src/app/contexto/inicio/model/menu.model';
import { MenuLateralService } from 'src/app/contexto/inicio/services/menu-lateral.service';

@Component({
    selector: 'component-menu-lateral',
    templateUrl: './menu-lateral.component.html',
    styleUrls: ['./menu-lateral.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class MenuLateralComponent implements OnInit {
  readonly i18n = useLanguage('common');

  public links: MenuModel[];
  isCollapsed = false;

  constructor(private readonly menuBusinessService: MenuLateralService) {
    this.links = this.menuBusinessService.construirMenu();
   }

  ngOnInit(): void {
  }

}
