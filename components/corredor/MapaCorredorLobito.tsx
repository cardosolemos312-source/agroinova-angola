"use client";

import "leaflet/dist/leaflet.css";

import { useEffect, useMemo, useState } from "react";
import {
  GeoJSON,
  MapContainer,
  TileLayer,
  Polyline,
  Marker,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import type { Feature, FeatureCollection } from "geojson";

const PROVINCIAS = [
  "benguela",
  "huambo",
  "bie",
  "moxico",
  "moxico leste",
];

const normalizar = (valor: string) => {
  const normalizado = valor.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  // Corrige a codificaÃ§Ã£o antiga "BiÃƒÂ©" para "bie".
  return normalizado === "biae" ? "bie" : normalizado;
};

function AjustarMapa({ dados }: { dados: FeatureCollection }) {
  const mapa = useMap();

  useEffect(() => {
    const atualizar = () => {
      mapa.invalidateSize({ pan: false });

      const limites = L.geoJSON(dados).getBounds();

      if (limites.isValid()) {
        mapa.fitBounds(limites, {
          padding: [35, 35],
          maxZoom: 6,
        });
      }
    };

    const temporizador = window.setTimeout(atualizar, 400);

    return () => window.clearTimeout(temporizador);
  }, [dados, mapa]);

  return null;
}

type CoordenadaFerroviaria = [number, number];

function distanciaFerroviaria(
  a: CoordenadaFerroviaria,
  b: CoordenadaFerroviaria
) {
  const raio = 6371;
  const lat1 = a[1] * Math.PI / 180;
  const lat2 = b[1] * Math.PI / 180;
  const dLat = lat2 - lat1;
  const dLon = (b[0] - a[0]) * Math.PI / 180;

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) *
    Math.sin(dLon / 2) ** 2;

  return 2 * raio * Math.asin(Math.sqrt(h));
}

