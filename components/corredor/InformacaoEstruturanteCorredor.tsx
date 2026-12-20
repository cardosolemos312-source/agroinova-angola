const referencias = [
  {
    titulo: "Ministério dos Transportes — Corredor do Lobito em Números",
    url: "https://mintrans.gov.ao/web/noticias/corredor-do-lobito-em-numeros",
  },
  {
    titulo: "Caminho de Ferro de Benguela — História",
    url: "https://cfb.ao/historia/",
  },
  {
    titulo: "Lobito Atlantic Railway — Sobre o Projecto",
    url: "https://www.lobitoatlantic.com/pt/sobre-o-projeto/",
  },
  {
    titulo: "União Europeia — Global Gateway e Corredor do Lobito",
    url: "https://international-partnerships.ec.europa.eu/policies/global-gateway/connecting-democratic-republic-congo-zambia-and-angola-global-markets-through-lobito-corridor_en",
  },
  {
    titulo: "Governo de Angola — Financiamento para o Corredor do Lobito",
    url: "https://mintrans.gov.ao/web/noticias/angola-assina-em-washington-financiamento-historico-para-o-corredor-do-lobito",
  },
  {
    titulo: "Governo de Angola — Projectos e perspectivas do Corredor",
    url: "https://scm.gov.ao/web/noticias/benguela-centraliza-atencao-mundial-com-cimeira-sobre-corredor-do-lobito",
  },
];

const produtos = [
  {
    categoria: "Produtos agrícolas",
    itens: "Milho, soja, feijão, trigo, arroz, café, frutas, hortícolas, tubérculos e outros produtos agropecuários.",
    nota: "Produtos com potencial de produção, agregação, transformação e escoamento nas regiões ligadas ao corredor.",
  },
  {
    categoria: "Produtos agroindustriais",
    itens: "Farinha e derivados de cereais, óleos vegetais, rações, produtos alimentares transformados e matérias-primas industriais.",
    nota: "Dependem da capacidade produtiva, das unidades de transformação e das condições de conservação.",
  },
  {
    categoria: "Minerais e matérias-primas",
    itens: "Cobre, cobalto e outros minerais provenientes das regiões mineiras da África Central.",
    nota: "O transporte de minerais integra os fluxos comerciais já associados ao corredor.",
  },
  {
    categoria: "Combustíveis e carga industrial",
    itens: "Combustíveis, enxofre, reagentes e outras mercadorias industriais e comerciais.",
    nota: "A operação e a aceitação de cada carga dependem das condições técnicas, comerciais e de segurança.",
  },
];

const marcos = [
  {
    data: "1902–1903",
    titulo: "Origem histórica da linha",
    texto: "Período de início da construção da ligação ferroviária do Lobito para o interior. A construção desenvolveu-se ao longo das décadas seguintes.",
    estado: "Histórico",
  },
  {
    data: "1929–1931",
    titulo: "Consolidação da ligação ferroviária",
    texto: "A linha alcançou o interior e passou a desempenhar um papel no transporte de mercadorias e na ligação comercial com as regiões vizinhas.",
    estado: "Histórico",
  },
  {
    data: "2006–2015",
    titulo: "Reconstrução e modernização do CFB",
    texto: "O programa de reconstrução pós-guerra recuperou a ligação ferroviária entre o Porto do Lobito e Luau, incluindo infra-estruturas e material circulante.",
    estado: "Executado",
  },
  {
    data: "2022",
    titulo: "Concessão ferroviária",
    texto: "Foi atribuída a concessão da operação, gestão e manutenção da linha angolana ao consórcio Lobito Atlantic Railway.",
    estado: "Concretizado",
  },
  {
    data: "2023",
    titulo: "Cooperação regional e internacional",
    texto: "Angola, RDC e Zâmbia, com parceiros internacionais, reforçaram o quadro de cooperação para desenvolver o corredor e estudar novas ligações.",
    estado: "Cooperação",
  },
  {
    data: "2024",
    titulo: "Operação da concessão",
    texto: "A Lobito Atlantic Railway assumiu oficialmente a operação e manutenção da concessão ferroviária angolana.",
    estado: "Em operação",
  },
  {
    data: "2025",
    titulo: "Financiamento e modernização",
    texto: "Foi anunciado um financiamento de 753 milhões de dólares para apoiar a modernização e reabilitação de cerca de 1.300 km da linha.",
    estado: "Financiamento anunciado",
  },
];

