const imagens = {
  ferrovia: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1200&q=85",
  porto: "https://images.unsplash.com/photo-1494412519320-aa613dfb7738?auto=format&fit=crop&w=1200&q=85",
  agricultura: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=85",
};

const paises = [
  {
    nome: "Angola",
    papel: "País anfitrião e porta de acesso ao Atlântico.",
    texto: "Beneficia da valorização do Porto do Lobito, da ligação ferroviária ao interior, da dinamização das províncias atravessadas pelo corredor e da criação de oportunidades para a produção nacional, a indústria, os serviços e o comércio.",
    estado: "Infraestrutura central do corredor",
  },
  {
    nome: "República Democrática do Congo",
    papel: "País directamente ligado à iniciativa regional.",
    texto: "Pode beneficiar de melhores condições de transporte para mercadorias, acesso à costa atlântica, facilitação das exportações e integração das suas regiões produtoras com os mercados internacionais. A modernização e a interoperabilidade das ligações são processos faseados.",
    estado: "Ligação regional em desenvolvimento",
  },
  {
    nome: "Zâmbia",
    papel: "País estratégico para a expansão regional.",
    texto: "Pode beneficiar de uma ligação logística mais eficiente ao Porto do Lobito, de novas oportunidades de comércio e de alternativas para o escoamento de produtos minerais e agrícolas. A ligação ferroviária à Zâmbia integra os planos de expansão e desenvolvimento do corredor.",
    estado: "Expansão e conexão em desenvolvimento",
  },
];

const provincias = [
  ["Benguela", "Porto do Lobito, actividade portuária, serviços logísticos, comércio e distribuição."],
  ["Huambo", "Produção agropecuária, transformação, armazenagem, distribuição e ligação aos mercados."],
  ["Bié", "Produção agrícola, recolha, consolidação de mercadorias e abastecimento."],
  ["Moxico", "Integração territorial, circulação de mercadorias e ligação ao leste do país."],
  ["Moxico Leste", "Ligação regional, actividade económica fronteiriça e oportunidades de integração."],
];

