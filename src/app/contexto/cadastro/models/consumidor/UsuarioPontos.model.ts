export class UsuarioPontosModel {
  public idUsuario: number;
  public pontos: number;

  constructor(idUsuario: number, pontos: number) {
    this.idUsuario = idUsuario;
    this.pontos = pontos;
  }
}
