import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { IRanking } from './../../models/IRanking';
import { NzNotificationService } from 'ng-zorro-antd/notification';
import { Table } from 'primeng/table';
import { Subject } from 'rxjs';
import { RankingService } from '../../services/ranking.service';
import { takeUntil, finalize } from 'rxjs/operators';
import { PrimeNGConfig } from 'primeng/api';

@Component({
  selector: 'app-ranking',
  templateUrl: './ranking.component.html',
  styleUrls: ['./ranking.component.scss']
})
export class RankingComponent implements OnInit, OnDestroy {

  public tabelaLoad = false;
  public rankingList: IRanking[] = [];
  private _destroySubscribes$ = new Subject<void>();
  @ViewChild('dt') dt: Table | undefined;

  constructor(private readonly _rankingService: RankingService,
              private readonly _notificao: NzNotificationService,
              private _config: PrimeNGConfig) { }

  ngOnInit(): void {
    this.onBuscarRanking();

    this._config.setTranslation({
      accept: 'Aceitar',
      reject: 'Cancelar',
      contains:	'Contem'
    });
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
        if (resp.messages.length > 0)
            this._notificao.create(resp.messages[0].tipo, resp.messages[0].titulo, resp.messages[0].mensagem);
      } else {
        this.rankingList = [];
        this._notificao.error('ERRO', resp.errors[0].mensagem, {nzDuration: 0});
      }
    });
  }

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }

}