const temas = [
  {
    titulo: "Importância para a agricultura angolana",
    texto: "O corredor pode aproximar os produtores dos centros de consumo, das unidades de transformação e dos mercados nacionais e internacionais. Uma logística mais eficiente pode reduzir perdas pós-colheita, melhorar a conservação dos alimentos, facilitar o transporte de sementes, fertilizantes e equipamentos e aumentar a competitividade da produção agropecuária.",
    pontos: [
      "Melhoria do escoamento de produtos agrícolas e pecuários.",
      "Maior possibilidade de acesso a armazéns, silos e centros de recolha.",
      "Estímulo à agroindústria e à transformação local.",
      "Redução de perdas durante o armazenamento e transporte.",
      "Ligação entre zonas produtoras, centros comerciais e mercados externos.",
      "Novas oportunidades para cooperativas, agricultores e empresas rurais.",
    ],
  },
  {
    titulo: "Comércio, indústria e desenvolvimento económico",
    texto: "A articulação entre o porto, a ferrovia, as estradas e os centros logísticos pode facilitar a circulação de matérias-primas, produtos transformados, equipamentos e bens de consumo. O corredor cria condições para o desenvolvimento de actividades económicas ao longo do seu percurso, desde que acompanhado por investimento, serviços, formação e políticas adequadas.",
    pontos: [
      "Desenvolvimento de serviços de transporte e logística.",
      "Apoio à instalação e expansão de unidades industriais.",
      "Dinamização do comércio interno e transfronteiriço.",
      "Aumento da capacidade de armazenagem e distribuição.",
      "Criação de oportunidades para pequenas e médias empresas.",
    ],
  },
  {
    titulo: "Infraestruturas e conectividade",
    texto: "O Corredor do Lobito articula o Porto do Lobito com o Caminho de Ferro de Benguela e ligações ferroviárias regionais. A sua eficiência depende também de estradas de acesso, terminais, estações, armazéns, energia, telecomunicações, serviços aduaneiros e operações coordenadas entre os países envolvidos.",
    pontos: [
      "Porto do Lobito e infraestruturas portuárias.",
      "Caminho de Ferro de Benguela.",
      "Estações, terminais e instalações logísticas.",
      "Estradas de acesso e ligações aos centros de produção.",
      "Infraestruturas de energia, comunicação e apoio operacional.",
    ],
  },
  {
    titulo: "Emprego, formação e desenvolvimento humano",
    texto: "O desenvolvimento do corredor pode estimular a procura de profissionais nas áreas de engenharia, agricultura, transportes, manutenção ferroviária, gestão logística, comércio, tecnologias de informação, segurança e serviços. A formação técnica e profissional é essencial para que as populações locais participem efectivamente nestas oportunidades.",
    pontos: [
      "Formação técnica e profissional.",
      "Emprego directo e indirecto nas actividades económicas.",
      "Valorização de fornecedores e empresas locais.",
      "Transferência de conhecimento e tecnologia.",
      "Desenvolvimento de competências para jovens e trabalhadores.",
    ],
  },
  {
    titulo: "Investimento e oportunidades empresariais",
    texto: "O corredor pode atrair investimento para produção agrícola, agroindústria, armazenagem, conservação, transporte, distribuição, serviços e infraestruturas. As oportunidades devem ser avaliadas com estudos de viabilidade, identificação de promotores, disponibilidade de recursos, enquadramento legal e informação territorial fiável.",
    pontos: [
      "Unidades de processamento de produtos agrícolas.",
      "Silos, armazéns e centros de recolha.",
      "Cadeias de frio e conservação alimentar.",
      "Transporte, distribuição e serviços logísticos.",
      "Produção agropecuária orientada para o mercado.",
      "Serviços técnicos, digitais e de apoio empresarial.",
    ],
  },
  {
    titulo: "Integração regional e comércio internacional",
    texto: "O corredor representa uma oportunidade de reforçar a ligação económica entre a África Central, a África Austral e o Oceano Atlântico. A sua concretização exige cooperação entre países, harmonização de procedimentos, eficiência aduaneira, segurança, interoperabilidade ferroviária e coordenação dos investimentos.",
    pontos: [
      "Facilitação do comércio transfronteiriço.",
      "Maior integração entre cadeias de abastecimento regionais.",
      "Acesso a rotas marítimas internacionais através do Atlântico.",
      "Cooperação económica entre Angola, RDC e Zâmbia.",
      "Potencial de benefícios indirectos para outros mercados da região.",
    ],
  },
  {
    titulo: "Sustentabilidade e responsabilidade social",
    texto: "O desenvolvimento do corredor deve considerar os impactos ambientais e sociais, a utilização eficiente dos recursos naturais, a segurança das comunidades, a protecção dos ecossistemas e a inclusão económica. O crescimento logístico e industrial deve ser acompanhado por planeamento territorial e mecanismos de responsabilidade.",
    pontos: [
      "Protecção ambiental e gestão responsável dos recursos.",
      "Segurança ferroviária e rodoviária.",
      "Participação das comunidades locais.",
      "Inclusão de agricultores familiares e pequenas empresas.",
      "Planeamento territorial e acompanhamento dos impactos.",
    ],
  },
];

