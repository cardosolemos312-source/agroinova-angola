import Link from "next/link";
import MapaCorredorLobitoClient from "@/components/corredor/MapaCorredorLobitoClient";

const provincias = [
  {
    nome: "Benguela",
    slug: "benguela",
    funcao: "Porto, logística e ligação aos mercados",
    descricao:
      "Território estratégico para operações portuárias, circulação de mercadorias, armazenagem e ligação entre produção agrícola e mercados.",
  },
  {
    nome: "Huambo",
    slug: "huambo",
    funcao: "Produção agrícola e transformação",
    descricao:
      "Região com potencial para produção de cereais, leguminosas, horticultura, agroindústria e organização de cadeias de abastecimento.",
  },
  {
    nome: "Bié",
    slug: "bie",
    funcao: "Produção e abastecimento agrícola",
    descricao:
      "Território relevante para a produção agropecuária, recolha, conservação e circulação de produtos agrícolas.",
  },
  {
    nome: "Moxico",
    slug: "moxico",
    funcao: "Integração territorial e produção",
    descricao:
      "Área de interesse para a análise da produção, conectividade, oportunidades económicas e desenvolvimento das cadeias de valor.",
  },
  {
    nome: "Moxico Leste",
    slug: "moxico-leste",
    funcao: "Ligação regional e oportunidades",
    descricao:
      "Território importante para acompanhar a integração regional, as oportunidades agrícolas e as ligações transfronteiriças.",
  },
];

const modulos = [
  {
    titulo: "Mapa territorial",
    descricao:
      "Visualização geográfica das cinco províncias e dos elementos territoriais relevantes para o corredor.",
    href: "/mapa",
    acao: "Explorar mapa",
  },
  {
    titulo: "Dados agropecuários",
    descricao:
      "Consultar indicadores, levantamentos provinciais, campanhas agrícolas e informação estatística publicada.",
    href: "/dados",
    acao: "Consultar dados",
  },
  {
    titulo: "Mercado agropecuário",
    descricao:
      "Acompanhar produtos, produtores e oportunidades comerciais registadas na plataforma.",
    href: "/mercado",
    acao: "Explorar mercado",
  },
  {
    titulo: "Directório agropecuário",
    descricao:
      "Consultar fazendas, explorações, agentes e organizações registados no directório.",
    href: "/directorio",
    acao: "Abrir directório",
  },
  {
    titulo: "Investigação e conhecimento",
    descricao:
      "Aceder a estudos, publicações e conhecimento científico relacionado com a agricultura.",
    href: "/investigacao",
    acao: "Consultar investigação",
  },
  {
    titulo: "Notícias agropecuárias",
    descricao:
      "Acompanhar informação e acontecimentos relevantes para o desenvolvimento agropecuário.",
    href: "/noticias",
    acao: "Ler notícias",
  },
];

const areas = [
  {
    numero: "01",
    titulo: "Logística e infraestruturas",
    descricao:
      "Acompanhar a conectividade ferroviária e rodoviária, instalações de armazenagem, centros de recolha, conservação e escoamento da produção.",
  },
  {
    numero: "02",
    titulo: "Produção e cadeias de valor",
    descricao:
      "Identificar culturas, zonas de produção, épocas agrícolas, necessidades de abastecimento e oportunidades de integração entre produtores e compradores.",
  },
  {
    numero: "03",
    titulo: "Agroindústria e transformação",
    descricao:
      "Acompanhar oportunidades de processamento, conservação, embalagem, armazenamento e valorização dos produtos agrícolas.",
  },
  {
    numero: "04",
    titulo: "Investimento e oportunidades",
    descricao:
      "Organizar informação sobre oportunidades de investimento, iniciativas empresariais, projectos e necessidades territoriais.",
  },
];

