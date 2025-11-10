import { IPerfil } from './IPerfil';
export interface IUsuario {
  id: number;
  nome: string;
  email: string;
  perfil: IPerfil;
  ativo: boolean;
}
