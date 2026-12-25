import earth from "@assets/earth.jpeg";
import jupiter from "@assets/jupiter.png";
import mars from "@assets/mars.jpeg";
import mercury from "@assets/mercury.png";
import moon from "@assets/lunar.jpeg";
import neptune from "@assets/neptune.png";
import saturn from "@assets/saturn.png";
import sun from "@assets/sun.png";
import uranus from "@assets/uranus.png";
import venus from "@assets/venus.jpeg";

export type Body = {
  id: string;
  name: string;
  gravity: number; // m/s²
  background: string;
  note?: string;
};

const GAS_NOTE =
  "Não tem solo firme: g medido onde a pressão do gás é de 1 bar.";

export const EARTH: Body = {
  id: "earth",
  name: "Terra",
  gravity: 9.8,
  background: earth,
};

// gravidade na superfície, segundo as tabelas da NASA:
// https://nssdc.gsfc.nasa.gov/planetary/factsheet/
export const BODIES: Body[] = [
  EARTH,
  { id: "moon", name: "Lua", gravity: 1.6, background: moon },
  { id: "mercury", name: "Mercúrio", gravity: 3.7, background: mercury },
  { id: "venus", name: "Vênus", gravity: 8.9, background: venus },
  { id: "mars", name: "Marte", gravity: 3.7, background: mars },
  {
    id: "jupiter",
    name: "Júpiter",
    gravity: 23.1,
    background: jupiter,
    note: GAS_NOTE,
  },
  {
    id: "saturn",
    name: "Saturno",
    gravity: 9,
    background: saturn,
    note: GAS_NOTE,
  },
  {
    id: "uranus",
    name: "Urano",
    gravity: 8.7,
    background: uranus,
    note: GAS_NOTE,
  },
  {
    id: "neptune",
    name: "Netuno",
    gravity: 11,
    background: neptune,
    note: GAS_NOTE,
  },
  {
    id: "sun",
    name: "Sol",
    gravity: 274,
    background: sun,
    note: "Não tem solo firme: g medido na superfície visível.",
  },
];
