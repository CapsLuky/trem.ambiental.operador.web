import { IProdutoTipo } from './IProdutoTipo';

export class ProdutoModel {
  nomeEn?: string;
  descricaoEn?: string;
  public id: number;
  public nome: string;
  public descricao: string;
  public ativo: boolean;
  public valorPontos: number;
  public validade: number;
  public tipo: number | undefined;
  public quantidadeEstoque: number;
  public quantidadeEstoqueBaixo: number;

  constructor(id: number, nome: string, descricao: string, ativo: boolean, valorPontos: number, validade: number, tipo: number | undefined, quantidadeEstoque: number, quantidadeEstoqueBaixo:number){
    this.id = id;
    this.nome = nome;
    this.descricao = descricao;
    this.ativo = ativo;
    this.valorPontos = valorPontos;
    this.validade = validade;
    this.tipo = tipo;
    this.quantidadeEstoque = quantidadeEstoque;
    this.quantidadeEstoqueBaixo = quantidadeEstoqueBaixo;
  }
}