const projectos = [
  {
    titulo: "Modernização da linha ferroviária angolana",
    local: "Lobito–Luau",
    estado: "Concessão e modernização",
    descricao: "Reabilitação e modernização da infra-estrutura ferroviária, melhoria da capacidade operacional, manutenção e material circulante.",
  },
  {
    titulo: "Ligação ferroviária Angola–Zâmbia",
    local: "Luacano–Jimbe",
    estado: "Projecto / estudos e preparação",
    descricao: "Prolongamento ferroviário proposto para ligar a rede angolana à Zâmbia. A ligação não deve ser apresentada como ferrovia já concluída ou operacional.",
  },
  {
    titulo: "Reabilitação da ligação ferroviária na RDC",
    local: "Luau–Kolwezi e rede congolesa",
    estado: "Programa de reabilitação e integração",
    descricao: "Melhoria da ligação ferroviária na República Democrática do Congo e da interoperabilidade com a linha angolana.",
  },
  {
    titulo: "Plataformas e infra-estruturas logísticas",
    local: "Luau e outros pontos estratégicos",
    estado: "Planeamento e desenvolvimento",
    descricao: "Desenvolvimento de instalações de apoio à carga, terminais, serviços aduaneiros e logística de fronteira.",
  },
  {
    titulo: "Facilitação do comércio e trânsito",
    local: "Angola, RDC e Zâmbia",
    estado: "Cooperação regional",
    descricao: "Melhoria dos procedimentos de trânsito, coordenação institucional, circulação de mercadorias e integração dos serviços.",
  },
  {
    titulo: "Cadeias de valor agrícolas",
    local: "Regiões abrangidas pelo corredor",
    estado: "Programa de desenvolvimento",
    descricao: "Apoio à produção, agregação, armazenamento, transformação e comercialização de produtos agrícolas.",
  },
];

const prioridadesAgroinova = [
  {
    numero: "01",
    titulo: "Mapa de produção agrícola",
    texto: "Identificar zonas de produção, culturas prioritárias, épocas agrícolas, volumes disponíveis e distância aos pontos de escoamento.",
  },
  {
    numero: "02",
    titulo: "Rede de armazenamento",
    texto: "Mapear silos, armazéns, centros de recolha, frio e conservação. Identificar municípios sem capacidade adequada.",
  },
  {
    numero: "03",
    titulo: "Ligação entre produtores e logística",
    texto: "Estudar pontos de concentração da produção e soluções de transporte rodoviário até estações e terminais ferroviários.",
  },
  {
    numero: "04",
    titulo: "Agro-indústrias estratégicas",
    texto: "Identificar oportunidades para moagem, processamento de cereais, óleos vegetais, rações, conservação de frutas e outras actividades.",
  },
  {
    numero: "05",
    titulo: "Inteligência de mercado",
    texto: "Acompanhar preços, procura, oferta, custos de transporte e oportunidades de comercialização com indicação da fonte e da data.",
  },
  {
    numero: "06",
    titulo: "Projectos de investimento",
    texto: "Organizar uma carteira de oportunidades com localização, promotor, necessidades, estado de preparação e documentação disponível.",
  },
  {
    numero: "07",
    titulo: "Formação e investigação",
    texto: "Promover estudos, formação técnica, inovação agrícola, transferência de tecnologia e colaboração com universidades e centros de investigação.",
  },
  {
    numero: "08",
    titulo: "Monitorização de impacto",
    texto: "Acompanhar indicadores de produção, emprego, capacidade logística, agro-indústria e comércio, distinguindo resultados reais de metas.",
  },
];

function Cartao({
  titulo,
  texto,
  detalhe,
}: {
  titulo: string;
  texto: string;
  detalhe?: string;
}) {
  return (
    <article className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <h3 className="text-base font-extrabold text-slate-900">{titulo}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{texto}</p>
      {detalhe && (
        <p className="mt-3 border-t border-slate-100 pt-3 text-xs leading-5 text-slate-500">
          {detalhe}
        </p>
      )}
    </article>
  );
}

function TituloSecao({
  etiqueta,
  titulo,
  descricao,
}: {
  etiqueta: string;
  titulo: string;
  descricao: string;
}) {
  return (
    <div className="mb-7 max-w-3xl">
      <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-green-700">
        {etiqueta}
      </p>
      <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
        {titulo}
      </h2>
      <p className="mt-3 text-sm leading-7 text-slate-600 md:text-base">
        {descricao}
      </p>
    </div>
  );
}

