export class ReciclavelModel {
  nomeEn?: string;
  public nome: string;
  public ponto: number;
  public eficienciaEnergetica: number;
  public ativo: boolean;

  constructor(nome: string, ponto: number, eficienciaEnergetica: number, ativo: boolean) {
    this.nome = nome;
    this.ponto = ponto;
    this.eficienciaEnergetica = eficienciaEnergetica;
    this.ativo = ativo;
  }
}