function BlocoExpansivel({
  titulo,
  texto,
  pontos,
}: {
  titulo: string;
  texto: string;
  pontos: string[];
}) {
  return (
    <details className="group rounded-xl border border-slate-200 bg-white">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-bold text-slate-900">
        <span>{titulo}</span>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100 text-xl font-normal text-green-900 transition-transform group-open:rotate-45">
          +
        </span>
      </summary>
      <div className="border-t border-slate-100 px-5 pb-5 pt-4">
        <p className="text-sm leading-7 text-slate-600">{texto}</p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {pontos.map((ponto) => (
            <li key={ponto} className="flex gap-2 text-sm leading-6 text-slate-700">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-green-700" />
              {ponto}
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}

export default function ConhecaCorredorLobito() {
  return (
    <section id="conhecer" className="scroll-mt-20 bg-white">
      <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">

        <div className="max-w-3xl">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-green-800">
            Conhecimento territorial e integração regional
          </p>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-950 md:text-5xl">
            Conheça o Corredor do Lobito
          </h2>
          <p className="mt-5 text-base leading-8 text-slate-600 md:text-lg">
            Uma plataforma estratégica para a conectividade, o comércio,
            a produção agropecuária, a industrialização e o desenvolvimento
            económico de Angola e da região.
          </p>
        </div>

        <nav aria-label="Navegação institucional do corredor" className="mt-8 flex flex-wrap gap-2">
          {[
            ["#apresentacao", "Apresentação"],
            ["#identidade", "Visão e missão"],
            ["#importancia", "Importância"],
            ["#paises", "Países beneficiários"],
            ["#provincias", "Províncias"],
            ["#desenvolvimento", "Áreas de impacto"],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="rounded-full border border-green-200 bg-green-50 px-4 py-2 text-sm font-semibold text-green-900 transition hover:bg-green-100"
            >
              {label}
            </a>
          ))}
        </nav>

        <div id="apresentacao" className="mt-12 grid items-center gap-8 scroll-mt-24 lg:grid-cols-2">
          <div>
            <h3 className="text-2xl font-black text-slate-950">
              Uma ligação estratégica entre o interior de África e o Atlântico
            </h3>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              O Corredor do Lobito é uma iniciativa de conectividade e
              desenvolvimento económico estruturada em torno do Porto do
              Lobito, do Caminho de Ferro de Benguela e das ligações
              logísticas regionais. A sua importância resulta da capacidade
              de aproximar zonas de produção, centros industriais, mercados
              e rotas de comércio internacional.
            </p>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Mais do que uma infraestrutura de transporte, o corredor
              constitui uma oportunidade para diversificar a economia,
              fortalecer as cadeias de valor, estimular a produção nacional
              e promover a cooperação entre países.
            </p>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              O seu impacto dependerá da qualidade das infraestruturas,
              da eficiência dos serviços, do investimento produtivo,
              da cooperação institucional e da participação das comunidades.
            </p>
          </div>
          <div className="overflow-hidden rounded-2xl shadow-lg">
            <img
              src={imagens.ferrovia}
              alt="Linha ferroviária atravessando uma paisagem"
              className="h-72 w-full object-cover md:h-96"
              loading="lazy"
            />
            <p className="bg-slate-950 px-4 py-3 text-xs text-white">
              Imagem ilustrativa de transporte ferroviário.
            </p>
          </div>
        </div>

        <div id="identidade" className="mt-16 scroll-mt-24">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-widest text-green-800">
              Identidade estratégica
            </p>
            <h3 className="mt-2 text-2xl font-black text-slate-950">
              Visão, missão e valores
            </h3>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <h4 className="text-lg font-black text-green-900">Visão</h4>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Ser um corredor logístico e económico de referência em África,
                reconhecido pela conectividade eficiente, pela integração
                regional, pela competitividade das cadeias produtivas e pela
                contribuição para o desenvolvimento sustentável.
              </p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <h4 className="text-lg font-black text-green-900">Missão</h4>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Promover a ligação eficiente entre portos, caminhos de ferro,
                centros de produção, unidades industriais e mercados,
                facilitando o comércio, o investimento, a circulação de
                mercadorias e a cooperação económica regional.
              </p>
            </article>
            <article className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <h4 className="text-lg font-black text-green-900">Valores</h4>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                {["Cooperação e integração regional", "Transparência e responsabilidade", "Inovação e conhecimento", "Sustentabilidade ambiental", "Inclusão e desenvolvimento humano", "Eficiência e competitividade"].map((v) => (
                  <li key={v}>• {v}</li>
                ))}
              </ul>
            </article>
          </div>
        </div>

        <div id="importancia" className="mt-16 scroll-mt-24">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="overflow-hidden rounded-2xl shadow-lg">
              <img
                src={imagens.porto}
                alt="Navio de carga e contentores num porto"
                className="h-72 w-full object-cover md:h-full"
                loading="lazy"
              />
              <p className="bg-slate-950 px-4 py-3 text-xs text-white">
                Imagem ilustrativa de operações portuárias e comércio.
              </p>
            </div>
            <div className="flex flex-col justify-center">
              <p className="text-xs font-bold uppercase tracking-widest text-green-800">
                Relevância estratégica
              </p>
              <h3 className="mt-2 text-2xl font-black text-slate-950">
                Por que razão o Corredor do Lobito é importante?
              </h3>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                A sua importância está na possibilidade de reduzir obstáculos
                logísticos, melhorar a ligação entre produtores e mercados,
                apoiar a diversificação económica e criar condições para
                investimentos ao longo da cadeia de transporte e produção.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Para Angola, representa uma oportunidade de transformar
                conectividade em actividade económica, emprego, produção
                nacional e maior participação no comércio regional e
                internacional.
              </p>
              <a href="#desenvolvimento" className="mt-6 inline-flex w-fit rounded-lg bg-green-800 px-5 py-3 text-sm font-bold text-white hover:bg-green-900">
                Explorar áreas de impacto
              </a>
            </div>
          </div>
        </div>

        <div id="paises" className="mt-16 scroll-mt-24">
          <p className="text-xs font-bold uppercase tracking-widest text-green-800">
            Dimensão internacional
          </p>
          <h3 className="mt-2 text-2xl font-black text-slate-950">
            Países que podem beneficiar do corredor
          </h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
            Angola, República Democrática do Congo e Zâmbia são os países
            centrais da iniciativa. Os benefícios dependem da concretização
            das ligações, dos investimentos e da cooperação entre os
            respectivos países.
          </p>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {paises.map((pais) => (
              <article key={pais.nome} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-wide text-green-800">
                  {pais.estado}
                </p>
                <h4 className="mt-3 text-xl font-black text-slate-950">
                  {pais.nome}
                </h4>
                <p className="mt-2 text-sm font-semibold text-slate-700">
                  {pais.papel}
                </p>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {pais.texto}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-5">
            <h4 className="font-bold text-blue-950">
              Benefícios regionais mais amplos
            </h4>
            <p className="mt-2 text-sm leading-7 text-blue-900">
              Outros países da África Austral e Central podem beneficiar
              indirectamente através do comércio, dos serviços logísticos,
              das cadeias de abastecimento e da integração económica
              regional. Isso não significa que todos tenham uma ligação
              ferroviária directa ao Porto do Lobito.
            </p>
          </div>
        </div>

        <div id="provincias" className="mt-16 scroll-mt-24">
          <p className="text-xs font-bold uppercase tracking-widest text-green-800">
            Dimensão territorial angolana
          </p>
          <h3 className="mt-2 text-2xl font-black text-slate-950">
            Províncias abrangidas pela abordagem territorial do Observatório
          </h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
            O Observatório acompanha cinco províncias relevantes para a
            leitura territorial do corredor. A sua inclusão permite analisar
            produção, transporte, infraestruturas, agroindústria e
            oportunidades económicas. A abrangência do Observatório não
            significa que todas as localidades tenham acesso ferroviário
            directo.
          </p>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {provincias.map(([nome, descricao]) => (
              <article key={nome} className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <h4 className="font-black text-slate-950">{nome}</h4>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {descricao}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div id="desenvolvimento" className="mt-16 scroll-mt-24">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-green-800">
                Produção e segurança alimentar
              </p>
              <h3 className="mt-2 text-2xl font-black text-slate-950">
                Um corredor também orientado para o desenvolvimento agrícola
              </h3>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                A agricultura é uma das áreas com potencial para beneficiar
                da melhoria logística. A ligação entre zonas rurais,
                instalações de conservação, agroindústrias e mercados pode
                contribuir para cadeias de valor mais eficientes e para
                melhores oportunidades comerciais para os produtores.
              </p>
            </div>
            <div className="overflow-hidden rounded-2xl shadow-lg">
              <img
                src={imagens.agricultura}
                alt="Campo agrícola com culturas em produção"
                className="h-72 w-full object-cover md:h-80"
                loading="lazy"
              />
              <p className="bg-slate-950 px-4 py-3 text-xs text-white">
                Imagem ilustrativa de produção agrícola.
              </p>
            </div>
          </div>

          <div className="mt-8 space-y-3">
            {temas.map((tema) => (
              <BlocoExpansivel
                key={tema.titulo}
                titulo={tema.titulo}
                texto={tema.texto}
                pontos={tema.pontos}
              />
            ))}
          </div>
        </div>

        <div className="mt-16 rounded-2xl bg-green-950 p-7 text-white md:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-300">
            AGROINOVA ANGOLA · Observatório do Corredor do Lobito
          </p>
          <h3 className="mt-3 text-2xl font-black md:text-3xl">
            Conhecimento para transformar conectividade em desenvolvimento
          </h3>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-green-100">
            O Observatório acompanha a dimensão agropecuária, logística,
            industrial e económica do corredor, organizando informação
            territorial para apoiar a análise, o planeamento, a investigação
            e a identificação de oportunidades.
          </p>
          <a href="#mapa" className="mt-6 inline-flex rounded-lg bg-white px-5 py-3 text-sm font-bold text-green-950 hover:bg-green-100">
            Consultar mapa e informação territorial
          </a>
        </div>

        <p className="mt-6 text-xs leading-6 text-slate-500">
          Nota editorial: esta secção apresenta informação institucional
          e enquadramento estratégico fixos. As obras, ligações, capacidades,
          investimentos e benefícios concretos devem ser acompanhados por
          fontes oficiais e actualizações verificáveis. As fotografias são
          ilustrativas e não representam necessariamente locais específicos
          do Corredor do Lobito.
        </p>
      </div>
    </section>
  );
}