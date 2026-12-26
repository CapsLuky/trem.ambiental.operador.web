import { useLanguage } from 'src/app/language';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

import { NzNotificationService } from 'ng-zorro-antd/notification';

import { IReciclavel } from './../../models/reciclavel/IReciclavel';
import { ReciclavelService } from './../../services/reciclavel.service';
import { validarNumero } from 'src/app/common/helper/util';

@Component({
    selector: 'app-reciclavel',
    templateUrl: './reciclavel.component.html',
    styleUrls: ['./reciclavel.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ReciclavelComponent implements OnInit, OnDestroy {
  readonly i18n = useLanguage('collections');
  public editCache: { [key: string]: { edit: boolean; data: IReciclavel } } = {};
  public reciclavelLista: IReciclavel[] = [];
  public listOfDisplayData: IReciclavel[] = [];
  public tabelaLoad = false;
  public searchValue = '';
  public visible = false;
  public mostrarFormularioAdicionarReciclavel = false;
  private _destroySubscribes$ = new Subject<void>();

  constructor(private readonly _reciclavelService: ReciclavelService,
              private readonly _notificao: NzNotificationService) { }

  ngOnInit(): void {
    this.buscarReciclavelLista();
  }

  buscarReciclavelLista(){
    this.tabelaLoad = true;

    this._reciclavelService.buscarReciclavelLista()
    .pipe(
      takeUntil(this._destroySubscribes$),
      finalize(() => {
        this.tabelaLoad = false;
      })
    )
    .subscribe(
      resp => {
        if(resp.success){
          this.reciclavelLista = [...resp.payload];
          this.listOfDisplayData= [...resp.payload];
          this.updateEditCache();
          if (resp.messages.length > 0)
            this._notificao.create(resp.messages[0].tipo, resp.messages[0].titulo, resp.messages[0].mensagem);
        }
        else {
          this.reciclavelLista = [];
          this._notificao.error(this.i18n.t('ERRO'), resp.errors[0].mensagem, {nzDuration: 0});
        }
      }
    );
  }

  startEdit(id: number): void {
    this.editCache[id].edit = true;
  }

  onCancelarEdicao(id: number): void {
    const index = this.reciclavelLista.findIndex(item => item.id === id);
    this.editCache[id] = {
      data: { ...this.reciclavelLista[index] },
      edit: false
    };
  }

  onSalvarEdicao(id: number): void {

    if(!validarNumero(this.editCache[id].data.eficienciaEnergetica)){
      this._notificao.warning(this.i18n.t('Atenção'), `Digite um valor válido`);
      return;
    }

    if(!validarNumero(this.editCache[id].data.ponto)){
      this._notificao.warning(this.i18n.t('Atenção'), `Digite um valor válido`);
      return;
    }

    this.tabelaLoad = true;

    this._reciclavelService.atualizarReciclavel(this.editCache[id].data)
    .pipe(
      takeUntil(this._destroySubscribes$),
      finalize(() => {
        this.tabelaLoad = false;
      })
    )
    .subscribe(result => {
      if (result.success) {
        const index = this.reciclavelLista.findIndex(item => item.id === id);
        Object.assign(this.reciclavelLista[index], this.editCache[id].data);
        this.editCache[id].edit = false;
        if (result.messages.length > 0)
            this._notificao.create(result.messages[0].tipo, result.messages[0].titulo, result.messages[0].mensagem);
      } else {
        this._notificao.error(this.i18n.t('ERRO'), `${result.errors[0].mensagem} ${this.editCache[id].data.nome}`, {nzDuration: 0});
      }
    });
  }

  updateEditCache(): void {
    this.reciclavelLista.forEach(item => {
      this.editCache[item.id] = {
        edit: false,
        data: { ...item }
      };
    });
  }

  onBtnAdicionar(): void {
    this.mostrarFormularioAdicionarReciclavel = !this.mostrarFormularioAdicionarReciclavel;
  }

  onResetarPesquisaPorNome(): void {
    this.searchValue = '';
    this.onPesquisarPorNome();
  }

  onPesquisarPorNome(): void {
    this.visible = false;
    this.reciclavelLista = this.listOfDisplayData.filter((item: IReciclavel) => this.i18n.display(item.nome, item.nomeEn).indexOf(this.searchValue) !== -1);
  }

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }

}
