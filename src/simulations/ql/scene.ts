// o que a cena da queda livre mostra

import { roundUpNicely } from "../utils";

// altura da cena ao abrir a tela, em metros
export const SCENE_HEIGHT = 100;

// altura do topo da cena. ela só muda quando precisa: cresce se Aline passar do topo
// e se aproxima do chão se ela ficar baixa demais para a queda aparecer bem
export function fitScene(sceneHeight: number, height: number, gravity: number) {
  // altura negativa não tem como caber em cena nenhuma
  if (height < 0) return sceneHeight;

  const isGood = height <= sceneHeight && height >= sceneHeight / 4;

  // para subir, Aline precisa de espaço: a cena nunca fica menor que a inicial
  // e, quando muda, deixa uma folga acima dela
  if (gravity < 0)
    return Math.max(
      SCENE_HEIGHT,
      isGood ? sceneHeight : roundUpNicely(height * 1.1),
    );

  return isGood || height === 0 ? sceneHeight : roundUpNicely(height);
}

// altura em que os números param: o chão ou, com gravidade negativa, o topo da cena
export function getFinalHeight(gravity: number, sceneHeight: number) {
  return gravity < 0 ? sceneHeight : 0;
}

// altura em que Aline já saiu da tela, seja qual for o tamanho da janela
export function getExitHeight(sceneHeight: number) {
  return 3 * sceneHeight;
}

// motivo que impede o movimento (vazio quando está tudo certo)
export function verifyFall(
  initialHeight: number,
  gravity: number,
  sceneHeight: number,
) {
  if (gravity === 0)
    return "A gravidade não pode ser zero: Aline não sairia do lugar.";
  if (initialHeight < 0)
    return "A altura inicial não pode ser negativa: o chão fica em 0 m.";

  if (gravity > 0 && initialHeight === 0)
    return "Aline já está no chão. Aumente a altura inicial ou use gravidade negativa.";
  if (gravity < 0 && initialHeight >= sceneHeight)
    return "Aline já está na altura máxima. Diminua a altura inicial ou use gravidade positiva.";
  return "";
}
