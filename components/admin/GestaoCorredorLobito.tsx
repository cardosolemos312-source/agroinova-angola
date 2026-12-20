"use client";

import { useEffect, useState } from "react";

type TipoRegisto = "producao" | "transporte" | "infraestruturas" | "agroindustrias" | "oportunidades";
type EstadoValidacao = "pendente" | "em_revisao" | "publicado" | "rejeitado" | "rascunho" | "validado";
type Registo = Record<string, any> & { id: string };

type Campo = {
  nome: string;
  titulo: string;
  tipo?: "text" | "number" | "date" | "textarea" | "select" | "checkbox";
  obrigatorio?: boolean;
  opcoes?: string[];
};

const provincias = [
  "Benguela",
  "Huambo",
  "Bié",
  "Moxico",
  "Moxico Leste",
];

const camposProducao: Campo[] = [
  { nome: "provincia", titulo: "Província", tipo: "select", opcoes: provincias, obrigatorio: true },
  { nome: "municipio", titulo: "Município" },
  { nome: "comuna", titulo: "Comuna" },
  { nome: "localidade", titulo: "Localidade" },
  { nome: "cultura", titulo: "Cultura", obrigatorio: true },
  { nome: "variedade", titulo: "Variedade" },
  { nome: "grupo_cultura", titulo: "Grupo de cultura" },
  { nome: "campanha", titulo: "Campanha agrícola" },
  { nome: "ano", titulo: "Ano", tipo: "number", obrigatorio: true },
  { nome: "area_semeada", titulo: "Área semeada (ha)", tipo: "number" },
  { nome: "area_colhida", titulo: "Área colhida (ha)", tipo: "number" },
  { nome: "quantidade_produzida", titulo: "Quantidade produzida (toneladas)", tipo: "number", obrigatorio: true },
  { nome: "unidade_producao", titulo: "Unidade de produção" },
  { nome: "produtividade", titulo: "Produtividade (toneladas/ha)", tipo: "number" },
  { nome: "valor_producao", titulo: "Valor da produção", tipo: "number" },
  { nome: "moeda", titulo: "Moeda" },
  { nome: "fonte", titulo: "Fonte dos dados" },
  { nome: "fonte_url", titulo: "URL da fonte" },
  { nome: "data_referencia", titulo: "Data de referência", tipo: "date" },
  { nome: "data_verificacao", titulo: "Data de verificação", tipo: "date" },
  { nome: "levantamento_pendente", titulo: "Levantamento ainda pendente", tipo: "checkbox" },
  { nome: "observacoes", titulo: "Observações", tipo: "textarea" },
];

const camposTransporte: Campo[] = [
  { nome: "mercadoria", titulo: "Mercadoria", obrigatorio: true },
  { nome: "categoria_mercadoria", titulo: "Categoria da mercadoria" },
  { nome: "produto_agropecuario", titulo: "Produto agropecuário", tipo: "checkbox" },
  { nome: "origem", titulo: "Origem", obrigatorio: true },
  { nome: "provincia_origem", titulo: "Província de origem", tipo: "select", opcoes: provincias },
  { nome: "municipio_origem", titulo: "Município de origem" },
  { nome: "destino", titulo: "Destino", obrigatorio: true },
  { nome: "provincia_destino", titulo: "Província de destino", tipo: "select", opcoes: provincias },
  { nome: "municipio_destino", titulo: "Município de destino" },
  { nome: "modalidade", titulo: "Modalidade", tipo: "select", opcoes: ["Ferroviário", "Rodoviário", "Marítimo", "Multimodal"], obrigatorio: true },
  { nome: "operador", titulo: "Operador" },
  { nome: "tipo_fluxo", titulo: "Tipo de fluxo" },
  { nome: "quantidade", titulo: "Quantidade", tipo: "number", obrigatorio: true },
  { nome: "unidade", titulo: "Unidade", tipo: "select", opcoes: ["toneladas", "kg", "unidades", "contentores"] },
  { nome: "ano", titulo: "Ano", tipo: "number", obrigatorio: true },
  { nome: "mes", titulo: "Mês", tipo: "number" },
  { nome: "periodo_inicio", titulo: "Início do período", tipo: "date" },
  { nome: "periodo_fim", titulo: "Fim do período", tipo: "date" },
  { nome: "valor_mercadoria", titulo: "Valor da mercadoria", tipo: "number" },
  { nome: "moeda", titulo: "Moeda" },
  { nome: "fonte", titulo: "Fonte dos dados" },
  { nome: "fonte_url", titulo: "URL da fonte" },
  { nome: "data_referencia", titulo: "Data de referência", tipo: "date" },
  { nome: "data_verificacao", titulo: "Data de verificação", tipo: "date" },
  { nome: "levantamento_pendente", titulo: "Levantamento ainda pendente", tipo: "checkbox" },
  { nome: "observacoes", titulo: "Observações", tipo: "textarea" },
];


