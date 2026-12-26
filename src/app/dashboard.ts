import { useLanguage } from 'src/app/language';
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import moment from 'moment';
import { Chart, Plot } from './chart';
import { Impact, ProgramApi } from './program';
import { TokenService } from './contexto/autenticacao/services/token.service';

interface Totals {
  kg: number;
  ativos: number;
  pontos: number;
  entregas: number;
}
interface Count {
  nome: string;
  qtd: number;
}
interface Summary {
  atual: Totals;
  anterior: Totals;
  pendentes: number;
  estoque: Count[];
  ultimas: { data: string; nome: string; material: string; kg: number }[];
  vencimentos: { codigo: number; nome: string; validade: string }[];
}
interface Collections {
  serie: { dia: string; kg: number; pessoas: number }[];
  materiais: { nome: string; kg: number }[];
}
interface Engagement {
  abertas: number;
  atingidas: number;
  convertidas: number;
  retencao: number | null;
  frequencia: number | null;
}

@Component({
  imports: [CommonModule, FormsModule, RouterLink, Chart],
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class Dashboard {
  readonly i18n = useLanguage('dashboard', () => this.load());
  api = inject(ProgramApi);
  route = inject(ActivatedRoute).snapshot;
  admin = Number(inject(TokenService).buscarTokenModel().role[0]) === 1;
  report = this.route.routeConfig?.path === 'relatorios';
  person?: Impact;
  active = false;
  summary?: Summary;
  engagement?: Engagement;
  rewards?: { desejadas: Count[]; entregues: Count[] };
  metrics: [keyof Totals, string, string][] = [
    ['kg', 'Materiais coletados', 'Recycle'],
    ['ativos', 'Participantes ativos', 'Users'],
    ['pontos', 'Pontos distribuídos', 'Coins'],
    ['entregas', 'Resgates entregues', 'Gift'],
  ];
  periods = [
    { id: '1', label: 'Hoje' }, { id: '7', label: '7 dias' },
    { id: '30', label: '30 dias' }, { id: '90', label: '90 dias' },
    { id: 'year', label: 'Ano' }, { id: 'custom', label: 'Personalizado' }
  ];
  period = '30';
  start = '';
  end = '';
  busy = false;
  private refreshPending = false;
  error = '';
  weight!: Plot;
  people!: Plot;
  materials!: Plot;
  get fmt() { return this.i18n.numbers; }
  delta(key: keyof Totals) {
    const { atual, anterior } = this.summary!;
    if (!anterior[key]) return this.i18n.t('Sem base anterior');
    const v = Math.round(100 * (atual[key] / anterior[key] - 1));
    return (v > 0 ? '+' : '') + v + '%';
  }
  ngOnInit() {
    this.load();
  }
  async load() {
    if (this.busy) { this.refreshPending = true; return; }
    this.busy = true;
    this.error = '';
    try {
      if (this.route.params.id) {
        this.person = await this.api.request<Impact>('Impacto/participantes/' + Number(this.route.params.id));
        this.active = this.person.atividades.some((a) =>
          moment(a.data).isAfter(moment(this.i18n.saoPauloNow()).subtract(30, 'days')),
        );
        return;
      }
      const iso = 'YYYY-MM-DD';
      if (this.period !== 'custom') {
        this.end = moment(this.i18n.saoPauloNow()).format(iso);
        this.start = (
          this.period === 'year'
            ? moment(this.i18n.saoPauloNow()).startOf('year')
            : moment(this.i18n.saoPauloNow()).subtract(Number(this.period) - 1, 'days')
        ).format(iso);
      }
      const size = moment(this.end).diff(moment(this.start), 'days') + 1;
      if (!Number.isInteger(size) || size < 1 || size > 3651) {
        this.error = this.i18n.t('Selecione um período válido.');
        return;
      }
      const get = <T>(section: string) =>
        this.api.request<T>('Dashboard/' + section + '?inicio=' + this.start + '&fim=' + this.end);
      const [summary, series, engagement, rewards] = await Promise.all([
        get<Summary>('resumo'),
        get<Collections>('coletas'),
        this.admin ? get<Engagement>('engajamento') : undefined,
        this.admin ? get<{ desejadas: Count[]; entregues: Count[] }>('recompensas') : undefined,
      ]);
      this.summary = summary;
      this.engagement = engagement;
      this.rewards = rewards;
      const dates = Array.from({ length: size }, (_, i) => moment(this.start).add(i, 'days'));
      const byDate = new Map(series.serie.map((x) => [x.dia, x]));
      const plot = (key: 'kg' | 'pessoas') => ({
        labels: dates.map((d) => d.format((this.i18n.english ? 'MM/DD' : 'DD/MM') + (size > 365 ? '/YY' : ''))),
        values: dates.map((d) => byDate.get(d.format(iso))?.[key] ?? 0),
        previous: dates.map((d) => byDate.get(d.clone().subtract(size, 'days').format(iso))?.[key] ?? 0),
      });
      this.weight = plot('kg');
      this.people = plot('pessoas');
      this.materials = {
        labels: series.materiais.map((m) => m.nome),
        values: series.materiais.map((m) => m.kg),
      };
    } catch {
      this.error = this.i18n.t('Não foi possível carregar os indicadores.');
    } finally {
      this.busy = false;
      if (this.refreshPending) { this.refreshPending = false; void this.load(); }
    }
  }
}
