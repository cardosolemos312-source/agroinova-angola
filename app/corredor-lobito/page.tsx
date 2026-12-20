import PainelInteligenciaCorredor from "@/components/corredor/PainelInteligenciaCorredor";
import ConhecaCorredorLobito from "@/components/corredor/ConhecaCorredorLobito";
import InformacaoEstruturanteCorredor from "@/components/corredor/InformacaoEstruturanteCorredor";
import MapaCorredorLobitoClient from "@/components/corredor/MapaCorredorLobitoClient";

export default function CorredorLobitoPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">

      <section
        className="relative text-white"
        style={{
          backgroundImage: "linear-gradient(rgba(5,46,22,0.76), rgba(5,46,22,0.82)), url('/imagens/BACK.jpeg')",
          backgroundSize: "120% auto",
          backgroundPosition: "center 35%",
          backgroundRepeat: "no-repeat"
        }}
      >
        <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-300">
            AGROINOVA ANGOLA · INTELIGÊNCIA TERRITORIAL
          </p>

          <h1 className="mt-4 text-4xl font-black tracking-tight md:text-6xl">
            Observatório do
            <span className="block text-green-300">
              Corredor do Lobito
            </span>
          </h1>
        </div>
      </section>

      <ConhecaCorredorLobito />
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8">
        <InformacaoEstruturanteCorredor />
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8">
        <PainelInteligenciaCorredor />
      </section>

      <section id="mapa" className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
          <MapaCorredorLobitoClient />
        </div>
      </section>

    </main>
  );
}