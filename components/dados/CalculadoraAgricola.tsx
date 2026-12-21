"use client";

import { useEffect, useMemo, useState } from "react";

type Calculadora =
  | "Fertilizantes"
  | "Sementes"
  | "Irrigação"
  | "Área"
  | "Produtividade"
  | "Custos"
  | "Pulverização";

type Campo = {
  id: string;
  label: string;
  unidade: string;
  placeholder: string;
};

type Resultado = {
  titulo: string;
  valor: number;
  unidade: string;
  formula: string;
};

const calculadoras: {
  nome: Calculadora;
  descricao: string;
  campos: Campo[];
}[] = [
  {
    nome: "Fertilizantes",
    descricao: "Calcula a quantidade de fertilizante necessária para uma área.",
    campos: [
      { id: "dose", label: "Dose recomendada", unidade: "kg/ha", placeholder: "Ex.: 200" },
      { id: "area", label: "Área de cultivo", unidade: "ha", placeholder: "Ex.: 5" },
    ],
  },
  {
    nome: "Sementes",
    descricao: "Estima a quantidade de sementes e a população teórica de plantas.",
    campos: [
      { id: "dose", label: "Taxa de sementeira", unidade: "kg/ha", placeholder: "Ex.: 80" },
      { id: "area", label: "Área de cultivo", unidade: "ha", placeholder: "Ex.: 2" },
      { id: "germinacao", label: "Taxa de germinação", unidade: "%", placeholder: "Ex.: 90" },
      { id: "linhas", label: "Distância entre linhas", unidade: "m", placeholder: "Ex.: 0,75" },
      { id: "plantas", label: "Distância entre plantas", unidade: "m", placeholder: "Ex.: 0,25" },
    ],
  },
  {
    nome: "Irrigação",
    descricao: "Calcula o volume de água e, quando existe caudal conhecido, o tempo de rega.",
    campos: [
      { id: "lamina", label: "Lâmina de água", unidade: "mm", placeholder: "Ex.: 25" },
      { id: "area", label: "Área irrigada", unidade: "ha", placeholder: "Ex.: 3" },
      { id: "caudal", label: "Caudal do sistema", unidade: "L/s", placeholder: "Ex.: 5" },
    ],
  },
  {
    nome: "Área",
    descricao: "Converte hectares para outras unidades de superfície.",
    campos: [
      { id: "area", label: "Área", unidade: "ha", placeholder: "Ex.: 10" },
    ],
  },
  {
    nome: "Produtividade",
    descricao: "Estima a produção total a partir do rendimento por hectare.",
    campos: [
      { id: "rendimento", label: "Rendimento esperado", unidade: "kg/ha", placeholder: "Ex.: 2500" },
      { id: "area", label: "Área cultivada", unidade: "ha", placeholder: "Ex.: 4" },
    ],
  },
  {
    nome: "Custos",
    descricao: "Calcula custos, receita bruta e margem financeira estimada.",
    campos: [
      { id: "sementes", label: "Custo das sementes", unidade: "AOA", placeholder: "Ex.: 50000" },
      { id: "fertilizantes", label: "Custo dos fertilizantes", unidade: "AOA", placeholder: "Ex.: 80000" },
      { id: "maoobra", label: "Mão-de-obra", unidade: "AOA", placeholder: "Ex.: 60000" },
      { id: "maquinas", label: "Máquinas e equipamentos", unidade: "AOA", placeholder: "Ex.: 30000" },
      { id: "transporte", label: "Transporte", unidade: "AOA", placeholder: "Ex.: 15000" },
      { id: "outros", label: "Outros custos", unidade: "AOA", placeholder: "Ex.: 10000" },
      { id: "producao", label: "Quantidade vendida", unidade: "kg", placeholder: "Ex.: 5000" },
      { id: "preco", label: "Preço de venda por kg", unidade: "AOA/kg", placeholder: "Ex.: 500" },
    ],
  },
  {
    nome: "Pulverização",
    descricao: "Calcula o volume de calda e a quantidade de produto a preparar.",
    campos: [
      { id: "calda", label: "Volume de aplicação", unidade: "L/ha", placeholder: "Ex.: 200" },
      { id: "area", label: "Área a tratar", unidade: "ha", placeholder: "Ex.: 2" },
      { id: "dose", label: "Dose do produto por 100 L de calda", unidade: "L/100 L", placeholder: "Ex.: 0,5" },
      { id: "tanque", label: "Capacidade do pulverizador", unidade: "L", placeholder: "Ex.: 20" },
    ],
  },
];