export default function CorredorLobitoPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <section className="relative overflow-hidden bg-gradient-to-br from-green-950 via-green-900 to-emerald-800 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full border-[35px] border-white" />
          <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full border-[35px] border-white" />
        </div>

        <div className="relative mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <div className="mb-6 inline-flex rounded-full border border-green-300/30 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-green-100">
            AGROINOVA ANGOLA · INTELIGÊNCIA TERRITORIAL
          </div>

          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-green-300">
            Agricultura · Logística · Desenvolvimento
          </p>

          <h1 className="max-w-4xl text-4xl font-black leading-tight tracking-tight md:text-6xl">
            Observatório do
            <span className="block text-green-300">
              Corredor do Lobito
            </span>
          </h1>

          <p className="mt-7 max-w-3xl text-base leading-8 text-green-50 md:text-lg">
            Uma plataforma de inteligência territorial para acompanhar a
            relação entre produção agropecuária, infraestruturas logísticas,
            agroindústria, mercados e oportunidades de investimento ao longo
            do eixo do Corredor do Lobito.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="#territorio"
              className="rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-green-950 transition hover:bg-green-50"
            >
              Explorar território
            </a>
            <Link
              href="/dados"
              className="rounded-xl border border-white/40 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Consultar dados agropecuários
            </Link>
          </div>

          <div className="mt-14 grid gap-4 border-t border-white/20 pt-8 sm:grid-cols-3">
            <div>
              <p className="text-3xl font-black text-white">5</p>
              <p className="mt-1 text-sm text-green-100">
                Províncias abrangidas pelo observatório
              </p>
            </div>
            <div>
              <p className="text-3xl font-black text-white">1</p>
              <p className="mt-1 text-sm text-green-100">
                Plataforma integrada de inteligência territorial
              </p>
            </div>
            <div>
              <p className="text-3xl font-black text-white">Angola</p>
              <p className="mt-1 text-sm text-green-100">
                Desenvolvimento agropecuário e integração regional
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="trafego-ferroviario" className="border-b border-slate-200 bg-white">
  <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">

    <div className="max-w-3xl">
      <p className="text-sm font-bold uppercase tracking-widest text-green-700">
        Observatório ferroviário · AGROINOVA
      </p>
      <h2 className="mt-3 text-3xl font-black text-slate-900 md:text-4xl">
        Quilometragem e tráfego do Corredor do Lobito
      </h2>
      <p className="mt-5 leading-8 text-slate-600">
        Indicadores ferroviários, pontos quilométricos oficiais e evolução
        do transporte de passageiros e mercadorias em Angola.
      </p>
    </div>

    <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <article className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Extensão da linha
        </p>
        <p className="mt-2 text-3xl font-black text-green-800">1.289 km</p>
        <p className="mt-2 text-xs text-slate-500">Lobito–Luau · CFB</p>
      </article>

      <article className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Passageiros em 2025
        </p>
        <p className="mt-2 text-3xl font-black text-slate-900">1,611 M</p>
        <p className="mt-2 text-xs text-slate-500">CFB · ano completo</p>
      </article>

      <article className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Carga LAR em 2025
        </p>
        <p className="mt-2 text-3xl font-black text-slate-900">265 mil t</p>
        <p className="mt-2 text-xs text-slate-500">Operação de mercadorias</p>
      </article>

      <article className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Meta LAR para 2026
        </p>
        <p className="mt-2 text-3xl font-black text-amber-700">400 mil t</p>
        <p className="mt-2 text-xs text-slate-500">Previsão anual, não resultado</p>
      </article>
    </div>

    <div className="mt-10 grid gap-8 lg:grid-cols-2">

      <article className="rounded-2xl border border-slate-200 p-6">
        <h3 className="text-xl font-black text-slate-900">
          Evolução da carga transportada pela LAR
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Toneladas transportadas desde o início da operação em 2024.
        </p>

        <div className="mt-7 space-y-6">
          {[
            { ano: "2024 · Realizado", valor: "96.000 t", largura: "24%", cor: "bg-green-400" },
            { ano: "2025 · Realizado", valor: "265.000 t", largura: "66.25%", cor: "bg-green-600" },
            { ano: "2026 · Meta anunciada", valor: "400.000 t", largura: "100%", cor: "bg-amber-500" }
          ].map((item) => (
            <div key={item.ano}>
              <div className="mb-2 flex justify-between gap-3 text-sm">
                <span className="font-semibold text-slate-700">{item.ano}</span>
                <strong className="text-slate-900">{item.valor}</strong>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${item.cor}`}
                  style={{ width: item.largura }}
                />
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-xs leading-6 text-slate-500">
          A meta de 2026 é uma previsão divulgada pela LAR. Não deve ser
          interpretada como volume já realizado.
        </p>
      </article>

      <article className="rounded-2xl border border-slate-200 p-6">
        <h3 className="text-xl font-black text-slate-900">
          Passageiros transportados pelo CFB
        </h3>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Evolução do transporte de passageiros, em milhares.
        </p>

        <div className="mt-7 space-y-6">
          {[
            { ano: "2024 · Realizado", valor: "1.276 mil", largura: "79.2%" },
            { ano: "2025 · Realizado", valor: "1.611 mil", largura: "100%" },
            { ano: "2026 · Janeiro–Setembro", valor: "978 mil", largura: "60.7%" }
          ].map((item) => (
            <div key={item.ano}>
              <div className="mb-2 flex justify-between gap-3 text-sm">
                <span className="font-semibold text-slate-700">{item.ano}</span>
                <strong className="text-slate-900">{item.valor}</strong>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-600"
                  style={{ width: item.largura }}
                />
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-xs leading-6 text-slate-500">
          O valor de 2026 cobre apenas Janeiro a Setembro e não é
          directamente comparável com os anos completos.
        </p>
      </article>
    </div>

    <article className="mt-8 rounded-2xl border border-slate-200 p-6">
      <h3 className="text-xl font-black text-slate-900">
        Pontos quilométricos oficiais
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-500">
        Referências do percurso ferroviário apresentadas pelo Ministério
        dos Transportes em Julho de 2025.
      </p>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[500px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
              <th className="px-3 py-3">Localidade</th>
              <th className="px-3 py-3">Ponto quilométrico</th>
              <th className="px-3 py-3">Referência</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Lobito", "0,000 km", "Início"],
              ["Bimbas", "41,050 km", "Ramal"],
              ["Kubal", "151,480 km", "Percurso principal"],
              ["Huambo", "372,660 km", "Percurso principal"],
              ["Kunje", "572,970 km", "Percurso principal"],
              ["Cuamba", "727,690 km", "Percurso principal"],
              ["Luena", "977,250 km", "Percurso principal"],
              ["Luacano", "1.183,688 km", "Percurso principal"],
              ["Luau", "1.276,825 km", "Terminus"]
            ].map(([localidade, pk, referencia]) => (
              <tr key={localidade} className="border-b border-slate-100">
                <td className="px-3 py-3 font-bold text-slate-800">{localidade}</td>
                <td className="px-3 py-3 font-black text-green-800">{pk}</td>
                <td className="px-3 py-3 text-slate-500">{referencia}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-5 text-xs leading-6 text-slate-500">
        Bimbas é identificado na apresentação como ramal. Os pontos
        quilométricos são referências oficiais e não devem ser confundidos
        com distâncias rodoviárias ou medições em linha recta.
        A estação de Benguela não tem PK confirmado nesta tabela.
      </p>
    </article>

    <div className="mt-8 grid gap-6 lg:grid-cols-2">
      <article className="rounded-2xl border border-slate-200 p-6">
        <h3 className="text-lg font-black text-slate-900">
          Pequenas cargas transportadas pelo CFB
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          Série independente da carga operada pela LAR.
        </p>
        <div className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between border-b border-slate-100 py-3">
            <span>2024 · Realizado</span>
            <strong>23 mil toneladas</strong>
          </div>
          <div className="flex justify-between border-b border-slate-100 py-3">
            <span>2025 · Realizado</span>
            <strong>16 mil toneladas</strong>
          </div>
          <div className="flex justify-between py-3">
            <span>2026 · Janeiro–Setembro</span>
            <strong>9 mil toneladas</strong>
          </div>
        </div>
        <p className="mt-4 text-xs leading-6 text-slate-500">
          Dados do CFB-EP. Não somar directamente com os volumes da LAR
          sem uma metodologia que evite duplicações.
        </p>
      </article>

      <article className="rounded-2xl border border-green-200 bg-green-50 p-6">
        <h3 className="text-lg font-black text-green-950">
          Registo operacional de Julho de 2026
        </h3>
        <p className="mt-3 text-3xl font-black text-green-800">
          27.000 toneladas
        </p>
        <p className="mt-2 text-sm leading-7 text-green-950">
          Carga internacional movimentada pela LAR durante Julho de 2026,
          identificada como o melhor resultado mensal da operadora até
          à data da divulgação.
        </p>
        <p className="mt-4 text-xs leading-6 text-green-800">
          Este valor é mensal e não representa o total anual de 2026.
        </p>
      </article>
    </div>

    <div className="mt-8 rounded-2xl border border-blue-200 bg-blue-50 p-6">
      <h3 className="font-black text-blue-950">
        Limites e qualidade da informação
      </h3>
      <p className="mt-2 text-sm leading-7 text-blue-900">
        Os indicadores apresentados são estatísticas publicadas pelos
        operadores e pelo Ministério dos Transportes. Nesta fase, a
        AGROINOVA não dispõe de telemetria ferroviária em tempo real,
        localização GPS dos comboios, nem volumes de mercadorias por estação.
        Esses dados só serão apresentados quando existirem fontes
        operacionais verificáveis.
      </p>
    </div>

    <div className="mt-6 text-xs leading-6 text-slate-500">
      <p>
        Fontes: Ministério dos Transportes de Angola, 3.º Conselho Técnico
        de Julho de 2025 e 19.º Conselho Consultivo de Novembro de 2026;
        CFB-EP; Lobito Atlantic Railway.
      </p>
      <p className="mt-2">
        Consulta documental:
        {" "}
        <a className="font-semibold text-green-800 underline" href="https://conselhoconsultivomintrans.ao/media/attachments/2025/07/28/3---diogo-salvador.pdf" target="_blank" rel="noreferrer">
          PK oficiais do percurso
        </a>
        {" · "}
        <a className="font-semibold text-green-800 underline" href="https://conselhoconsultivomintrans.ao/media/attachments/2026/11/17/cfb_apresentacao_19cc.pdf" target="_blank" rel="noreferrer">
          Indicadores MINTRANS 2026
        </a>
        {" · "}
        <a className="font-semibold text-green-800 underline" href="https://cfb.ao/wp-content/uploads/2025/10/CFB-RELATORIO-E-CONTAS-2024.pdf" target="_blank" rel="noreferrer">
          Relatório CFB 2024
        </a>
      </p>
    </div>

  </div>
</section>
<section id="territorio" className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-widest text-green-700">
            Abrangência territorial
          </p>
          <h2 className="mt-3 text-3xl font-black text-slate-900 md:text-4xl">
            Cinco províncias, uma visão integrada
          </h2>
          <p className="mt-5 leading-8 text-slate-600">
            O observatório acompanha Benguela, Huambo, Bié, Moxico e Moxico
            Leste, permitindo relacionar informação agrícola, territorial,
            económica e logística.
          </p>
        </div>

        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {provincias.map((provincia, index) => (
            <article
              key={provincia.slug}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-green-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black tracking-widest text-green-700">
                  PROVÍNCIA {String(index + 1).padStart(2, "0")}
                </span>
                <span className="h-2.5 w-2.5 rounded-full bg-green-600" />
              </div>

              <h3 className="mt-5 text-2xl font-black text-slate-900">
                {provincia.nome}
              </h3>

              <p className="mt-2 text-sm font-bold text-green-800">
                {provincia.funcao}
              </p>

              <p className="mt-4 min-h-20 text-sm leading-7 text-slate-600">
                {provincia.descricao}
              </p>

              <Link
                href={`/provincias/${provincia.slug}`}
                className="mt-5 inline-flex text-sm font-bold text-green-800 hover:text-green-950"
              >
                Consultar província →
              </Link>
            </article>
          ))}
        </div>

        <div className="mb-8">
          <MapaCorredorLobitoClient />
        </div>
        <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-950">
          <strong>Nota geográfica:</strong> estas cinco províncias constituem
          a área de abrangência analítica deste observatório. A sua inclusão
          não significa que a linha ferroviária atravesse toda a extensão de
          cada província. O traçado, as estações e as infraestruturas serão
          apresentados separadamente, à medida que existam referências
          geográficas verificáveis.
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-bold uppercase tracking-widest text-green-700">
              Inteligência territorial
            </p>
            <h2 className="mt-3 text-3xl font-black text-slate-900 md:text-4xl">
              O que o observatório vai acompanhar
            </h2>
            <p className="mt-5 leading-8 text-slate-600">
              Informação organizada para compreender os desafios e as
              oportunidades que ligam a produção agrícola à logística,
              transformação e comercialização.
            </p>
          </div>

          <div className="mt-9 grid gap-5 md:grid-cols-2">
            {areas.map((area) => (
              <article
                key={area.numero}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-7"
              >
                <span className="text-sm font-black text-green-700">
                  {area.numero}
                </span>
                <h3 className="mt-3 text-xl font-black text-slate-900">
                  {area.titulo}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {area.descricao}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-widest text-green-700">
            Ecossistema AGROINOVA
          </p>
          <h2 className="mt-3 text-3xl font-black text-slate-900 md:text-4xl">
            Informação ligada à acção
          </h2>
          <p className="mt-5 leading-8 text-slate-600">
            O observatório aproveita os módulos já existentes na AGROINOVA
            para reunir informação territorial, científica, estatística e
            comercial num único ponto de acesso.
          </p>
        </div>

        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {modulos.map((modulo) => (
            <article
              key={modulo.href}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-lg font-black text-slate-900">
                {modulo.titulo}
              </h3>
              <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
                {modulo.descricao}
              </p>
              <Link
                href={modulo.href}
                className="mt-6 inline-flex font-bold text-green-800 hover:text-green-950"
              >
                {modulo.acao} →
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-green-950 text-white">
        <div className="mx-auto max-w-7xl px-5 py-14 md:px-8">
          <p className="text-sm font-bold uppercase tracking-widest text-green-300">
            AGROINOVA ANGOLA
          </p>
          <h2 className="mt-4 max-w-3xl text-3xl font-black leading-tight md:text-4xl">
            Conhecimento, tecnologia e inovação ao serviço do campo angolano.
          </h2>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-green-100">
            O desenvolvimento do Corredor do Lobito também pode representar
            novas oportunidades para a agricultura, a agroindústria e a
            integração dos mercados. A informação rigorosa é essencial para
            identificar e acompanhar essas oportunidades.
          </p>
        </div>
      </section>
    </main>
  );
}
