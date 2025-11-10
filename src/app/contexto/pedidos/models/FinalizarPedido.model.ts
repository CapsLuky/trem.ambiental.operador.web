export class FinalizarPedidoModel {
  public IdPedido?: number;
  public PedidoStatus?: number;

  constructor(idPedido: number, pedidoStatus: number) {
    this.IdPedido = idPedido;
    this.PedidoStatus = pedidoStatus;
  }
}
