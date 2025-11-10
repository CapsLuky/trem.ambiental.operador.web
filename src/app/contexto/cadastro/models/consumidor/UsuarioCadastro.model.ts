import { IPerfil } from './IPerfil';

export class UsuarioCadastroModel {
  public nome: string;
  public email: string;
  public idValorPerfil: IPerfil | undefined;

  constructor(nome: string, email: string, idValorPerfil: IPerfil | undefined) {
    this.nome = nome;
    this.email = email;
    this.idValorPerfil = idValorPerfil;
  }
}
