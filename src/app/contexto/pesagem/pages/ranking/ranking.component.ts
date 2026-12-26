import { useLanguage } from 'src/app/language';
import { TableFilter } from '../../../../common/table-filter';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { IRanking } from './../../models/IRanking';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { Subject } from 'rxjs';
import { RankingService } from '../../services/ranking.service';
import { takeUntil, finalize } from 'rxjs/operators';

@Component({
    selector: 'app-ranking',
    templateUrl: './ranking.component.html',
    styleUrls: ['./ranking.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class RankingComponent implements OnInit, OnDestroy {
  readonly i18n = useLanguage('participants');

  public tabelaLoad = false;
  readonly table = new TableFilter<IRanking>();
  public rankingList: IRanking[] = [];
  private _destroySubscribes$ = new Subject<void>();

  sort_pontos = (a: IRanking, b: IRanking) => a.pontos - b.pontos;
  sort_dataAtualizacao = (a: IRanking, b: IRanking) => a.dataAtualizacao.localeCompare(b.dataAtualizacao);

  constructor(private readonly _rankingService: RankingService,
              private readonly _notificao: NzNotificationService) { }

  ngOnInit(): void {
    this.onBuscarRanking();


  }

  onBuscarRanking(){
    this.tabelaLoad = true;

    this._rankingService.buscarRankingLista()
    .pipe(
      takeUntil(this._destroySubscribes$),
      finalize(() => {
        this.tabelaLoad = false;
      })
    )
    .subscribe(resp => {
      if (resp.success) {
        this.rankingList = [...resp.payload];
          this.table.data = this.rankingList;
        if (resp.messages.length > 0)
            this._notificao.create(resp.messages[0].tipo, resp.messages[0].titulo, resp.messages[0].mensagem);
      } else {
        this.rankingList = [];
          this.table.data = this.rankingList;
        this._notificao.error(this.i18n.t('ERRO'), resp.errors[0].mensagem, {nzDuration: 0});
      }
    });
  }

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }

}
