import type { Metadata } from "next";
import { CabecalhoAuth, RodapeAuth } from "@/app/(auth)/cabecalho-auth";
import { FormEntrar } from "@/components/auth/form-entrar";

export const metadata: Metadata = { title: "Entrar · Conta Comigo" };

export default async function PaginaEntrar({ searchParams }: PageProps<"/entrar">) {
  const { next } = await searchParams;
  return (
    <>
      <CabecalhoAuth titulo="Entrar" subtitulo="Bom te ver de novo." />
      {/* A action valida o destino (destinoSeguro): aqui ele só viaja no formulário. */}
      <FormEntrar next={typeof next === "string" ? next : ""} />
      <RodapeAuth pergunta="Ainda não tem conta?" rotulo="Criar conta" href="/cadastrar" />
    </>
  );
}
