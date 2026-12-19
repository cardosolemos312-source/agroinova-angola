"use client";

import dynamic from "next/dynamic";

const MapaCorredorLobito = dynamic(
  () => import("./MapaCorredorLobito"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[480px] items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">
        A preparar o mapa territorial...
      </div>
    ),
  }
);

export default function MapaCorredorLobitoClient() {
  return <MapaCorredorLobito />;
}
