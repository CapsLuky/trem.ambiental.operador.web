import { useLanguage } from 'src/app/language';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';

import { NzNotificationService } from 'ng-zorro-antd/notification';

import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { IProdutoTipo } from '../../models/produto/IProdutoTipo';

import { UploadImagemModel } from './../../models/produto/UploadImagemModel';
import { ProdutoModel } from './../../models/produto/Produto.model';
import { IProduto } from './../../models/produto/IProduto';
import { ProdutoService } from './../../services/produto.service';

@Component({
  selector: 'app-produto',
  templateUrl: './produto.component.html',
  styleUrls: ['./produto.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProdutoComponent implements OnInit, OnDestroy {
  readonly i18n = useLanguage('rewards');
  private _destroySubscribes$ = new Subject<void>();
  private _uploadImagemModel: UploadImagemModel = { idProduto: 0, file: [] };
  private _arquivoSelecionado = false;

  public editCache: { [key: string]: { edit: boolean; data: IProduto } } = {};
  public onBtnAdicionarLoad = false;
  public mostrarFormularioAdicionarProduto = false;
  public produtoTipoLista: IProdutoTipo[] = [];
  filter = '';
  preview = '';
  photos: Record<number, string> = {};
  stockLabels = { empty: 'Esgotado', low: 'Crítico', available: 'Disponível' };
  availability(p: IProduto): keyof typeof this.stockLabels {
    return !p.quantidadeEstoque
      ? 'empty'
      : p.quantidadeEstoque <= p.quantidadeEstoqueBaixo
        ? 'low'
        : 'available';
  }
  public produtos: IProduto[] = [];
  public tabelaLoad = false;
  public visible = false;
  public searchValue = '';
  public onDesativarCombobox = true;
  public listOfDisplayData: IProduto[] = [];
  public onBtnUploadLoad = false;

  constructor(
    private readonly _produtoService: ProdutoService,
    private readonly _notificao: NzNotificationService,
  ) {}

  ngOnInit(): void {
    this.onBuscarProtudos();
    this.buscarProdutoTipoLista();
  }

  onBtnAdicionar(): void {
    this.mostrarFormularioAdicionarProduto = !this.mostrarFormularioAdicionarProduto;
  }

  onBuscarProtudos() {
    this.tabelaLoad = true;

    this._produtoService
      .buscarProdutoLista()
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.tabelaLoad = false;
        }),
      )
      .subscribe((result) => {
        if (result.success) {
          this.produtos = [...result.payload];
          this.listOfDisplayData = [...result.payload];
          this.updateEditCache();
          if (result.messages.length > 0)
            this._notificao.create(
              result.messages[0].tipo,
              result.messages[0].titulo,
              result.messages[0].mensagem,
            );
        } else {
          this.produtos = [];
          this._notificao.error(this.i18n.t('ERRO'), result.errors[0].mensagem, { nzDuration: 0 });
        }
      });
  }

  buscarProdutoTipoLista() {
    this.onBtnAdicionarLoad = true;
    this.onDesativarCombobox = true;

    this._produtoService
      .buscarProdutoTipoLista()
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.onDesativarCombobox = false;
          this.onBtnAdicionarLoad = false;
        }),
      )
      .subscribe((resp) => {
        if (resp.success) {
          this.produtoTipoLista = [...resp.payload];
        } else {
          this.produtoTipoLista = [];
          this._notificao.error(this.i18n.t('ERRO'), resp.errors[0].mensagem, { nzDuration: 0 });
        }
      });
  }

  //#region Edição dos dados
  onFileChanged(event: any, idProduto: number) {
    const file = event.target.files[0];

    if (file.size / 1024 / 1024 > 0.1) {
      this._notificao.warning(this.i18n.t('Arquivo muito grande'), this.i18n.t('O tamanho do arquivo não pode ser maior que 100kb'), {
        nzDuration: 6000,
      });
      return;
    }

    if (file['type'] != 'image/jpeg') {
      this._notificao.warning(this.i18n.t('Arquivo inválido'), this.i18n.t('O arquivo não está no formato jpg'), { nzDuration: 6000 });
      return;
    }

    this._arquivoSelecionado = true;
    const preview = new FileReader();
    preview.onload = () => (this.preview = String(preview.result));
    preview.readAsDataURL(file);
    const reader = new FileReader();
    const fileByteArray: number[] = [];

    reader.readAsArrayBuffer(file);

    reader.onloadend = (evt: any) => {
      this.onBtnUploadLoad = true;

      if (evt.target.readyState === FileReader.DONE) {
        const arrayBuffer = evt.target.result,
          array = new Uint8Array(arrayBuffer);
        for (const a of array) {
          fileByteArray.push(a);
        }

        this._uploadImagemModel = { idProduto: 0, file: [] };
        this._uploadImagemModel = new UploadImagemModel(idProduto, fileByteArray);
        this.onBtnUploadLoad = false;
      }
    };
  }

  onTipoSelecionado(idValorPerfil: number, id: number) {
    const tipoSelecionado = this.produtoTipoLista.find((perfil) => perfil.valor === idValorPerfil);
    this.editCache[id].data.tipo =
      tipoSelecionado === undefined ? { ...{ valor: 0, nome: '' } } : { ...tipoSelecionado };
  }

  onStartEdit(id: number): void {
    if (Object.values(this.editCache).some((row) => row.edit)) return;
    this.preview = '';
    this.editCache[id].edit = true;
    this._arquivoSelecionado = false;
  }

  onCancelarEdicao(id: number): void {
    const index = this.produtos.findIndex((item) => item.id === id);
    this.editCache[id] = {
      data: { ...this.produtos[index] },
      edit: false,
    };
  }

  onSalvarEdicao(id: number): void {
    this.tabelaLoad = true;
    this.atualizarProduto(id);
    if (this._arquivoSelecionado) this.atualizarFoto();
  }

  private atualizarProduto(id: number): void {
    const index = this.produtos.findIndex((item) => item.id === id);
    if (
      this.editCache[id].data.nomeEn === this.produtos[index].nomeEn &&
      this.editCache[id].data.descricaoEn === this.produtos[index].descricaoEn &&
      this.editCache[id].data.nome === this.produtos[index].nome &&
      this.editCache[id].data.descricao === this.produtos[index].descricao &&
      this.editCache[id].data.valorPontos === this.produtos[index].valorPontos &&
      this.editCache[id].data.validade === this.produtos[index].validade &&
      this.editCache[id].data.quantidadeEstoque === this.produtos[index].quantidadeEstoque &&
      this.editCache[id].data.quantidadeEstoqueBaixo === this.produtos[index].quantidadeEstoqueBaixo &&
      this.editCache[id].data.ativo === this.produtos[index].ativo &&
      this.editCache[id].data.tipo.valor === this.produtos[index].tipo.valor
    ) {
      this.tabelaLoad = false;
      this.editCache[id].edit = false;
      return;
    }

    let produto: ProdutoModel = new ProdutoModel(
      this.editCache[id].data.id,
      this.editCache[id].data.nome,
      this.editCache[id].data.descricao,
      this.editCache[id].data.ativo,
      this.editCache[id].data.valorPontos,
      this.editCache[id].data.validade,
      this.editCache[id].data.tipo.valor,
      this.editCache[id].data.quantidadeEstoque,
      this.editCache[id].data.quantidadeEstoqueBaixo,
    );
    produto.nomeEn = this.editCache[id].data.nomeEn;
    produto.descricaoEn = this.editCache[id].data.descricaoEn;

    this._produtoService
      .atualizarProduto(produto)
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.tabelaLoad = false;
          this.editCache[id].edit = false;
        }),
      )
      .subscribe((result) => {
        if (result.success) {
          const index = this.produtos.findIndex((item) => item.id === id);
          Object.assign(this.produtos[index], this.editCache[id].data);
          if (result.messages.length > 0)
            this._notificao.create(
              result.messages[0].tipo,
              result.messages[0].titulo,
              result.messages[0].mensagem,
            );
        } else {
          this._notificao.error(this.i18n.t('ERRO'), result.errors[0].mensagem, { nzDuration: 0 });
        }
      });
  }

  private atualizarFoto() {
    if (
      (this._uploadImagemModel.idProduto === 0 || this._uploadImagemModel.file.length === 0) &&
      this._arquivoSelecionado
    ) {
      this._notificao.warning(this.i18n.t('Atenção'), this.i18n.t('Não foi possível enviar a foto, tente novamente'), {
        nzDuration: 6000,
      });
      return;
    }

    this._produtoService
      .uploadFoto(this._uploadImagemModel)
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.onBtnUploadLoad = false;
        }),
      )
      .subscribe((result) => {
        if (result.success) {
          if (result.payload) this.photos[this._uploadImagemModel.idProduto] = this.preview;
          if (result.payload === false) {
            this._notificao.error(this.i18n.t('Atenção'), this.i18n.t('Não foi possível enviar a foto.'), { nzDuration: 6000 });
          }

          if (result.messages.length > 0)
            this._notificao.create(
              result.messages[0].tipo,
              result.messages[0].titulo,
              result.messages[0].mensagem,
            );
        } else {
          this.produtos = [];
          this._notificao.error(this.i18n.t('ERRO'), result.errors[0].mensagem, { nzDuration: 0 });
        }
      });
  }

  private updateEditCache(): void {
    this.produtos.forEach((item) => {
      this.editCache[item.id] = {
        edit: false,
        data: { ...item },
      };
    });
  }
  //#endregion

  onResetarPesquisaPorNome(): void {
    this.searchValue = '';
    this.onPesquisarPorNome();
  }

  onPesquisarPorNome(): void {
    this.visible = false;
    this.produtos = this.listOfDisplayData.filter(
      (item: IProduto) =>
        this.i18n.display(item.nome, item.nomeEn).toLowerCase().includes(this.searchValue.trim().toLowerCase()) &&
        (!this.filter || this.availability(item) === this.filter),
    );
  }

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }
}
