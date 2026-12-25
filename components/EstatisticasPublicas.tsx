"use client";

import { useEffect, useRef, useState } from "react";

type Estatisticas = {
  utilizadores: number;
  logins: number;
  utilizadoresUnicos: number;
  online: number;
  novosRegistos: number;
  empresas: number | null;
  fazendas: number | null;
  vendedores: number;
  produtos: number;
  visitantes: number;
  atualizadoEm: string;
};

const indicadores = [
  { chave: "utilizadores", titulo: "Utilizadores registados", cor: "#166534" },
  { chave: "logins", titulo: "Total de logins", cor: "#0f766e" },
  { chave: "utilizadoresUnicos", titulo: "Utilizadores únicos", cor: "#15803d" },
  { chave: "online", titulo: "Online agora", cor: "#16a34a" },
  { chave: "novosRegistos", titulo: "Novos registos · 30 dias", cor: "#0d9488" },
  { chave: "visitantes", titulo: "Visitantes", cor: "#0F766E" },
  { chave: "empresas", titulo: "Empresas registadas", cor: "#ca8a04" },
  { chave: "fazendas", titulo: "Fazendas registadas", cor: "#65a30d" },
  { chave: "vendedores", titulo: "Vendedores registados", cor: "#047857" },
  { chave: "produtos", titulo: "Produtos disponíveis", cor: "#15803d" },
] as const;

function Circulo({
  valor,
  titulo,
  cor,
}: {
  valor: number | null;
  titulo: string;
  cor: string;
}) {
  const [animado, setAnimado] = useState(0);

  useEffect(() => {
    if (valor === null) return;

    const alvo = valor;
    let inicio: number | null = null;
    const duracao = 1200;

    function animar(tempo: number) {
      if (inicio === null) inicio = tempo;

      const progresso = Math.min((tempo - inicio) / duracao, 1);
      const suavizado = 1 - Math.pow(1 - progresso, 3);

      setAnimado(Math.round(alvo * suavizado));

      if (progresso < 1) {
        requestAnimationFrame(animar);
      }
    }

    const frame = requestAnimationFrame(animar);
    return () => cancelAnimationFrame(frame);
  }, [valor]);

  const indisponivel = valor === null;

  return (
    <div className="flex min-w-0 flex-col items-center text-center">
      <div
        className="relative flex h-16 w-16 items-center justify-center rounded-full transition-all duration-500 hover:scale-105 sm:h-[72px] sm:w-[72px]"
        style={{
          background: `conic-gradient(${cor} 0deg, ${cor} 300deg, #E5E7EB 300deg)`,
          boxShadow: `0 3px 12px ${cor}30`,
        }}
      >
        <div className="flex h-[calc(100%-7px)] w-[calc(100%-7px)] items-center justify-center rounded-full bg-white">
          <span className="text-lg font-black tabular-nums text-slate-900">
            {indisponivel ? "\u2014" : animado.toLocaleString("pt-PT")}
          </span>
        </div>
      </div>

      {indisponivel && (
        <span className="mt-1 text-[8px] font-bold uppercase text-amber-700">
          Em estruturação
        </span>
      )}

      <p className="mt-2 max-w-36 text-xs font-bold leading-4 text-slate-700 sm:text-sm">
        {titulo}
      </p>
    </div>
  );
}

export default function EstatisticasPublicas() {
  const [dados, setDados] = useState<Estatisticas | null>(null);
  const visitaRegistada = useRef(false);

  useEffect(() => {
    let activo = true;

    async function carregar() {
      try {
        const resposta = await fetch("/api/estatisticas", {
          cache: "no-store",
        });

        if (!resposta.ok) {
          throw new Error("Falha ao obter estatísticas.");
        }

        const resultado: Estatisticas = await resposta.json();

        if (activo) setDados(resultado);
      } catch (erro) {
        console.error("Estatísticas AGROINOVA:", erro);
      }
    }

    async function iniciar() {
      try {
        await fetch("/api/estatisticas/visita", {
          method: "POST",
          cache: "no-store",
        });
      } catch (erro) {
        console.error("Registo de visitante AGROINOVA:", erro);
      }

      await carregar();
    }

    if (!visitaRegistada.current) {
      visitaRegistada.current = true;
      void iniciar();
    } else {
      void carregar();
    }

    const intervalo = window.setInterval(carregar, 60_000);

    return () => {
      activo = false;
      window.clearInterval(intervalo);
    };
  }, []);

  return (
    <section
      aria-labelledby="estatisticas-agroinova"
      className="relative overflow-hidden border-b border-green-100 bg-gradient-to-b from-white via-green-50/60 to-white py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-green-700 sm:text-sm">
            AGROINOVA ANGOLA · Indicadores da plataforma
          </p>

          <h2
            id="estatisticas-agroinova"
            className="mt-3 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl"
          >
            Uma plataforma em crescimento
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
            Indicadores actualizados automaticamente a partir dos registos
            da AGROINOVA ANGOLA.
          </p>
        </div>

        <div className="grid grid-cols-2 justify-items-center gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-5">
          {indicadores.map((item) => (
            <Circulo
              key={item.chave}
              titulo={item.titulo}
              cor={item.cor}
              valor={dados ? dados[item.chave] : null}
            />
          ))}
        </div>

        <p className="mt-10 text-center text-xs text-slate-500">
          {dados
            ? `Última actualização: ${new Date(dados.atualizadoEm).toLocaleString("pt-PT")}`
            : "A carregar indicadores da plataforma…"}
        </p>
      </div>
    </section>
  );
}