function construirRotaFerroviaria(
  dados: FeatureCollection | null
): [number, number][] {
  if (!dados) return [];

  type No = {
    coordenada: CoordenadaFerroviaria;
    vizinhos: Map<string, number>;
  };

  const grafo = new Map<string, No>();

  const chave = (p: CoordenadaFerroviaria) =>
    `${p[0].toFixed(6)},${p[1].toFixed(6)}`;

  const garantirNo = (p: CoordenadaFerroviaria) => {
    const id = chave(p);

    if (!grafo.has(id)) {
      grafo.set(id, {
        coordenada: p,
        vizinhos: new Map(),
      });
    }

    return id;
  };

  for (const feature of dados.features) {
    const geometria = feature.geometry;
    if (!geometria) continue;

    let linhas: CoordenadaFerroviaria[][] = [];

    if (geometria.type === "MultiLineString") {
      linhas = geometria.coordinates as CoordenadaFerroviaria[][];
    } else if (geometria.type === "LineString") {
      linhas = [geometria.coordinates as CoordenadaFerroviaria[]];
    }

    for (const linha of linhas) {
      for (let i = 0; i < linha.length - 1; i++) {
        const a = linha[i];
        const b = linha[i + 1];

        const idA = garantirNo(a);
        const idB = garantirNo(b);

        if (idA === idB) continue;

        const peso = distanciaFerroviaria(a, b);

        const noA = grafo.get(idA)!;
        const noB = grafo.get(idB)!;

        const anteriorA = noA.vizinhos.get(idB);
        const anteriorB = noB.vizinhos.get(idA);

        if (anteriorA === undefined || peso < anteriorA) {
          noA.vizinhos.set(idB, peso);
          noB.vizinhos.set(idA, peso);
        }
      }
    }
  }

  if (grafo.size === 0) return [];

  const encontrarMaisProximo = (alvo: CoordenadaFerroviaria) => {
    let melhor = "";
    let menor = Infinity;

    for (const [id, no] of grafo) {
      const distancia = distanciaFerroviaria(alvo, no.coordenada);

      if (distancia < menor) {
        menor = distancia;
        melhor = id;
      }
    }

    return melhor;
  };

  // Coordenadas das estações terminais existentes no GeoJSON.
  const inicio = encontrarMaisProximo([13.55239, -12.33953]);
  const fim = encontrarMaisProximo([22.22639, -10.70491]);

  if (!inicio || !fim) return [];

  // Fila de prioridade para calcular o caminho de menor distância.
  const fila: [number, string][] = [];

  const inserir = (item: [number, string]) => {
    fila.push(item);
    let i = fila.length - 1;

    while (i > 0) {
      const pai = Math.floor((i - 1) / 2);
      if (fila[pai][0] <= fila[i][0]) break;

      [fila[pai], fila[i]] = [fila[i], fila[pai]];
      i = pai;
    }
  };

  const retirar = (): [number, string] | undefined => {
    if (!fila.length) return undefined;

    const primeiro = fila[0];
    const ultimo = fila.pop()!;

    if (fila.length) {
      fila[0] = ultimo;
      let i = 0;

      while (true) {
        const esq = i * 2 + 1;
        const dir = esq + 1;
        let menor = i;

        if (esq < fila.length && fila[esq][0] < fila[menor][0]) {
          menor = esq;
        }

        if (dir < fila.length && fila[dir][0] < fila[menor][0]) {
          menor = dir;
        }

        if (menor === i) break;

        [fila[i], fila[menor]] = [fila[menor], fila[i]];
        i = menor;
      }
    }

    return primeiro;
  };

  const distancias = new Map<string, number>([[inicio, 0]]);
  const anteriores = new Map<string, string>();

  inserir([0, inicio]);

  while (fila.length) {
    const atual = retirar()!;
    const [custo, id] = atual;

    if (custo !== distancias.get(id)) continue;
    if (id === fim) break;

    const no = grafo.get(id);
    if (!no) continue;

    for (const [vizinho, peso] of no.vizinhos) {
      const novoCusto = custo + peso;

      if (novoCusto < (distancias.get(vizinho) ?? Infinity)) {
        distancias.set(vizinho, novoCusto);
        anteriores.set(vizinho, id);
        inserir([novoCusto, vizinho]);
      }
    }
  }

  if (!distancias.has(fim)) return [];

  const caminho: CoordenadaFerroviaria[] = [];
  let atual: string | undefined = fim;

  while (atual) {
    const no = grafo.get(atual);
    if (!no) return [];

    caminho.push(no.coordenada);

    if (atual === inicio) break;
    atual = anteriores.get(atual);
  }

  if (chave(caminho[caminho.length - 1]) !== inicio) return [];

  caminho.reverse();

  // Leaflet recebe [latitude, longitude].
  return caminho.map(([longitude, latitude]) => [
    latitude,
    longitude,
  ]);
}

function comprimentoRota(pontos: [number, number][]) {
  let total = 0;

  for (let i = 0; i < pontos.length - 1; i++) {
    total += distanciaFerroviaria(
      [pontos[i][1], pontos[i][0]],
      [pontos[i + 1][1], pontos[i + 1][0]]
    );
  }

  return total;
}

