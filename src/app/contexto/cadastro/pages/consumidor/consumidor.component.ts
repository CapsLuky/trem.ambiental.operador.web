import { useLanguage } from 'src/app/language';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';

import { NzNotificationService } from 'ng-zorro-antd/notification';

import { AutenticacaoService } from './../../../autenticacao/services/autenticacao.service';
import { IPerfil } from './../../models/consumidor/IPerfil';
import { UsuarioService } from './../../services/usuario.service';
import { IUsuario } from '../../models/consumidor/IUsuario';
import { validarEmail } from 'src/app/common/helper/util';
import { EPermissaoAcesso } from '@EnumCommon';

@Component({
  selector: 'app-consumidor',
  templateUrl: './consumidor.component.html',
  styleUrls: ['./consumidor.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ConsumidorComponent implements OnInit, OnDestroy {
  readonly i18n = useLanguage('participants');
  editCache: { [key: string]: { edit: boolean; data: IUsuario } } = {};
  public usuarioLista: IUsuario[] = [];
  admin = false;
  public perfilLista: IPerfil[] = [];
  public listOfDisplayData: IUsuario[] = [];
  public mostrarFormularioAdicionarUsuario = false;
  public searchValue = '';
  public visible = false;
  public tabelaLoad = false;
  public onBtnAdicionarLoad = false;
  private _destroySubscribes$ = new Subject<void>();

  public onStatusCombobox = ''; // tirar
  public onDesativarCombobox = true;

  constructor(
    private readonly _usuarioService: UsuarioService,
    private readonly _notificao: NzNotificationService,
    private readonly _autenticacaoService: AutenticacaoService,
  ) {}

  ngOnInit(): void {
    this.onBuscarUsuarios();
    this.buscarPerfilLista();
  }

  onBuscarUsuarios() {
    this.tabelaLoad = true;

    this._usuarioService
      .BuscarUsuarioLista()
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.tabelaLoad = false;
        }),
      )
      .subscribe((resp) => {
        if (resp.success) {
          this.usuarioLista = [...resp.payload];
          this.listOfDisplayData = [...resp.payload];
          this.updateEditCache();
        } else {
          this.usuarioLista = [];
          this._notificao.error(this.i18n.t('ERRO'), resp.errors[0].mensagem, { nzDuration: 0 });
        }
      });
  }

  private buscarPerfilLista() {
    const usuarioLogado = this._autenticacaoService.buscarInformacaoClienteLogado();
    const adminLogado = usuarioLogado.role.includes(EPermissaoAcesso.Admin);

    this.admin = adminLogado;
    if (!adminLogado) {
      this.perfilLista = [{ valor: 3, nomePerfil: 'Consumidor' }];
      return;
    }

    this.onBtnAdicionarLoad = true;
    this.onDesativarCombobox = true;
    this.onStatusCombobox = 'validating';

    this._usuarioService
      .buscarPerfilLista()
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.onStatusCombobox = '';
          this.onDesativarCombobox = false;
          this.onBtnAdicionarLoad = false;
        }),
      )
      .subscribe((resp) => {
        if (resp.success) {
          this.perfilLista = [...resp.payload];
        } else {
          this.perfilLista = [];
          this._notificao.error(this.i18n.t('ERRO'), resp.errors[0].mensagem, { nzDuration: 0 });
        }
      });
  }

  onPerfilSelecionado(idValorPerfil: number, id: number) {
    const index = this.usuarioLista.findIndex((item) => item.id === id);

    const perfilSelecionado = this.perfilLista.find((perfil) => perfil.valor === idValorPerfil);
    this.editCache[id].data.perfil =
      perfilSelecionado === undefined ? { ...{ valor: 0, nomePerfil: '' } } : { ...perfilSelecionado };
  }

  onStartEdit(id: number): void {
    this.editCache[id].edit = true;
  }

  onCancelarEdicao(id: number): void {
    const index = this.usuarioLista.findIndex((item) => item.id === id);
    this.editCache[id] = {
      data: { ...this.usuarioLista[index] },
      edit: false,
    };
  }

  onSalvarEdicao(id: number): void {
    if (!validarEmail(this.editCache[id].data.email)) {
      this._notificao.warning(this.i18n.t('Atenção'), `Digite um email válido`);
      return;
    }

    this.tabelaLoad = true;

    this.atualizarUsuario(id);
  }

  private atualizarUsuario(id: number): void {
    const index = this.usuarioLista.findIndex((item) => item.id === id);
    if (
      this.editCache[id].data.nome === this.usuarioLista[index].nome &&
      this.editCache[id].data.email === this.usuarioLista[index].email &&
      this.editCache[id].data.ativo === this.usuarioLista[index].ativo &&
      this.editCache[id].data.perfil.nomePerfil === this.usuarioLista[index].perfil.nomePerfil
    ) {
      this.tabelaLoad = false;
      this.editCache[id].edit = false;
      return;
    }

    this._usuarioService
      .atualizarUsuario(this.editCache[id].data)
      .pipe(
        takeUntil(this._destroySubscribes$),
        finalize(() => {
          this.tabelaLoad = false;
          this.editCache[id].edit = false;
        }),
      )
      .subscribe((result) => {
        if (result.success) {
          const index = this.usuarioLista.findIndex((item) => item.id === id);
          Object.assign(this.usuarioLista[index], this.editCache[id].data);
          if (result.messages.length > 0)
            this._notificao.create(
              result.messages[0].tipo,
              result.messages[0].titulo,
              result.messages[0].mensagem,
            );
        } else {
          this._notificao.error(this.i18n.t('ERRO'), `Ocorreu um erro ao atualizar ${this.editCache[id].data.nome}`, {
            nzDuration: 0,
          });
        }
      });
  }

  private updateEditCache(): void {
    this.usuarioLista.forEach((item) => {
      this.editCache[item.id] = {
        edit: false,
        data: { ...item },
      };
    });
  }

  onBtnAdicionar(): void {
    this.mostrarFormularioAdicionarUsuario = !this.mostrarFormularioAdicionarUsuario;
  }

  onResetarPesquisaPorNome(): void {
    this.searchValue = '';
    this.onPesquisarPorNome();
  }

  onPesquisarPorNome(): void {
    this.visible = false;
    this.usuarioLista = this.listOfDisplayData.filter((item: IUsuario) =>
      [item.nome, item.email, String(item.id)].some((v) =>
        v.toLowerCase().includes(this.searchValue.trim().toLowerCase()),
      ),
    );
  }

  ngOnDestroy() {
    this._destroySubscribes$.next();
    this._destroySubscribes$.complete();
  }
}
