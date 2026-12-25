// o que a cena da queda livre mostra

import { roundUpNicely } from "../utils";

// altura do topo da cena. ela só muda quando precisa: cresce se Aline passar do topo
// e se aproxima do chão se ela ficar baixa demais para a queda aparecer bem
export function fitScene(sceneHeight: number, height: number) {
  const isTooHigh = height > sceneHeight;
  const isTooLow = height < sceneHeight / 4;

  // altura inválida (zero ou negativa) não tem como caber em cena nenhuma
  if (height <= 0 || (!isTooHigh && !isTooLow)) return sceneHeight;
  return roundUpNicely(height);
}

// motivo que impede a queda (vazio quando está tudo certo)
export function verifyFall(initialHeight: number, gravity: number) {
  if (initialHeight <= 0)
    return "A altura inicial deve ser maior que zero: o chão fica em 0 m.";
  if (gravity <= 0)
    return "A gravidade deve ser maior que zero: sem ela, Aline não cairia.";
  return "";
}