const camposInfraestruturas: Campo[] = [
  { nome: "nome", titulo: "Nome da infraestrutura", obrigatorio: true },
  { nome: "categoria", titulo: "Categoria", tipo: "select", opcoes: ["ferrovia", "estrada", "porto", "estacao", "armazem", "silo", "centro_recolha", "frio_conservacao", "terminal_logistico", "outra"], obrigatorio: true },
  { nome: "descricao", titulo: "Descrição", tipo: "textarea" },
  { nome: "provincia", titulo: "Província", tipo: "select", opcoes: provincias },
  { nome: "municipio", titulo: "Município" },
  { nome: "comuna", titulo: "Comuna" },
  { nome: "localidade", titulo: "Localidade" },
  { nome: "latitude", titulo: "Latitude", tipo: "number" },
  { nome: "longitude", titulo: "Longitude", tipo: "number" },
  { nome: "capacidade", titulo: "Capacidade", tipo: "number" },
  { nome: "unidade_capacidade", titulo: "Unidade da capacidade" },
  { nome: "operador", titulo: "Operador" },
  { nome: "estado_operacional", titulo: "Estado operacional", tipo: "select", opcoes: ["operacional", "parcialmente_operacional", "inoperacional", "em_construcao", "por_verificar"] },
  { nome: "origem_dado", titulo: "Origem do dado", tipo: "select", opcoes: ["fonte_oficial", "levantamento_campo", "fonte_secundaria", "estimativa", "por_confirmar"] },
  { nome: "fonte", titulo: "Fonte dos dados" },
  { nome: "fonte_url", titulo: "URL da fonte" },
  { nome: "data_referencia", titulo: "Data de referência", tipo: "date" },
  { nome: "data_verificacao", titulo: "Data de verificação", tipo: "date" },
  { nome: "levantamento_pendente", titulo: "Levantamento ainda pendente", tipo: "checkbox" },
  { nome: "observacoes", titulo: "Observações", tipo: "textarea" },
];

const camposAgroindustrias: Campo[] = [
  { nome: "nome", titulo: "Nome da agroindústria", obrigatorio: true },
  { nome: "tipo_transformacao", titulo: "Tipo de transformação", obrigatorio: true },
  { nome: "descricao", titulo: "Descrição", tipo: "textarea" },
  { nome: "produtos_processados", titulo: "Produtos processados (separados por vírgulas)", tipo: "textarea" },
  { nome: "materias_primas", titulo: "Matérias-primas (separadas por vírgulas)", tipo: "textarea" },
  { nome: "provincia", titulo: "Província", tipo: "select", opcoes: provincias },
  { nome: "municipio", titulo: "Município" },
  { nome: "comuna", titulo: "Comuna" },
  { nome: "localidade", titulo: "Localidade" },
  { nome: "latitude", titulo: "Latitude", tipo: "number" },
  { nome: "longitude", titulo: "Longitude", tipo: "number" },
  { nome: "capacidade_instalada", titulo: "Capacidade instalada", tipo: "number" },
  { nome: "capacidade_utilizada", titulo: "Capacidade utilizada", tipo: "number" },
  { nome: "unidade_capacidade", titulo: "Unidade da capacidade" },
  { nome: "operador", titulo: "Operador" },
  { nome: "estado_operacional", titulo: "Estado operacional", tipo: "select", opcoes: ["operacional", "parcialmente_operacional", "inoperacional", "em_construcao", "por_verificar"] },
  { nome: "origem_dado", titulo: "Origem do dado", tipo: "select", opcoes: ["fonte_oficial", "levantamento_campo", "fonte_secundaria", "estimativa", "por_confirmar"] },
  { nome: "fonte", titulo: "Fonte dos dados" },
  { nome: "fonte_url", titulo: "URL da fonte" },
  { nome: "data_referencia", titulo: "Data de referência", tipo: "date" },
  { nome: "data_verificacao", titulo: "Data de verificação", tipo: "date" },
  { nome: "levantamento_pendente", titulo: "Levantamento ainda pendente", tipo: "checkbox" },
  { nome: "observacoes", titulo: "Observações", tipo: "textarea" },
];

