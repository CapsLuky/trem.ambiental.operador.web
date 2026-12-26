export class PesagemHistoricoModel {
  operacao?:string;
  id: number;
  idUsuarioOperador: number;
  idUsuarioCliente: number;
  idReciclavel: number;
  peso: number;
  ponto: number;
  cancelado: boolean

  constructor(id: number,
              idUsuarioOperador: number,
              idUsuarioCliente: number,
              idReciclavel: number,
              peso: number,
              ponto: number,
              cancelado: boolean) {

      this.id = id;
      this.idUsuarioOperador = idUsuarioOperador;
      this.idUsuarioCliente = idUsuarioCliente;
      this.idReciclavel = idReciclavel;
      this.peso = peso;
      this.ponto = ponto;
      this.cancelado = cancelado;
  }
}
