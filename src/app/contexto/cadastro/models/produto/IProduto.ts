import { IProdutoTipo } from './IProdutoTipo';

export interface IProduto {
  nomeEn?: string;
  descricaoEn?: string;
  id: number;
  nome: string;
  descricao: string;
  ativo: boolean;
  valorPontos: number;
  validade: number;
  tipo: IProdutoTipo;
  quantidadeEstoque: number;
  quantidadeEstoqueBaixo: number;
  dataCadastro: string;
  imagem: string;
}