const camposOportunidades: Campo[] = [
  { nome: "titulo", titulo: "Título da oportunidade", obrigatorio: true },
  { nome: "categoria", titulo: "Categoria", tipo: "select", opcoes: ["producao", "armazenamento", "logistica", "transformacao", "comercializacao", "infraestrutura", "servicos", "investimento", "outra"], obrigatorio: true },
  { nome: "descricao", titulo: "Descrição da oportunidade", tipo: "textarea", obrigatorio: true },
  { nome: "provincia", titulo: "Província", tipo: "select", opcoes: provincias },
  { nome: "municipio", titulo: "Município" },
  { nome: "comuna", titulo: "Comuna" },
  { nome: "localidade", titulo: "Localidade" },
  { nome: "latitude", titulo: "Latitude", tipo: "number" },
  { nome: "longitude", titulo: "Longitude", tipo: "number" },
  { nome: "promotor", titulo: "Promotor" },
  { nome: "investimento_estimado", titulo: "Investimento estimado", tipo: "number" },
  { nome: "moeda", titulo: "Moeda" },
  { nome: "necessidades", titulo: "Necessidades", tipo: "textarea" },
  { nome: "produtos_ou_servicos", titulo: "Produtos ou serviços", tipo: "textarea" },
  { nome: "estado_projecto", titulo: "Estado do projecto", tipo: "select", opcoes: ["identificado", "em_estudo", "em_estruturação", "em_execucao", "concluido", "suspenso"] },
  { nome: "origem_dado", titulo: "Origem do dado", tipo: "select", opcoes: ["fonte_oficial", "promotor", "levantamento_campo", "fonte_secundaria", "estimativa", "por_confirmar"] },
  { nome: "fonte", titulo: "Fonte dos dados" },
  { nome: "fonte_url", titulo: "URL da fonte" },
  { nome: "data_referencia", titulo: "Data de referência", tipo: "date" },
  { nome: "data_verificacao", titulo: "Data de verificação", tipo: "date" },
  { nome: "levantamento_pendente", titulo: "Levantamento ainda pendente", tipo: "checkbox" },
  { nome: "observacoes", titulo: "Observações", tipo: "textarea" },
];
const cartao: React.CSSProperties = {
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: 12,
  padding: 20,
};

const inputEstilo: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid #cbd5e1",
  borderRadius: 8,
  fontSize: 14,
  background: "#ffffff",
  color: "#0f172a",
};

const botao: React.CSSProperties = {
  border: 0,
  borderRadius: 8,
  padding: "10px 15px",
  cursor: "pointer",
  fontWeight: 700,
};

const vazio = (tipo: TipoRegisto): Record<string, any> => ({
  ano: new Date().getFullYear(),
  unidade_area: "ha",
  unidade_producao: "toneladas",
  unidade: "toneladas",
  moeda: "AOA",
  estado_validacao: tipo === "infraestruturas" || tipo === "agroindustrias" || tipo === "oportunidades" ? "em_revisao" : "pendente",
  estado_operacional: "por_verificar",
  estado_projecto: "identificado",
  origem_dado:
    tipo === "infraestruturas" ||
    tipo === "agroindustrias" ||
    tipo === "oportunidades"
      ? "por_confirmar"
      : "registo_administrativo",
  produtos_processados: [],
  materias_primas: [],
  levantamento_pendente: false,
});