function posicaoNaRota(
  pontos: [number, number][],
  distancia: number
): [number, number] | null {
  if (!pontos.length) return null;
  if (distancia <= 0) return pontos[0];

  let acumulada = 0;

  for (let i = 0; i < pontos.length - 1; i++) {
    const a = pontos[i];
    const b = pontos[i + 1];

    const segmento = distanciaFerroviaria(
      [a[1], a[0]],
      [b[1], b[0]]
    );

    if (acumulada + segmento >= distancia) {
      const fracao = segmento > 0
        ? (distancia - acumulada) / segmento
        : 0;

      return [
        a[0] + (b[0] - a[0]) * fracao,
        a[1] + (b[1] - a[1]) * fracao,
      ];
    }

    acumulada += segmento;
  }

  return pontos[pontos.length - 1];
}
export default function MapaCorredorLobito() {
  const [dados, setDados] = useState<FeatureCollection | null>(null);
  const [ferrovia, setFerrovia] = useState<FeatureCollection | null>(null);
  const [estacoes, setEstacoes] = useState<FeatureCollection | null>(null);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  const [simulacaoAtiva, setSimulacaoAtiva] = useState(false);
  const [segundosSimulados, setSegundosSimulados] = useState(0);

  const rota = useMemo(
    () => construirRotaFerroviaria(ferrovia),
    [ferrovia]
  );

  const distanciaTotal = useMemo(
    () => comprimentoRota(rota),
    [rota]
  );

  // Um segundo real representa um minuto simulado.
  const distanciaCarga = Math.min(
    distanciaTotal,
    segundosSimulados
  );

  const distanciaPassageiros = Math.min(
    distanciaTotal,
    segundosSimulados * (80 / 60)
  );

  const posicaoCarga = useMemo(
    () => posicaoNaRota(rota, distanciaCarga),
    [rota, distanciaCarga]
  );

  const posicaoPassageiros = useMemo(
    () => posicaoNaRota(
      rota,
      distanciaTotal - distanciaPassageiros
    ),
    [rota, distanciaTotal, distanciaPassageiros]
  );

  useEffect(() => {
    if (!simulacaoAtiva || !distanciaTotal) return;

    const temporizador = window.setInterval(() => {
      setSegundosSimulados((valor) => {
        const seguinte = valor + 1;

        if (seguinte * (80 / 60) >= distanciaTotal) {
          setSimulacaoAtiva(false);
        }

        return seguinte;
      });
    }, 1000);

    return () => window.clearInterval(temporizador);
  }, [simulacaoAtiva, distanciaTotal]);

  const iconeComboioCarga = useMemo(
    () => L.divIcon({
      className: "",
      html: '<div style="background:#166534;border:3px solid white;border-radius:50%;width:38px;height:38px;display:flex;align-items:center;justify-content:center;color:white;font-size:21px;box-shadow:0 2px 8px #0008">🚆</div>',
      iconSize: [38, 38],
      iconAnchor: [19, 19],
    }),
    []
  );

  const iconeComboioPassageiros = useMemo(
    () => L.divIcon({
      className: "",
      html: '<div style="background:#1d4ed8;border:3px solid white;border-radius:50%;width:38px;height:38px;display:flex;align-items:center;justify-content:center;color:white;font-size:21px;box-shadow:0 2px 8px #0008">🚆</div>',
      iconSize: [38, 38],
      iconAnchor: [19, 19],
    }),
    []
  );

  useEffect(() => {
    let activo = true;

    async function carregarMapa() {
      try {
        const resposta = await fetch("/Angola_Provincias.geojson");

        if (!resposta.ok) {
          throw new Error("NÃ£o foi possÃ­vel carregar as provÃ­ncias.");
        }

        const geojson = await resposta.json() as FeatureCollection;

        if (!Array.isArray(geojson.features)) {
          throw new Error("O ficheiro de provÃ­ncias Ã© invÃ¡lido.");
        }

        const features = geojson.features.filter((feature: Feature) => {
          const nome = feature.properties?.PROVINCIA;
          return typeof nome === "string" &&
            PROVINCIAS.includes(normalizar(nome));
        });

        if (features.length !== 5) {
          throw new Error(
            `Foram encontradas ${features.length} das 5 provÃ­ncias.`
          );
        }

        if (activo) {
          setDados({ ...geojson, features });
        }

        try {
          const respostaFerrovia = await fetch(
            "/Corredor_Ferroviario.geojson"
          );

          if (respostaFerrovia.ok) {
            const dadosFerroviarios =
              await respostaFerrovia.json() as FeatureCollection;

            if (activo && Array.isArray(dadosFerroviarios.features)) {
              setFerrovia(dadosFerroviarios);
            }
          }
        } catch {
          console.warn("NÃ£o foi possÃ­vel carregar a camada ferroviÃ¡ria.");
        }

        try {
          const respostaEstacoes = await fetch(
            "/Corredor_Estacoes.geojson"
          );

          if (respostaEstacoes.ok) {
            const dadosEstacoes =
              await respostaEstacoes.json() as FeatureCollection;

            if (activo && Array.isArray(dadosEstacoes.features)) {
              setEstacoes(dadosEstacoes);
            }
          } else {
            console.warn("NÃ£o foi possÃ­vel carregar as estaÃ§Ãµes.");
          }
        } catch {
          console.warn("Erro ao carregar o GeoJSON das estaÃ§Ãµes.");
        }
      } catch (error) {
        if (activo) {
          setErro(
            error instanceof Error
              ? error.message
              : "Erro ao carregar o mapa."
          );
        }
      } finally {
        if (activo) setCarregando(false);
      }
    }

    void carregarMapa();

    return () => {
      activo = false;
    };
  }, []);

  const estiloLimites = useMemo(() => ({
    color: "#ffffff",
    weight: 5,
    opacity: 1,
    fillOpacity: 0,
  }), []);

  const estiloProvincias = useMemo(() => ({
    color: "#14532d",
    weight: 2.5,
    opacity: 1,
    fillColor: "#22c55e",
    fillOpacity: 0.16,
  }), []);

  const aoAdicionarProvincia = (
    feature: Feature,
    camada: L.Layer
  ) => {
    const nome = feature.properties?.PROVINCIA;

    if (typeof nome === "string" && camada instanceof L.Path) {
      camada.bindTooltip(nome, {
        permanent: true,
        direction: "center",
        className: "corredor-lobito-tooltip",
        opacity: 0.95,
      });
    }
  };

    const aoAdicionarEstacao = (
    feature: Feature,
    camada: L.Layer
  ) => {
    if (feature.geometry?.type !== "Point") return;

    const nome = feature.properties?.nome;
    const provincia = feature.properties?.provincia;
    const categoria = feature.properties?.categoria;
    const pk = feature.properties?.pk_oficial;
    const osmRef = feature.properties?.osm_ref;
    const fonte = feature.properties?.fonte;

    if (typeof nome !== "string") return;

    const escapar = (valor: unknown) =>
      String(valor ?? "NÃ£o disponÃ­vel").replace(
        /[&<>"']/g,
        (caractere) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;",
          })[caractere] ?? caractere
      );

    const pkValido =
      typeof pk === "number" && Number.isFinite(pk);

    const pkFormatado = pkValido
      ? `${pk.toLocaleString("pt-PT", {
          minimumFractionDigits: 3,
          maximumFractionDigits: 3,
        })} km`
      : "NÃ£o confirmado";

    const eCorrespondenciaPorConfirmar = false;

    camada.bindTooltip(
      `${escapar(nome)} Â· ${
        eCorrespondenciaPorConfirmar
          ? "PK por confirmar"
          : `PK ${pkFormatado}`
      }`,
      {
      direction: "top",
      sticky: true,
    });

    camada.bindPopup(`
      <div style="min-width:220px; line-height:1.6">
        <strong style="font-size:15px">
          ${escapar(nome)}
        </strong>

        <hr style="margin:7px 0;border-color:#d1d5db" />

        <div><strong>ProvÃ­ncia:</strong> ${escapar(provincia)}</div>
        <div><strong>Categoria:</strong> ${escapar(categoria)}</div>
        <div><strong>PK:</strong> ${pkFormatado}</div>

        ${
          eCorrespondenciaPorConfirmar
            ? `<div style="margin-top:8px;padding:7px;background:#fff7ed;color:#9a3412;border-radius:5px">
                CorrespondÃªncia com a designaÃ§Ã£o oficial Kubal por confirmar.
              </div>`
            : ""
        }

        <hr style="margin:7px 0;border-color:#d1d5db" />

        <div><strong>ReferÃªncia:</strong> ${escapar(osmRef)}</div>
        <div><strong>Fonte:</strong> ${escapar(fonte)}</div>
      </div>
    `);
  };
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-5">
        <div>
          <h3 className="text-lg font-black text-slate-900">
            Mapa territorial e ferroviÃ¡rio do Corredor do Lobito
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Limites provinciais, imagem de satÃ©lite e infraestrutura ferroviÃ¡ria.
          </p>
        </div>

        <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-800">
          5 provÃ­ncias
        </span>
      </div>

      {carregando ? (
        <div className="flex h-[520px] items-center justify-center text-sm text-slate-500">
          A carregar os dados geogrÃ¡ficos...
        </div>
      ) : erro ? (
        <div className="flex min-h-64 items-center justify-center p-8 text-center text-sm text-red-700">
          {erro}
        </div>
      ) : dados ? (
        <>
          <div className="border-b border-slate-200 bg-slate-50 p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="font-black text-slate-900">
                  AGROINOVA RailTrack
                </h4>
                <p className="text-xs text-red-700 font-bold">
                  SIMULAÇÃO — GPS REAL NÃO DISPONÍVEL
                </p>
              </div>

              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                {rota.length > 1
                  ? "Rota ferroviária calculada"
                  : "A calcular rota..."}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-green-200 bg-white p-3">
                <p className="font-black text-green-800">
                  AGRO-CARGA 01
                </p>
                <p className="text-xs text-slate-600">
                  Lobito → Luau · 60 km/h simulados
                </p>
                <p className="mt-1 text-sm font-bold text-slate-800">
                  Percorridos: {distanciaCarga.toFixed(1)} km
                </p>
              </div>

              <div className="rounded-xl border border-blue-200 bg-white p-3">
                <p className="font-black text-blue-800">
                  AGRO-PASSAGEIROS 02
                </p>
                <p className="text-xs text-slate-600">
                  Luau → Lobito · 80 km/h simulados
                </p>
                <p className="mt-1 text-sm font-bold text-slate-800">
                  Percorridos: {distanciaPassageiros.toFixed(1)} km
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={rota.length < 2}
                onClick={() => {
                  setSegundosSimulados(0);
                  setSimulacaoAtiva(true);
                }}
                className="rounded-lg bg-green-800 px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
              >
                Iniciar / Reiniciar
              </button>

              <button
                type="button"
                onClick={() => setSimulacaoAtiva(false)}
                className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-bold text-white"
              >
                Pausar
              </button>

              <button
                type="button"
                disabled={
                  rota.length < 2 ||
                  segundosSimulados * (80 / 60) >= distanciaTotal
                }
                onClick={() => setSimulacaoAtiva(true)}
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
              >
                Retomar
              </button>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Tempo acelerado: 1 segundo real equivale a 1 minuto
              simulado. A posição segue a geometria ferroviária
              cartografada e não representa localização GPS.
            </p>
          </div>

          <MapContainer
            center={[-12.5, 18.5]}
            zoom={5}
            scrollWheelZoom={true}
            style={{
              height: "520px",
              width: "100%",
              background: "#e8eee9",
            }}
          >
            <TileLayer
              attribution='Tiles &copy; Esri'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              maxZoom={18}
            />

            {rota.length > 1 && (
              <Polyline
                positions={rota}
                pathOptions={{
                  color: "#facc15",
                  weight: 5,
                  opacity: 0.85,
                  dashArray: "8 8",
                }}
              />
            )}

            {posicaoCarga && (
              <Marker
                position={posicaoCarga}
                icon={iconeComboioCarga}
                zIndexOffset={1000}
              >
                <></>
              </Marker>
            )}

            {posicaoPassageiros && (
              <Marker
                position={posicaoPassageiros}
                icon={iconeComboioPassageiros}
                zIndexOffset={1000}
              >
                <></>
              </Marker>
            )}

            <GeoJSON
              data={dados}
              style={() => estiloLimites}
            />

            <GeoJSON
              data={dados}
              style={() => estiloProvincias}
              onEachFeature={aoAdicionarProvincia}
            />

            {ferrovia && (
              <GeoJSON
  data={ferrovia}
  style={() => ({
    color: "#e11d48",
    weight: 4,
    opacity: 1,
    lineCap: "round",
    lineJoin: "round",
  })}
/>
            )}

            {estacoes && (
              <GeoJSON
                data={estacoes}
                pointToLayer={(_feature, latlng) =>
                  L.circleMarker(latlng, {
                    radius: 8,
                    color: "#ffffff",
                    weight: 2,
                    fillColor: "#e11d48",
                    fillOpacity: 1,
                  })
                }
                onEachFeature={aoAdicionarEstacao}
              />
            )}

            <AjustarMapa dados={dados} />
          </MapContainer>

          <div className="flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-200 p-5 text-sm text-slate-700">
            <span className="flex items-center gap-2">
              <span className="h-3 w-5 border-2 border-green-800 bg-green-500/30" />
              Limites provinciais
            </span>

            <span className="flex items-center gap-2">
              <span className="h-1 w-6 bg-red-500" />
              Ferrovia cartografada
            </span>

            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border-2 border-white bg-red-600" />
              EstaÃ§Ãµes principais identificadas
            </span>

            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-green-500/40" />
              Ãrea provincial
            </span>
          </div>

          <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            Fonte dos limites: GeoJSON provincial da AGROINOVA.
            Dados ferroviÃ¡rios: Â© OpenStreetMap contributors.
            Os nomes provinciais sÃ£o apresentados permanentemente;
            passe sobre os pontos vermelhos para consultar as estaÃ§Ãµes.
          </div>
        </>
      ) : null}
    </div>
  );
}