function numero(valor: string | undefined): number {
  if (!valor) return 0;
  return Number(valor.replace(",", "."));
}

function formatar(valor: number): string {
  return valor.toLocaleString("pt-PT", {
    maximumFractionDigits: 2,
  });
}

function formatarMoedaAOA(valor: string | undefined): string {
  if (!valor || !valor.trim()) return "Não informado";

  const numeroValor = Number(valor.replace(",", "."));
  if (!Number.isFinite(numeroValor)) return "Valor inválido";

  return `${numeroValor.toLocaleString("pt-AO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} Kz`;
}
function calcular(nome: Calculadora, valores: Record<string, string>): Resultado[] {
  const v = (campo: string) => numero(valores[campo]);
  const area = v("area");

  switch (nome) {
    case "Fertilizantes": {
      const dose = v("dose");
      return dose > 0 && area > 0
        ? [{
            titulo: "Quantidade total de fertilizante",
            valor: dose * area,
            unidade: "kg",
            formula: `${dose} kg/ha × ${area} ha`,
          }]
        : [];
    }

    case "Sementes": {
      const dose = v("dose");
      const germinacao = v("germinacao");
      const linhas = v("linhas");
      const plantas = v("plantas");
      const resultados: Resultado[] = [];

      if (dose > 0 && area > 0) {
        resultados.push({
          titulo: "Sementes necessárias, ajustadas à germinação",
          valor: dose * area / (germinacao > 0 && germinacao <= 100 ? germinacao / 100 : 1),
          unidade: "kg",
          formula: germinacao > 0 && germinacao <= 100
            ? `${dose} × ${area} ÷ (${germinacao}/100)`
            : `${dose} kg/ha × ${area} ha`,
        });
      }

      if (linhas > 0 && plantas > 0 && area > 0) {
        resultados.push({
          titulo: "População teórica de plantas",
          valor: (10000 / (linhas * plantas)) * area,
          unidade: "plantas",
          formula: `(10.000 m² ÷ (${linhas} m × ${plantas} m)) × ${area} ha`,
        });
      }

      return resultados;
    }

    case "Irrigação": {
      const lamina = v("lamina");
      const caudal = v("caudal");
      const resultados: Resultado[] = [];

      if (lamina > 0 && area > 0) {
        const volume = lamina * area * 10;
        resultados.push({
          titulo: "Volume total de água",
          valor: volume,
          unidade: "m³",
          formula: `${lamina} mm × ${area} ha × 10`,
        });

        if (caudal > 0) {
          resultados.push({
            titulo: "Tempo estimado de funcionamento",
            valor: volume * 1000 / (caudal * 3600),
            unidade: "horas",
            formula: `(${volume} m³ × 1.000) ÷ (${caudal} L/s × 3.600)`,
          });
        }
      }

      return resultados;
    }

    case "Área":
      return area > 0
        ? [
            { titulo: "Metros quadrados", valor: area * 10000, unidade: "m²", formula: `${area} ha × 10.000` },
            { titulo: "Quilómetros quadrados", valor: area * 0.01, unidade: "km²", formula: `${area} ha × 0,01` },
            { titulo: "Acres", valor: area * 2.47105, unidade: "acres", formula: `${area} ha × 2,47105` },
          ]
        : [];

    case "Produtividade": {
      const rendimento = v("rendimento");
      return rendimento > 0 && area > 0
        ? [
            { titulo: "Produção total estimada", valor: rendimento * area, unidade: "kg", formula: `${rendimento} kg/ha × ${area} ha` },
            { titulo: "Produção total em toneladas", valor: rendimento * area / 1000, unidade: "t", formula: `(${rendimento} × ${area}) ÷ 1.000` },
          ]
        : [];
    }

    case "Custos": {
      const custo = v("sementes") + v("fertilizantes") + v("maoobra") +
        v("maquinas") + v("transporte") + v("outros");
      const receita = v("producao") * v("preco");
      const margem = receita - custo;

      if (custo === 0 && receita === 0) return [];

      return [
        { titulo: "Custo total de produção", valor: custo, unidade: "AOA", formula: "Sementes + fertilizantes + mão-de-obra + máquinas + transporte + outros" },
        { titulo: "Receita bruta estimada", valor: receita, unidade: "AOA", formula: `${v("producao")} kg × ${v("preco")} AOA/kg` },
        { titulo: "Margem estimada", valor: margem, unidade: "AOA", formula: "Receita bruta − custo total" },
        ...(receita > 0 ? [{
          titulo: "Margem sobre a receita",
          valor: margem / receita * 100,
          unidade: "%",
          formula: `(Margem ÷ receita) × 100`,
        }] : []),
      ];
    }

    case "Pulverização": {
      const calda = v("calda");
      const dose = v("dose");
      const tanque = v("tanque");

      if (calda <= 0 || area <= 0) return [];

      const volume = calda * area;
      const resultados: Resultado[] = [
        { titulo: "Volume total de calda", valor: volume, unidade: "L", formula: `${calda} L/ha × ${area} ha` },
      ];

      if (dose > 0) {
        resultados.push({
          titulo: "Quantidade de produto",
          valor: volume * dose / 100,
          unidade: "L",
          formula: `(${volume} L × ${dose} L) ÷ 100 L`,
        });
      }

      if (tanque > 0) {
        resultados.push({
          titulo: "Número estimado de depósitos",
          valor: volume / tanque,
          unidade: "depósitos",
          formula: `${volume} L ÷ ${tanque} L`,
        });
      }

      return resultados;
    }
  }
}