export default function InformacaoEstruturanteCorredor() {
  return (
    <div className="space-y-16">

      <section id="extensao-corredor" className="scroll-mt-24">
        <TituloSecao
          etiqueta="Dimensão territorial e ferroviária"
          titulo="A extensão do Corredor do Lobito"
          descricao="A linha ferroviária de Benguela liga o Porto do Lobito, no litoral atlântico, a Luau, na fronteira oriental de Angola com a República Democrática do Congo. O corredor económico é mais amplo do que a própria ferrovia."
        />

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-green-950 p-6 text-white md:col-span-2">
            <p className="text-xs font-bold uppercase tracking-widest text-green-300">
              Referência publicada pelo Ministério dos Transportes
            </p>
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <span className="text-5xl font-black tracking-tight md:text-6xl">1.289</span>
              <span className="pb-2 text-lg font-bold text-green-200">quilómetros</span>
            </div>
            <p className="mt-2 text-sm text-green-100">
              Percurso ferroviário indicado entre o Porto do Lobito e Luau.
            </p>
            <a
              href="https://mintrans.gov.ao/web/noticias/corredor-do-lobito-em-numeros"
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex text-xs font-bold text-white underline underline-offset-4"
            >
              Consultar fonte oficial
            </a>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-800">
              Referência histórica e técnica
            </p>
            <p className="mt-3 text-4xl font-black text-amber-950">1.344 km</p>
            <p className="mt-2 text-sm leading-6 text-amber-900">
              Extensão total da linha de Benguela indicada em documentação histórica e técnica.
            </p>
            <a
              href="https://cfb.ao/historia/"
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex text-xs font-bold text-amber-900 underline underline-offset-4"
            >
              Consultar história do CFB
            </a>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
          <strong className="text-slate-800">Nota metodológica:</strong> as fontes consultadas apresentam valores diferentes.
          O Observatório conserva ambas as referências e deve validar a quilometragem operacional,
          os pontos de medição e a extensão contratual antes de consolidar um único indicador.
          Não somar automaticamente a extensão da linha angolana às ligações ferroviárias da RDC ou da Zâmbia.
        </div>
      </section>

      <section id="produtos-corredor" className="scroll-mt-24">
        <TituloSecao
          etiqueta="Fluxos de mercadorias"
          titulo="Produtos e mercadorias do Corredor"
          descricao="O corredor serve fluxos minerais, industriais, comerciais e agrícolas. A produção agrícola representa uma oportunidade de diversificação e de criação de cadeias de valor."
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {produtos.map((produto) => (
            <Cartao
              key={produto.categoria}
              titulo={produto.categoria}
              texto={produto.itens}
              detalhe={produto.nota}
            />
          ))}
        </div>

        <div className="mt-5 rounded-2xl border border-green-200 bg-green-50 p-5">
          <h3 className="font-extrabold text-green-950">Oportunidade para a agricultura angolana</h3>
          <p className="mt-2 text-sm leading-6 text-green-900">
            Milho, soja, feijão, café, arroz, trigo, frutas e outros produtos podem integrar
            cadeias de abastecimento e transformação. A sua inclusão como carga efectiva
            deve depender de registos de transporte, contratos, capacidade de produção e
            confirmação dos operadores.
          </p>
        </div>
      </section>

      <section id="historia-corredor" className="scroll-mt-24">
        <TituloSecao
          etiqueta="Evolução histórica"
          titulo="História e desenvolvimento do Corredor"
          descricao="A história ferroviária do Lobito antecede a actual iniciativa de integração regional. A reconstrução da linha, a concessão e os novos acordos internacionais representam fases distintas do seu desenvolvimento."
        />

        <div className="relative space-y-4 border-l-2 border-green-200 pl-5 md:pl-7">
          {marcos.map((marco) => (
            <article key={marco.data} className="relative rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="absolute -left-[1.68rem] top-6 h-3 w-3 rounded-full border-2 border-white bg-green-700 md:-left-[2.18rem]" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-black text-green-800">{marco.data}</span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                  {marco.estado}
                </span>
              </div>
              <h3 className="mt-2 font-extrabold text-slate-900">{marco.titulo}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{marco.texto}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="projectos-governo" className="scroll-mt-24">
        <TituloSecao
          etiqueta="Programas, investimentos e cooperação"
          titulo="Projectos e planos de desenvolvimento"
          descricao="O desenvolvimento do corredor envolve o Executivo angolano, os países vizinhos, operadores privados e parceiros internacionais. Os estados abaixo distinguem obras executadas, concessões, programas em curso e projectos ainda em preparação."
        />

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projectos.map((projecto) => (
            <article key={projecto.titulo} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-800">
                {projecto.estado}
              </span>
              <h3 className="mt-3 text-base font-extrabold text-slate-900">{projecto.titulo}</h3>
              <p className="mt-1 text-xs font-bold uppercase tracking-wide text-green-700">{projecto.local}</p>
              <p className="mt-3 text-sm leading-6 text-slate-600">{projecto.descricao}</p>
            </article>
          ))}
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <h3 className="font-extrabold text-slate-900">Financiamento anunciado</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Em Dezembro de 2025, o Ministério dos Transportes anunciou a assinatura de um
            financiamento de 753 milhões de dólares norte-americanos destinado à modernização
            e reabilitação de cerca de 1.300 km da linha ferroviária. O financiamento anunciado
            não deve ser confundido com execução física integral da obra.
          </p>
          <a
            href="https://mintrans.gov.ao/web/noticias/angola-assina-em-washington-financiamento-historico-para-o-corredor-do-lobito"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex text-xs font-bold text-green-800 underline underline-offset-4"
          >
            Consultar comunicado do Ministério
          </a>
        </div>
      </section>

      <section id="perspectivas-corredor" className="scroll-mt-24">
        <TituloSecao
          etiqueta="Horizonte de desenvolvimento"
          titulo="Perspectivas para o futuro"
          descricao="O potencial do corredor depende da continuidade dos investimentos, da integração ferroviária regional, da eficiência portuária, da produção nacional e da capacidade de atrair empresas e investimento."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Cartao
            titulo="Integração regional"
            texto="Reforço das ligações comerciais entre Angola, RDC e Zâmbia, com possibilidade de integração progressiva das redes de transporte."
          />
          <Cartao
            titulo="Diversificação económica"
            texto="Maior participação de actividades agrícolas, industriais, logísticas e de serviços na economia ligada ao corredor."
          />
          <Cartao
            titulo="Exportação agropecuária"
            texto="Possibilidade de aproximar produtores nacionais dos mercados regionais e internacionais, mediante padrões de qualidade e oferta regular."
          />
          <Cartao
            titulo="Agro-industrialização"
            texto="Instalação e expansão de unidades de transformação próximas das zonas produtoras e dos principais eixos logísticos."
          />
          <Cartao
            titulo="Emprego e competências"
            texto="Procura de técnicos ferroviários, logísticos, agrícolas, industriais, comerciais e profissionais de manutenção."
          />
          <Cartao
            titulo="Sustentabilidade"
            texto="Maior eficiência energética e logística, gestão ambiental e ordenamento territorial ao longo das zonas de influência."
          />
        </div>

        <p className="mt-4 text-xs leading-5 text-slate-500">
          As perspectivas representam possibilidades de desenvolvimento, não resultados garantidos.
          A sua concretização depende de financiamento, execução, procura, capacidade produtiva,
          enquadramento regulatório e coordenação entre os países.
        </p>
      </section>

      <section id="propostas-agroinova" className="scroll-mt-24">
        <div className="rounded-3xl bg-gradient-to-br from-green-950 via-green-900 to-emerald-800 p-6 text-white md:p-9">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-green-300">
            Contributo institucional
          </p>
          <h2 className="mt-3 max-w-3xl text-2xl font-black md:text-4xl">
            Propostas da AGROINOVA ANGOLA para o desenvolvimento agropecuário do Corredor
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-green-100 md:text-base">
            A AGROINOVA propõe uma abordagem baseada em dados, investigação, inteligência
            territorial e ligação entre produção, transformação e mercados. As propostas
            seguintes constituem recomendações institucionais da plataforma, não projectos
            oficialmente aprovados pelo Governo.
          </p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {prioridadesAgroinova.map((item) => (
            <article key={item.numero} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="text-3xl font-black text-green-700">{item.numero}</span>
              <h3 className="mt-3 font-extrabold text-slate-900">{item.titulo}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.texto}</p>
            </article>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-5 md:p-7">
          <h3 className="text-lg font-black text-green-950">Recomendação estratégica</h3>
          <p className="mt-3 text-sm leading-7 text-green-950">
            Criar um Programa de Integração Agropecuária do Corredor do Lobito, articulando
            produtores, cooperativas, empresas de transporte, centros de investigação,
            agro-indústrias, instituições públicas e investidores. O programa deverá começar
            por um diagnóstico territorial das cinco províncias acompanhadas pelo Observatório,
            com indicadores verificáveis e projectos prioritários por município.
          </p>
        </div>
      </section>

      <section id="fontes-corredor" className="scroll-mt-24 border-t border-slate-200 pt-10">
        <TituloSecao
          etiqueta="Transparência e rigor"
          titulo="Fontes de consulta"
          descricao="As informações institucionais devem ser actualizadas sempre que os organismos responsáveis publiquem novos dados, decisões, contratos ou relatórios."
        />

        <div className="grid gap-3 md:grid-cols-2">
          {referencias.map((ref) => (
            <a
              key={ref.url}
              href={ref.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-slate-200 bg-white p-4 text-sm font-semibold text-green-800 transition hover:border-green-300 hover:bg-green-50"
            >
              {ref.titulo}
              <span className="mt-1 block text-xs font-normal text-slate-500">
                Consultar documento ou página de origem ↗
              </span>
            </a>
          ))}
        </div>

        <p className="mt-5 text-xs leading-5 text-slate-500">
          Conteúdo de enquadramento institucional. Os estados dos projectos, os valores de
          financiamento, as extensões e os fluxos de mercadorias devem ser revistos com base
          nas fontes oficiais mais recentes. A inclusão de uma oportunidade ou perspectiva
          não significa que exista financiamento, contrato ou execução confirmada.
        </p>
      </section>

    </div>
  );
}