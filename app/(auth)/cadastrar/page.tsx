import type { Metadata } from "next";
import { CabecalhoAuth, RodapeAuth } from "@/app/(auth)/cabecalho-auth";
import { FormCadastro } from "@/components/auth/form-cadastro";

export const metadata: Metadata = { title: "Criar conta · Conta Comigo" };

export default function PaginaCadastrar() {
  return (
    <>
      {/* "pergunta só três coisas" (handoff) não vale aqui: o onboarding pede mais campos. */}
      <CabecalhoAuth titulo="Criar sua conta" subtitulo="Leva um minuto. Depois, o app pergunta sobre o seu negócio." />
      <FormCadastro />
      <RodapeAuth pergunta="Já tem conta?" rotulo="Entrar" href="/entrar" />
    </>
  );
}
