export function isNullOrUndefined(value: any) {
  return value === null || value === undefined;
}

export function validarEmail(texto: string): boolean {
  let validRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;
  if (texto.match(validRegex)) {
    return true;
  }
  else {
    return false;
  }
}

export function validarNumero(valor: any): boolean{
  return !isNaN(parseFloat(valor)) && isFinite(valor);
}
