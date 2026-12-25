import { FaGithub } from "react-icons/fa";
import { IoHomeOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

import bra from "@assets/bra.png";
import gui from "@assets/gui.png";
import jad from "@assets/jad.png";
import kai from "@assets/kai.png";
import tak from "@assets/tak.png";

const TEAM = [
  { name: "Kaio", photo: kai, github: "PC123456789N" },
  { name: "Jade", photo: jad, github: "JadeRaquel" },
  { name: "Guilherme", photo: gui, github: "G-Aleixo" },
  { name: "Brasilicio", photo: bra, github: "brasilicioh" },
  { name: "Talita", photo: tak, github: "TalitaKauane" },
];

export function Credits() {
  const navigate = useNavigate();

  return (
    <div className="bg-gray-800 flex flex-col gap-3 items-center min-h-dvh">
      <h1 className="text-white relative border-white border-6 border-bs-gray-600 border-s-gray-600 flex items-center justify-center mt-6 px-8 sm:px-12 py-2 w-[85%] bg-black">
        <p className="text-lg sm:text-4xl font-semibold text-center">
          ~$ The Gamers Republic
        </p>
        <p className="animate-[piscar-seco_1.5s_steps(1,end)_infinite] font-bold self-end">
          ___
        </p>
        <button
          type="button"
          title="Voltar ao Menu"
          aria-label="Voltar ao Menu"
          className="absolute right-1 text-white flex justify-center p-2 w-10 cursor-pointer rounded-xl transition hover:bg-blue-500 active:scale-95 active:bg-blue-950"
          onClick={() => {
            void navigate("/");
          }}
        >
          <IoHomeOutline className="size-4 sm:size-5" />
        </button>
      </h1>

      {/* duas fotos por linha no celular, três no tablet e todas juntas no computador */}
      <div className="flex flex-1 flex-wrap content-center justify-center gap-4 py-4 w-full">
        {TEAM.map(({ name, photo, github }) => (
          <a
            key={name}
            href={`https://github.com/${github}`}
            target="_blank"
            rel="noreferrer"
            className="w-[42%] md:w-[28%] lg:w-[17%] border-4 border-gray-600 bg-black text-center text-white transition hover:-translate-y-1 hover:border-blue-500 hover:bg-blue-900 active:translate-y-0 active:border-blue-300 active:bg-blue-950"
          >
            <img src={photo} alt="" className="aspect-square w-full" />
            <p className="pt-2 font-semibold lg:text-lg">Alien: {name}</p>
            <p className="flex items-center justify-center gap-1 pb-2 text-xs lg:text-sm text-gray-300">
              <FaGithub /> {github}
            </p>
          </a>
        ))}
      </div>
    </div>
  );
}
