import { FiExternalLink } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const SIMULATORS = [
  { name: "Movimento Retilíneo Uniforme", path: "/mru" },
  { name: "Movimento Uniformemente Variado", path: "/muv" },
  { name: "Queda Livre", path: "/ql" },
];

export function MainPage() {
  const navigate = useNavigate();

  return (
    <div className="w-full h-dvh grid grid-cols-1 grid-rows-[35%_1fr] md:grid-cols-2 md:grid-rows-1 bg-[#0D1117]">
      <div className="relative w-full h-full bg-[url(./assets/aline.jpeg)] bg-cover bg-center bg-no-repeat">
        <div className="absolute inset-0 bg-linear-to-b md:bg-linear-to-r from-transparent via-transparent to-[#0D1117]" />
      </div>

      <div className="flex flex-col items-center justify-evenly bg-[#0D1117]">
        <h1 className="text-white border-white border-6 border-bs-gray-600 border-s-gray-600 flex items-center justify-center mt-6 py-2 w-[85%] bg-black">
          <p className="text-2xl md:text-4xl font-semibold text-center">
            ~$ Aline's Simulator
          </p>
          <p className="animate-[piscar-seco_1.5s_steps(1,end)_infinite] font-bold self-end">
            ___
          </p>
        </h1>

        <div className="flex w-full flex-1 flex-col justify-between items-center gap-5">
          <hr className="text-white w-[75%] mt-5 md:mt-10" />
          <div className="justify-between flex flex-col w-full items-center gap-5">
            {SIMULATORS.map(({ name, path }) => (
              <button
                key={path}
                type="button"
                onClick={() => {
                  void navigate(path);
                }}
                className="border-white border-double border-4 rounded-xl flex group items-center gap-1 justify-center w-[80%] h-15 font-semibold text-white cursor-pointer bg-black transition hover:scale-102 hover:bg-zinc-800 active:scale-98 active:bg-blue-900"
              >
                <p>{name}</p>
                <p className="invisible group-hover:visible animate-[piscar-seco_0.8s_steps(1,end)_infinite] font-bold self-center">
                  .
                </p>
              </button>
            ))}
          </div>
          <hr className="text-white w-[75%] mb-5 md:mb-10" />
        </div>

        <div className="flex flex-col items-center gap-1 pb-4">
          <a
            href="https://flask-web-development.github.io/2026-ppi-Minigames-Pokemon/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-xl px-4 py-1 text-sm text-gray-300 transition hover:bg-zinc-800 hover:text-white active:scale-95 active:bg-blue-900"
          >
            <span>
              Conheça também:{" "}
              <strong className="text-yellow-300">PokéNewTon</strong>
            </span>
            <FiExternalLink aria-hidden="true" />
          </a>
          <button
            type="button"
            className="rounded-xl px-5 py-2 text-white font-semibold text-xl cursor-pointer transition hover:bg-zinc-800 hover:text-blue-400 active:scale-95 active:bg-blue-900 active:text-white"
            onClick={() => {
              void navigate("/credits");
            }}
          >
            Créditos
          </button>
        </div>
      </div>
    </div>
  );
}
