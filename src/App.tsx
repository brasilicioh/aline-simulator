import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Credits } from "@pages/Credits";
import { MainPage } from "@pages/MainPage";

// cada simulador só é baixado quando a tela dele é aberta
const MRUSimulator = lazy(async () => {
  const { MRUSimulator } = await import("@mru/MRUSimulator");
  return { default: MRUSimulator };
});
const MUVSimulator = lazy(async () => {
  const { MUVSimulator } = await import("@muv/MUVSimulator");
  return { default: MUVSimulator };
});
const QLSimulator = lazy(async () => {
  const { QLSimulator } = await import("@ql/QLSimulator");
  return { default: QLSimulator };
});

export default function App() {
  return (
    <Suspense
      fallback={
        <p className="flex h-dvh items-center justify-center bg-[#0D1117] text-white">
          Carregando...
        </p>
      }
    >
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/credits" element={<Credits />} />
        <Route path="/mru" element={<MRUSimulator />} />
        <Route path="/muv" element={<MUVSimulator />} />
        <Route path="/ql" element={<QLSimulator />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
