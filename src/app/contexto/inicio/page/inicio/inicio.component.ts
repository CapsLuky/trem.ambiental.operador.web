import { useLanguage } from 'src/app/language';
import { Component, inject, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { TokenService } from '../../../autenticacao/services/token.service';
@Component({
  selector: 'page-inicio',
  standalone: false,
  templateUrl: './inicio.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class InicioComponent {
  readonly i18n = useLanguage('common');
  router = inject(Router);
  token = inject(TokenService);
  user = this.token.buscarTokenModel();
  role = Number(this.user.role[0]);
  window = window;
  collapsed = window.innerWidth < 940;
  @HostListener('window:resize')
  syncViewport() { this.collapsed = window.innerWidth < 940; }
  @HostListener('document:keydown.escape')
  closeMobile() { if (window.innerWidth < 940) this.collapsed = true; }
  exit() {
    this.token.logout();
    this.router.navigate(['/login']);
  }
  links = [
    ['Visão geral', 'Painel', '/dashboard', 'LayoutDashboard'],
    ['Operação', 'Nova pesagem', '/pesagem/coleta', 'Scale'],
    ['', 'Histórico', '/pesagem/historicopesagem', 'History'],
    ['Participantes', 'Consumidores', '/cadastro/consumidor', 'Users'],
    ['', 'Ranking', '/pesagem/ranking', 'Trophy', 'admin'],
    ['Recompensas', 'Catálogo e estoque', '/cadastro/produto', 'Package', 'admin'],
    ['', 'Pedidos', '/pedido/lista', 'ClipboardList'],
    ['Análises', 'Engajamento', '/relatorios', 'ChartColumn', 'admin'],
    ['Configurações', 'Materiais', '/cadastro/reciclavel', 'Recycle', 'admin'],
    ['', 'Minha conta', '/login/trocar-senha', 'UserRound'],
  ].filter((l) => !l[4] || this.role === 1);
  get label() {
    return this.links.find((l) => this.router.url.startsWith(l[2]))?.[1] || 'Detalhes';
  }
}