export default function CalculadoraAgricola() {
  const [ativa, setAtiva] = useState<Calculadora>("Fertilizantes");
  const [valores, setValores] = useState<Record<string, string>>({});
  const [dadosRelatorio, setDadosRelatorio] = useState<{ codigo: string; data: string } | null>(null);
  const [pedidoImpressao, setPedidoImpressao] = useState(false);

  useEffect(() => {
    if (!pedidoImpressao || !dadosRelatorio) return;

    const temporizador = window.setTimeout(() => {
      window.print();
      setPedidoImpressao(false);
    }, 300);

    const orientacoes = (() => {
    switch (ativa) {
      case "Fertilizantes":
        return [
          "Confirme se a dose utilizada corresponde à cultura, ao tipo de solo e à fase de desenvolvimento da plantação.",
          "Sempre que possível, baseie a recomendação numa análise de solo e na composição do fertilizante.",
          "Respeite as instruções do fabricante quanto à aplicação, armazenamento e manuseamento."
        ];
      case "Sementes":
        return [
          "A quantidade calculada considera a taxa de sementeira e, quando indicada, o ajuste pela germinação.",
          "A população apresentada é teórica e depende dos espaçamentos introduzidos; não representa necessariamente o número de plantas estabelecidas no campo.",
          "Verifique a qualidade, a pureza e a taxa de germinação indicadas no rótulo das sementes."
        ];
      case "Irrigação":
        return [
          "O volume calculado corresponde à lâmina de água indicada aplicada à área introduzida.",
          "A necessidade real de rega depende da cultura, da fase de desenvolvimento, do solo, do clima e da eficiência do sistema.",
          "O tempo de funcionamento é uma estimativa que pressupõe caudal constante. Verifique a distribuição e o caudal real do sistema."
        ];
      case "Área":
        return [
          "As conversões são matemáticas e partem da área introduzida em hectares.",
          "Confirme os limites da parcela e o método de medição antes de utilizar os valores em contratos, projectos ou operações de campo."
        ];
      case "Produtividade":
        return [
          "A produção total é uma estimativa obtida pela multiplicação do rendimento esperado pela área cultivada.",
          "O resultado real pode variar em função da variedade, das condições climáticas, do solo, do maneio e das perdas de colheita.",
          "Utilize dados de campo representativos para melhorar a estimativa."
        ];
      case "Custos":
        return [
          "O custo total considera apenas as categorias de despesas introduzidas na calculadora.",
          "A receita bruta é uma estimativa baseada na quantidade vendida e no preço indicado.",
          "A margem calculada não deve ser interpretada automaticamente como lucro líquido: podem existir impostos, encargos, perdas e outras despesas não incluídas."
        ];
      case "Pulverização":
        return [
          "Confirme sempre o registo, o rótulo e a dose autorizada do produto para a cultura e finalidade pretendidas.",
          "A quantidade de produto calculada utiliza a dose indicada por 100 litros de calda; não equivale a uma recomendação de dose por hectare.",
          "Calibre o pulverizador e utilize equipamento de protecção individual. Evite aplicações em condições meteorológicas inadequadas."
        ];
      default:
        return ["Verifique os dados introduzidos e confirme os resultados antes da sua utilização."];
    }
  })();
  return () => window.clearTimeout(temporizador);
  }, [pedidoImpressao, dadosRelatorio]);

  function gerarRelatorio() {
    const agora = new Date();
    const codigo = `AGI-${agora.getFullYear()}${String(agora.getMonth() + 1).padStart(2, "0")}${String(agora.getDate()).padStart(2, "0")}-${String(agora.getHours()).padStart(2, "0")}${String(agora.getMinutes()).padStart(2, "0")}${String(agora.getSeconds()).padStart(2, "0")}`;

    setDadosRelatorio({
      codigo,
      data: agora.toLocaleString("pt-PT"),
    });
    setPedidoImpressao(true);
  }

  const selecionada = calculadoras.find((item) => item.nome === ativa)!;

  const resultados = useMemo(
    () => calcular(ativa, valores),
    [ativa, valores],
  );

  function atualizar(campo: string, valor: string) {
    setValores((anterior) => ({ ...anterior, [campo]: valor }));
  }

  function limpar() {
    setValores({});
  }

  const orientacoes = (() => {
    switch (ativa) {
      case "Fertilizantes":
        return [
          "Confirme se a dose utilizada corresponde à cultura, ao tipo de solo e à fase de desenvolvimento da plantação.",
          "Sempre que possível, baseie a recomendação numa análise de solo e na composição do fertilizante.",
          "Respeite as instruções do fabricante quanto à aplicação, armazenamento e manuseamento."
        ];
      case "Sementes":
        return [
          "A quantidade calculada considera a taxa de sementeira e, quando indicada, o ajuste pela germinação.",
          "A população apresentada é teórica e depende dos espaçamentos introduzidos; não representa necessariamente o número de plantas estabelecidas no campo.",
          "Verifique a qualidade, a pureza e a taxa de germinação indicadas no rótulo das sementes."
        ];
      case "Irrigação":
        return [
          "O volume calculado corresponde à lâmina de água indicada aplicada à área introduzida.",
          "A necessidade real de rega depende da cultura, da fase de desenvolvimento, do solo, do clima e da eficiência do sistema.",
          "O tempo de funcionamento é uma estimativa que pressupõe caudal constante. Verifique a distribuição e o caudal real do sistema."
        ];
      case "Área":
        return [
          "As conversões são matemáticas e partem da área introduzida em hectares.",
          "Confirme os limites da parcela e o método de medição antes de utilizar os valores em contratos, projectos ou operações de campo."
        ];
      case "Produtividade":
        return [
          "A produção total é uma estimativa obtida pela multiplicação do rendimento esperado pela área cultivada.",
          "O resultado real pode variar em função da variedade, das condições climáticas, do solo, do maneio e das perdas de colheita.",
          "Utilize dados de campo representativos para melhorar a estimativa."
        ];
      case "Custos":
        return [
          "O custo total considera apenas as categorias de despesas introduzidas na calculadora.",
          "A receita bruta é uma estimativa baseada na quantidade vendida e no preço indicado.",
          "A margem calculada não deve ser interpretada automaticamente como lucro líquido: podem existir impostos, encargos, perdas e outras despesas não incluídas."
        ];
      case "Pulverização":
        return [
          "Confirme sempre o registo, o rótulo e a dose autorizada do produto para a cultura e finalidade pretendidas.",
          "A quantidade de produto calculada utiliza a dose indicada por 100 litros de calda; não equivale a uma recomendação de dose por hectare.",
          "Calibre o pulverizador e utilize equipamento de protecção individual. Evite aplicações em condições meteorológicas inadequadas."
        ];
      default:
        return ["Verifique os dados introduzidos e confirme os resultados antes da sua utilização."];
    }
  })();
  return (
    <section className="agro-calculadora-print mx-auto max-w-7xl px-5 py-10 md:px-8">
      <div className="mb-8">
        <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">
          AGROINOVA ANGOLA · FERRAMENTAS TÉCNICAS
        </p>
        <h2 className="mt-2 text-3xl font-black text-slate-900 md:text-4xl">
          Calculadora Agrícola
        </h2>
        <p className="mt-3 max-w-3xl leading-7 text-slate-600">
          Ferramentas de apoio ao planeamento agrícola, com cálculos de
          quantidades, áreas, água, produção, custos e pulverização.
        </p>
      </div>

      <div className="mb-6 flex justify-end print:hidden">
        <button
          type="button"
          onClick={gerarRelatorio}
          className="rounded-xl bg-[#166534] px-6 py-3 text-sm font-black text-white shadow-md transition hover:bg-[#14532d]"
        >
          Gerar relatório técnico / PDF
        </button>
      </div>
      <div className="mb-8 flex gap-2 overflow-x-auto pb-2 print:hidden">
        {calculadoras.map((item) => (
          <button
            key={item.nome}
            type="button"
            onClick={() => setAtiva(item.nome)}
            className={`shrink-0 rounded-xl border px-4 py-3 text-sm font-bold transition ${
              ativa === item.nome
                ? "border-[#166534] bg-[#166534] text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-emerald-600 hover:text-emerald-800"
            }`}
          >
            {item.nome}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h3 className="text-xl font-black text-slate-900">{selecionada.nome}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {selecionada.descricao}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {selecionada.campos.map((campo) => (
              <label key={campo.id} className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">
                  {campo.label}
                </span>
                <div className="flex overflow-hidden rounded-xl border border-slate-300 focus-within:border-emerald-700 focus-within:ring-2 focus-within:ring-emerald-100">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    value={valores[campo.id] ?? ""}
                    onChange={(evento) => atualizar(campo.id, evento.target.value)}
                    placeholder={campo.placeholder}
                    className="min-w-0 flex-1 bg-white px-4 py-3 text-slate-900 outline-none"
                  />
                  <span className="flex items-center bg-slate-50 px-3 text-xs font-bold text-slate-500">
                    {campo.unidade}
                  </span>
                </div>
              </label>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              Introduza os valores para actualizar os resultados.
            </p>
            <button
              type="button"
              onClick={limpar}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50 print:hidden"
            >
              Limpar campos
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-6">
          <p className="text-xs font-black uppercase tracking-widest text-emerald-800">
            Resultado dos cálculos
          </p>

          {resultados.length > 0 ? (
            <div className="mt-5 space-y-4">
              {resultados.map((resultado) => (
                <div
                  key={resultado.titulo}
                  className="rounded-xl border border-emerald-100 bg-white p-4"
                >
                  <p className="text-sm font-bold text-slate-600">
                    {resultado.titulo}
                  </p>
                  <p className="mt-2 text-2xl font-black text-[#166534]">
                    {formatar(resultado.valor)}{" "}
                    <span className="text-sm font-bold">{resultado.unidade}</span>
                  </p>
                  <p className="mt-2 text-xs leading-5 text-slate-500">
                    Fórmula: {resultado.formula}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-dashed border-emerald-200 bg-white p-6 text-sm leading-6 text-slate-500">
              Preencha os campos necessários para visualizar os resultados
              e as fórmulas utilizadas.
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-5">
        <p className="text-sm font-black text-amber-900">
          Nota técnica e responsabilidade de utilização
        </p>
        <p className="mt-2 text-sm leading-6 text-amber-900/80">
          Os resultados são estimativas matemáticas baseadas nos valores
          introduzidos pelo utilizador. Não substituem análises de solo,
          recomendações técnicas específicas da cultura, calibração dos
          equipamentos ou orientação de um profissional agrário. Na
          pulverização, confirme sempre o rótulo e a dose autorizada do produto.
        </p>
      </div>
      <section className="agro-relatorio-print">
        <header className="agro-relatorio-cabecalho">
          <div className="agro-relatorio-identidade">
            <p className="agro-relatorio-marca">AGROINOVA ANGOLA</p>
            <p className="agro-relatorio-slogan">
              Conhecimento, Tecnologia e Inovação ao Serviço do Campo Angolano
            </p>
          </div>
          <div className="agro-relatorio-tipo">
            <span>DOCUMENTO TÉCNICO</span>
            <strong>Relatório de cálculo agrícola</strong>
          </div>
        </header>

        <div className="agro-relatorio-linha" />

        <div className="agro-relatorio-identificacao">
          <div>
            <p className="agro-relatorio-etiqueta">IDENTIFICAÇÃO DO RELATÓRIO</p>
            <h1>Relatório técnico — {ativa}</h1>
            <p className="agro-relatorio-descricao">{selecionada.descricao}</p>
          </div>
          <div className="agro-relatorio-codigo">
            <span>Código do documento</span>
            <strong>{dadosRelatorio?.codigo ?? "A gerar"}</strong>
            <span>Data de emissão</span>
            <strong>{dadosRelatorio?.data ?? "A gerar"}</strong>
          </div>
        </div>

        <section className="agro-relatorio-seccao">
          <h2>1. Dados introduzidos</h2>
          <table className="agro-relatorio-tabela">
            <thead>
              <tr><th>Parâmetro</th><th>Valor introduzido</th><th>Unidade</th></tr>
            </thead>
            <tbody>
              {selecionada.campos.map((campo) => (
                <tr key={campo.id}>
                  <td>{campo.label}</td>
                  <td>
                    {campo.unidade === "AOA" || campo.unidade === "AOA/kg"
                      ? formatarMoedaAOA(valores[campo.id])
                      : valores[campo.id]?.trim() || "Não informado"}
                  </td>
                  <td>{campo.unidade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="agro-relatorio-seccao">
          <h2>2. Resultados dos cálculos</h2>
          {resultados.length > 0 ? (
            <table className="agro-relatorio-tabela">
              <thead>
                <tr><th>Indicador</th><th>Resultado</th><th>Fórmula aplicada</th></tr>
              </thead>
              <tbody>
                {resultados.map((resultado) => (
                  <tr key={resultado.titulo}>
                    <td>{resultado.titulo}</td>
                    <td className="agro-relatorio-valor">
                      {formatar(resultado.valor)} {resultado.unidade}
                    </td>
                    <td>{resultado.formula}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="agro-relatorio-aviso">
              Não existem dados suficientes para produzir resultados nesta modalidade.
              Preencha os campos necessários e gere novamente o relatório.
            </p>
          )}
        </section>

        <section className="agro-relatorio-seccao">
          <h2>3. Interpretação dos resultados</h2>
          {resultados.length > 0 ? (
            <p>
              A modalidade {ativa} produziu {resultados.length} resultado(s)
              com base nos parâmetros introduzidos. Os valores apresentados
              representam cálculos derivados desses dados e devem ser
              interpretados de acordo com as respectivas unidades e fórmulas.
            </p>
          ) : (
            <p>Não foi possível efectuar uma interpretação quantitativa porque faltam dados de entrada suficientes.</p>
          )}
        </section>

        <section className="agro-relatorio-seccao">
          <h2>4. Orientações técnicas</h2>
          <ul>
            {orientacoes.map((orientacao, indice) => (
              <li key={indice}>{orientacao}</li>
            ))}
          </ul>
        </section>

        <section className="agro-relatorio-nota">
          <h2>5. Limitações e responsabilidade de utilização</h2>
          <p>
            Este documento é gerado automaticamente pela plataforma AGROINOVA ANGOLA.
            Os resultados são estimativas matemáticas baseadas exclusivamente nos
            valores introduzidos pelo utilizador. Não constituem, por si só, uma
            recomendação agronómica validada, uma análise laboratorial ou uma
            certificação técnica. A sua aplicação prática exige a verificação dos
            dados, das condições locais e das normas aplicáveis, bem como orientação
            de um profissional qualificado sempre que necessário.
          </p>
        </section>

        <footer className="agro-relatorio-rodape">
          <strong>AGROINOVA ANGOLA</strong>
          <span>Plataforma Nacional de Investigação, Conhecimento e Inovação Agropecuária</span>
          <span>Documento gerado automaticamente · {dadosRelatorio?.codigo ?? ""}</span>
        </footer>
      </section>
    <style jsx global>{`
      .agro-relatorio-print {
        display: none;
      }

      @page {
        size: A4;
        margin: 13mm;
      }

      @media print {
        html, body {
          background: #ffffff !important;
          margin: 0 !important;
          padding: 0 !important;
        }

        body * {
          visibility: hidden !important;
        }

        .agro-relatorio-print,
        .agro-relatorio-print * {
          visibility: visible !important;
        }

        .agro-relatorio-print {
          display: block !important;
          position: absolute !important;
          inset: 0 !important;
          width: 100% !important;
          min-height: 100vh !important;
          box-sizing: border-box !important;
          padding: 8mm !important;
          color: #1e293b !important;
          position: absolute !important;
          background-color: #ffffff !important;
          background-image: none !important;
          font-family: Arial, Helvetica, sans-serif !important;
          font-size: 10pt !important;
          line-height: 1.5 !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }

        .agro-relatorio-print::before {
          content: "" !important;
          position: fixed !important;
          inset: 12% 8% !important;
          background-image: url('/imagens/agroinova-hero.png') !important;
          background-position: center !important;
          background-size: contain !important;
          background-repeat: no-repeat !important;
          opacity: 0.10 !important;
          z-index: 0 !important;
          pointer-events: none !important;
        }

        .agro-relatorio-print > * {
          position: relative !important;
          z-index: 1 !important;
        }
        .agro-relatorio-cabecalho {
          display: flex !important;
          justify-content: space-between !important;
          align-items: center !important;
          gap: 16px !important;
          padding: 5px 0 15px !important;
        }

        .agro-relatorio-marca {
          margin: 0 !important;
          color: #166534 !important;
          font-size: 21pt !important;
          font-weight: 900 !important;
          letter-spacing: 1.5px !important;
        }

        .agro-relatorio-slogan {
          max-width: 330px !important;
          margin: 3px 0 0 !important;
          color: #64748b !important;
          font-size: 8pt !important;
        }

        .agro-relatorio-tipo {
          display: flex !important;
          flex-direction: column !important;
          text-align: right !important;
          gap: 3px !important;
        }

        .agro-relatorio-tipo span,
        .agro-relatorio-etiqueta {
          color: #166534 !important;
          font-size: 7pt !important;
          font-weight: 800 !important;
          letter-spacing: 1px !important;
        }

        .agro-relatorio-tipo strong {
          color: #334155 !important;
          font-size: 9pt !important;
        }

        .agro-relatorio-linha {
          height: 4px !important;
          margin-bottom: 20px !important;
          background: linear-gradient(90deg, #14532d, #22c55e, #dcfce7) !important;
        }

        .agro-relatorio-identificacao {
          display: flex !important;
          justify-content: space-between !important;
          gap: 18px !important;
          margin-bottom: 20px !important;
        }

        .agro-relatorio-identificacao h1 {
          margin: 5px 0 !important;
          color: #14532d !important;
          font-size: 19pt !important;
          font-weight: 800 !important;
        }

        .agro-relatorio-descricao {
          color: #64748b !important;
          font-size: 9pt !important;
        }

        .agro-relatorio-codigo {
          min-width: 155px !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 2px !important;
          padding: 10px !important;
          border: 1px solid #d1e7d6 !important;
          border-radius: 7px !important;
          background: rgba(240,253,244,0.8) !important;
          font-size: 8pt !important;
        }

        .agro-relatorio-codigo span {
          color: #64748b !important;
        }

        .agro-relatorio-codigo strong {
          margin-bottom: 5px !important;
          color: #14532d !important;
        }

        .agro-relatorio-seccao {
          margin: 18px 0 !important;
          break-inside: avoid !important;
        }

        .agro-relatorio-seccao h2,
        .agro-relatorio-nota h2 {
          margin: 0 0 9px !important;
          padding-bottom: 6px !important;
          border-bottom: 1px solid #bbd9c2 !important;
          color: #166534 !important;
          font-size: 11pt !important;
          font-weight: 800 !important;
        }

        .agro-relatorio-tabela {
          width: 100% !important;
          border-collapse: collapse !important;
          font-size: 8.5pt !important;
        }

        .agro-relatorio-tabela th {
          padding: 8px !important;
          background: #e8f3eb !important;
          color: #14532d !important;
          text-align: left !important;
          font-weight: 800 !important;
        }

        .agro-relatorio-tabela td {
          padding: 7px 8px !important;
          border-bottom: 1px solid #dce7df !important;
          vertical-align: top !important;
          overflow-wrap: anywhere !important;
        }

        .agro-relatorio-valor {
          color: #166534 !important;
          font-weight: 800 !important;
        }

        .agro-relatorio-seccao p,
        .agro-relatorio-seccao li,
        .agro-relatorio-nota p {
          font-size: 9pt !important;
        }

        .agro-relatorio-seccao ul {
          padding-left: 20px !important;
        }

        .agro-relatorio-seccao li {
          margin-bottom: 6px !important;
        }

        .agro-relatorio-nota {
          margin-top: 20px !important;
          padding: 12px !important;
          border: 1px solid #d5e5d8 !important;
          border-left: 4px solid #166534 !important;
          background: rgba(240,253,244,0.8) !important;
          break-inside: avoid !important;
        }

        .agro-relatorio-rodape {
          display: flex !important;
          flex-direction: column !important;
          gap: 2px !important;
          margin-top: 28px !important;
          padding-top: 10px !important;
          border-top: 2px solid #166534 !important;
          color: #64748b !important;
          font-size: 7pt !important;
          text-align: center !important;
        }

        .agro-relatorio-rodape strong {
          color: #166534 !important;
          font-size: 9pt !important;
        }

        .agro-relatorio-aviso {
          padding: 12px !important;
          border: 1px solid #e5c98a !important;
          background: #fffbeb !important;
        }

        .agro-calculadora-print {
          display: contents !important;
          visibility: hidden !important;
        }
      }
    `}</style>
    </section>
  );
}