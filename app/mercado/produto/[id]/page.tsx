import type { Metadata } from "next";
import { obterSupabaseAdmin } from "@/lib/supabase/admin";
import ProdutoDetalheClient from "./ProdutoDetalheClient";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = obterSupabaseAdmin();

  const { data: produto } = await supabase
    .from("mercado_produtos")
    .select("nome, descricao, categoria, provincia, imagens")
    .eq("id", id)
    .eq("estado", "aprovado")
    .maybeSingle();

  if (!produto) {
    return {
      title: "Produto indisponível | AGROINOVA ANGOLA",
      description: "Consulte os produtos disponíveis no Mercado da AGROINOVA ANGOLA.",
    };
  }

  const nome = produto.nome?.trim() || "Produto agrícola";
  const titulo = `${nome} | Mercado AGROINOVA ANGOLA`;

  const descricaoOriginal =
    typeof produto.descricao === "string" ? produto.descricao.trim() : "";

  const complemento = [
    produto.categoria,
    produto.provincia ? `Disponível em ${produto.provincia}` : null,
  ].filter(Boolean).join(" · ");

  const descricao = (
    descricaoOriginal || `Consulte este anúncio de ${nome} no Mercado da AGROINOVA ANGOLA.`
  ).slice(0, 170);

  const imagens = Array.isArray(produto.imagens)
    ? produto.imagens.filter(
        (imagem: unknown): imagem is string =>
          typeof imagem === "string" && imagem.trim().length > 0,
      )
    : [];

  const imagem = imagens[0];
  const descricaoSocial = complemento
    ? `${descricao} ${complemento}.`
    : descricao;

  return {
    title: titulo,
    description: descricaoSocial,
    openGraph: {
      type: "website",
      locale: "pt_AO",
      siteName: "AGROINOVA ANGOLA",
      title: titulo,
      description: descricaoSocial,
      images: imagem ? [{ url: imagem, alt: nome }] : [],
    },
    twitter: {
      card: imagem ? "summary_large_image" : "summary",
      title: titulo,
      description: descricaoSocial,
      images: imagem ? [imagem] : [],
    },
  };
}

export default function DetalheProdutoPage() {
  return <ProdutoDetalheClient />;
}