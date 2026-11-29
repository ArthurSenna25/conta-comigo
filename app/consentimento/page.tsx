import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { exigirAcesso } from "@/actions/sessao";
import { BotaoSair } from "@/components/auth/botao-sair";
import { FaixaDemo } from "@/components/demo/faixa-demo";
import { FormConsentimento } from "@/components/auth/form-consentimento";

export const metadata: Metadata = { title: "Consentimento · Conta Comigo" };

/**
 * Etapa de aceite. Quem está logado sem consentimento vigente (cadastro interrompido, texto novo,
 * e-mail confirmado depois) cai aqui e não usa o app até aceitar: o portão exigirAcesso() garante.
 */
export default async function PaginaConsentimento() {
  const { consentimentoVigente, demo } = await exigirAcesso("sessao");
  if (consentimentoVigente) redirect("/painel");

  return (
    <div className="flex min-h-dvh flex-col">
      <FaixaDemo demo={demo} />
      <main className="mx-auto flex w-full max-w-[480px] flex-1 animate-[cc-entra_320ms_var(--ease-cc)_both] flex-col gap-[18px] px-5 pt-6 pb-[34px]">
        <header className="flex flex-col gap-3">
          <h1 className="num text-[30px] leading-[1.1] font-extrabold tracking-[-0.02em] text-balance">Antes de continuar</h1>
          <p className="text-base leading-normal text-t2 text-pretty">
            Leia os Termos de Uso e a Política de Privacidade para continuar. O envio à IA é opcional.
          </p>
        </header>
        <FormConsentimento />
        <BotaoSair />
      </main>
    </div>
  );
}