export default function GestaoCorredorLobito() {
  const [tipo, setTipo] = useState<TipoRegisto>("producao");
  const [registos, setRegistos] = useState<Registo[]>([]);
  const [formulario, setFormulario] = useState<Record<string, any>>(vazio("producao"));
  const [editando, setEditando] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [aGuardar, setAGuardar] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const campos = tipo === "producao" ? camposProducao : tipo === "transporte" ? camposTransporte : tipo === "infraestruturas" ? camposInfraestruturas : tipo === "agroindustrias" ? camposAgroindustrias : camposOportunidades;

  async function carregar(tipoAtual = tipo) {
    setCarregando(true);
    setErro("");

    try {
      const resposta = await fetch(
        `/api/admin/corredor-lobito?tipo=${tipoAtual}`,
        { cache: "no-store" }
      );
      const resultado = await resposta.json();

      if (!resposta.ok || !resultado.sucesso) {
        throw new Error(resultado.erro || "Não foi possível carregar os registos.");
      }

      setRegistos(Array.isArray(resultado.registos) ? resultado.registos : []);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao carregar os registos.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregar(tipo);
  }, [tipo]);

  function mudarTipo(novoTipo: TipoRegisto) {
    setTipo(novoTipo);
    setFormulario(vazio(novoTipo));
    setEditando(null);
    setErro("");
    setSucesso("");
  }

  function alterarCampo(nome: string, valor: any) {
    setFormulario((anterior) => ({ ...anterior, [nome]: valor }));
  }

  function novoRegisto() {
    setFormulario(vazio(tipo));
    setEditando(null);
    setErro("");
    setSucesso("");
  }

  function editarRegisto(registo: Registo) {
    const dados: Record<string, any> = {};

    for (const campo of campos) {
      dados[campo.nome] = campo.nome === "produtos_processados" || campo.nome === "materias_primas"
        ? (Array.isArray(registo[campo.nome]) ? registo[campo.nome].join(", ") : "")
        : registo[campo.nome] ?? (campo.tipo === "checkbox" ? false : "");
    }

    dados.estado_validacao = registo.estado_validacao ?? (["infraestruturas", "agroindustrias", "oportunidades"].includes(tipo) ? "em_revisao" : "pendente");
    setFormulario(dados);
    setEditando(registo.id);
    setErro("");
    setSucesso("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function guardar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setAGuardar(true);
    setErro("");
    setSucesso("");

    try {
      const metodo = editando ? "PATCH" : "POST";
      const dadosEnvio = { ...formulario };

      if (tipo === "agroindustrias") {
        dadosEnvio.produtos_processados = String(dadosEnvio.produtos_processados ?? "").split(",").map((item: string) => item.trim()).filter(Boolean);
        dadosEnvio.materias_primas = String(dadosEnvio.materias_primas ?? "").split(",").map((item: string) => item.trim()).filter(Boolean);
      }

      const corpo = editando
        ? { tipo, id: editando, dados: dadosEnvio }
        : { tipo, dados: dadosEnvio };

      const resposta = await fetch("/api/admin/corredor-lobito", {
        method: metodo,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      });

      const resultado = await resposta.json();

      if (!resposta.ok || !resultado.sucesso) {
        throw new Error(resultado.erro || "Não foi possível guardar o registo.");
      }

      setSucesso(editando ? "Registo actualizado com sucesso." : "Registo criado com sucesso.");
      setFormulario(vazio(tipo));
      setEditando(null);
      await carregar(tipo);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao guardar o registo.");
    } finally {
      setAGuardar(false);
    }
  }

  async function eliminar(registo: Registo) {
    const identificacao = tipo === "producao"
      ? `${registo.cultura} — ${registo.provincia} — ${registo.ano}`
      : `${registo.mercadoria} — ${registo.origem} → ${registo.destino}`;

    if (!window.confirm(`Confirma a eliminação deste registo?\n${identificacao}`)) {
      return;
    }

    setErro("");
    setSucesso("");

    try {
      const resposta = await fetch("/api/admin/corredor-lobito", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo, id: registo.id }),
      });

      const resultado = await resposta.json();

      if (!resposta.ok || !resultado.sucesso) {
        throw new Error(resultado.erro || "Não foi possível eliminar o registo.");
      }

      if (editando === registo.id) novoRegisto();

      setSucesso("Registo eliminado com sucesso.");
      await carregar(tipo);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao eliminar o registo.");
    }
  }

  async function alterarEstado(registo: Registo, estado: EstadoValidacao) {
    setErro("");
    setSucesso("");

    const estadoFinal: EstadoValidacao =
      ["infraestruturas", "agroindustrias", "oportunidades"].includes(tipo)
        ? (estado === "publicado" ? "publicado" : estado === "em_revisao" ? "em_revisao" : estado === "validado" ? "validado" : "rascunho")
        : estado;

    try {
      const resposta = await fetch("/api/admin/corredor-lobito", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo,
          id: registo.id,
          dados: { estado_validacao: estadoFinal },
        }),
      });

      const resultado = await resposta.json();

      if (!resposta.ok || !resultado.sucesso) {
        throw new Error(resultado.erro || "Não foi possível alterar o estado.");
      }

      setSucesso(`Estado alterado para ${estado}.`);
      await carregar(tipo);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao alterar o estado.");
    }
  }

  function campoFormulario(campo: Campo) {
    const valor = formulario[campo.nome] ?? "";

    return (
      <label key={campo.nome} style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 700, color: "#334155" }}>
        {campo.titulo}{campo.obrigatorio ? " *" : ""}
        {campo.tipo === "checkbox" ? (
          <input
            type="checkbox"
            checked={Boolean(valor)}
            onChange={(e) => alterarCampo(campo.nome, e.target.checked)}
            style={{ width: 18, height: 18 }}
          />
        ) : campo.tipo === "textarea" ? (
          <textarea
            value={valor}
            onChange={(e) => alterarCampo(campo.nome, e.target.value)}
            rows={3}
            style={inputEstilo}
          />
        ) : campo.tipo === "select" ? (
          <select
            value={valor}
            required={campo.obrigatorio}
            onChange={(e) => alterarCampo(campo.nome, e.target.value)}
            style={inputEstilo}
          >
            <option value="">Seleccionar</option>
            {(campo.opcoes ?? []).map((opcao) => (
              <option key={opcao} value={opcao}>{opcao}</option>
            ))}
          </select>
        ) : (
          <input
            type={campo.tipo ?? "text"}
            value={valor}
            required={campo.obrigatorio}
            min={campo.tipo === "number" ? 0 : undefined}
            step={campo.tipo === "number" ? "any" : undefined}
            onChange={(e) => alterarCampo(
              campo.nome,
              campo.tipo === "number" && e.target.value !== ""
                ? Number(e.target.value)
                : e.target.value
            )}
            style={inputEstilo}
          />
        )}
      </label>
    );
  }

  function nomeRegisto(registo: Registo) {
    if (tipo === "producao") return `${registo.cultura ?? "Cultura não identificada"} — ${registo.provincia ?? ""}`;
    if (tipo === "transporte") return `${registo.mercadoria ?? "Mercadoria não identificada"} — ${registo.origem ?? ""} → ${registo.destino ?? ""}`;
    if (tipo === "infraestruturas" || tipo === "agroindustrias") return `${registo.nome ?? "Registo sem nome"} — ${registo.provincia ?? ""}`;
    return `${registo.titulo ?? "Oportunidade sem título"} — ${registo.provincia ?? ""}`;
  }

  function estadoCor(estado: string) {
    if (estado === "publicado") return "#166534";
    if (estado === "rejeitado") return "#b91c1c";
    return "#a16207";
  }

  return (
    <section style={{ display: "grid", gap: 20 }}>
      <div style={cartao}>
        <p style={{ color: "#166534", fontSize: 11, fontWeight: 800, letterSpacing: 1 }}>
          AGROINOVA ANGOLA · GESTÃO TERRITORIAL
        </p>
        <h2 style={{ margin: "8px 0", fontSize: 24, color: "#14532d" }}>
          Corredor do Lobito
        </h2>
        <p style={{ color: "#64748b", margin: 0, lineHeight: 1.6 }}>
          Gestão independente dos cinco módulos de informação do Corredor do Lobito.
          Apenas os registos publicados poderão alimentar os indicadores públicos.
        </p>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <button
          type="button"
          onClick={() => mudarTipo("producao")}
          style={{
            ...botao,
            background: tipo === "producao" ? "#166534" : "#e2e8f0",
            color: tipo === "producao" ? "#ffffff" : "#334155",
          }}
        >
          Produção agropecuária
        </button>
        <button
          type="button"
          onClick={() => mudarTipo("transporte")}
          style={{
            ...botao,
            background: tipo === "transporte" ? "#166534" : "#e2e8f0",
            color: tipo === "transporte" ? "#ffffff" : "#334155",
          }}
        >
          Fluxos de transporte
        </button>
        <button
          type="button"
          onClick={() => mudarTipo("infraestruturas")}
          style={{ ...botao, background: tipo === "infraestruturas" ? "#166534" : "#e2e8f0", color: tipo === "infraestruturas" ? "#ffffff" : "#334155" }}
        >
          Logística e infraestruturas
        </button>
        <button
          type="button"
          onClick={() => mudarTipo("agroindustrias")}
          style={{ ...botao, background: tipo === "agroindustrias" ? "#166534" : "#e2e8f0", color: tipo === "agroindustrias" ? "#ffffff" : "#334155" }}
        >
          Agroindústria e transformação
        </button>
        <button
          type="button"
          onClick={() => mudarTipo("oportunidades")}
          style={{ ...botao, background: tipo === "oportunidades" ? "#166534" : "#e2e8f0", color: tipo === "oportunidades" ? "#ffffff" : "#334155" }}
        >
          Oportunidades e investimento
        </button>      </div>

      {erro && (
        <div role="alert" style={{ ...cartao, color: "#b91c1c", borderColor: "#fecaca" }}>
          {erro}
        </div>
      )}

      {sucesso && (
        <div role="status" style={{ ...cartao, color: "#166534", borderColor: "#bbf7d0" }}>
          {sucesso}
        </div>
      )}

      <div style={cartao}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <div>
            <h3 style={{ margin: 0, color: "#14532d", fontSize: 18 }}>
              {editando ? "Editar registo" : "Novo registo"}
            </h3>
            <p style={{ color: "#64748b", fontSize: 13, marginBottom: 0 }}>
              Os campos assinalados com * são obrigatórios.
            </p>
          </div>
          {editando && (
            <button type="button" onClick={novoRegisto} style={{ ...botao, background: "#e2e8f0", color: "#334155" }}>
              Cancelar edição
            </button>
          )}
        </div>

        <form onSubmit={guardar} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 15, marginTop: 20 }}>
          {campos.map(campoFormulario)}

          <label style={{ display: "grid", gap: 6, fontSize: 13, fontWeight: 700, color: "#334155" }}>
            Estado de validação
            <select
              value={formulario.estado_validacao ?? (["infraestruturas", "agroindustrias", "oportunidades"].includes(tipo) ? "em_revisao" : "pendente")}
              onChange={(e) => alterarCampo("estado_validacao", e.target.value)}
              style={inputEstilo}
            >
              {(["infraestruturas", "agroindustrias", "oportunidades"].includes(tipo)
  ? ["rascunho", "em_revisao", "validado", "publicado"]
  : ["pendente", "em_revisao", "publicado", "rejeitado"]
).map((estado) => (
  <option key={estado} value={estado}>{estado.replaceAll("_", " ")}</option>
))}</select>
          </label>

          <div style={{ display: "flex", alignItems: "end", gap: 10, flexWrap: "wrap" }}>
            <button
              type="submit"
              disabled={aGuardar}
              style={{ ...botao, background: "#166534", color: "#ffffff", opacity: aGuardar ? 0.65 : 1 }}
            >
              {aGuardar ? "A guardar..." : editando ? "Guardar alterações" : "Criar registo"}
            </button>
            <button
              type="button"
              onClick={novoRegisto}
              style={{ ...botao, background: "#f1f5f9", color: "#334155" }}
            >
              Limpar formulário
            </button>
          </div>
        </form>
      </div>

      <div style={cartao}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <div>
            <h3 style={{ margin: 0, color: "#14532d", fontSize: 18 }}>
              Registos de {tipo === "producao" ? "produção" : tipo === "transporte" ? "transporte" : tipo === "infraestruturas" ? "logística e infraestruturas" : tipo === "agroindustrias" ? "agroindústria e transformação" : "oportunidades e investimento"}
            </h3>
            <p style={{ color: "#64748b", fontSize: 13, marginBottom: 0 }}>
              {registos.length} registo(s) encontrado(s).
            </p>
          </div>
          <button
            type="button"
            onClick={() => void carregar(tipo)}
            disabled={carregando}
            style={{ ...botao, background: "#e2e8f0", color: "#334155" }}
          >
            {carregando ? "A carregar..." : "Actualizar lista"}
          </button>
        </div>

        {carregando ? (
          <p style={{ color: "#64748b" }}>A carregar registos...</p>
        ) : registos.length === 0 ? (
          <p style={{ color: "#64748b", marginBottom: 0 }}>
            Ainda não existem registos nesta secção. Pode criar o primeiro através do formulário.
          </p>
        ) : (
          <div style={{ display: "grid", gap: 12, marginTop: 18 }}>
            {registos.map((registo) => (
              <article key={registo.id} style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: 15, display: "grid", gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <div>
                    <strong style={{ color: "#0f172a" }}>{nomeRegisto(registo)}</strong>
                    <p style={{ color: "#64748b", fontSize: 13, margin: "5px 0 0" }}>
                      {tipo === "producao"
                        ? `Ano: ${registo.ano ?? "—"} · Quantidade: ${registo.quantidade_produzida ?? "—"} ${registo.unidade_producao ?? "toneladas"}`
                        : tipo === "transporte"
                          ? `Ano: ${registo.ano ?? "—"} · Quantidade: ${registo.quantidade ?? "—"} ${registo.unidade ?? "toneladas"} · Modalidade: ${registo.modalidade ?? "—"}`
                          : tipo === "infraestruturas"
                            ? `${registo.categoria ?? "Infraestrutura"} · ${registo.estado_operacional ?? "Estado por verificar"}`
                            : tipo === "agroindustrias"
                              ? `${registo.tipo_transformacao ?? "Transformação"} · ${registo.estado_operacional ?? "Estado por verificar"}`
                              : `${registo.categoria ?? "Oportunidade"} · ${registo.estado_projecto ?? "Estado identificado"}`}
                    </p>
                  </div>
                  <span style={{ color: estadoCor(registo.estado_validacao), fontWeight: 800, fontSize: 12, textTransform: "uppercase" }}>
                    {registo.estado_validacao ?? "pendente"}
                  </span>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <button type="button" onClick={() => editarRegisto(registo)} style={{ ...botao, background: "#e2e8f0", color: "#334155" }}>
                    Editar
                  </button>
                  {registo.estado_validacao !== "publicado" && (
                    <button type="button" onClick={() => void alterarEstado(registo, "publicado")} style={{ ...botao, background: "#166534", color: "#ffffff" }}>
                      Publicar
                    </button>
                  )}
                  {registo.estado_validacao !== "rejeitado" && (
                    <button type="button" onClick={() => void alterarEstado(registo, "rejeitado")} style={{ ...botao, background: "#fee2e2", color: "#991b1b" }}>
                      Rejeitar
                    </button>
                  )}
                  {registo.estado_validacao !== "pendente" && (
                    <button type="button" onClick={() => void alterarEstado(registo, "pendente")} style={{ ...botao, background: "#fef3c7", color: "#92400e" }}>
                      Voltar a pendente
                    </button>
                  )}
                  <button type="button" onClick={() => void eliminar(registo)} style={{ ...botao, background: "#991b1b", color: "#ffffff" }}>
                    Eliminar
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}