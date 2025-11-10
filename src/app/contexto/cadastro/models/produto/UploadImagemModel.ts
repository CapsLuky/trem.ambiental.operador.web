export class UploadImagemModel {
  public idProduto: number;
  public file: number[];


  constructor(idProduto: number, file: number[]){
    this.idProduto = idProduto;
    this.file = file;
  }
}
