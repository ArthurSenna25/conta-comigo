import type { Metadata } from "next";
import Link from "next/link";
import { exigirAcesso } from "@/actions/sessao";
import { BotaoSair } from "@/components/auth/botao-sair";
import { BOTAO } from "@/components/botao";
import { FaixaDemo } from "@/components/demo/faixa-demo";
import { hojeBrasil } from "@/lib/contracts/comum";
import { FormOnboarding } from "@/app/onboarding/form-onboarding";

export const metadata: Metadata = { title: "Seu negócio · Conta Comigo" };

export default async function PaginaOnboarding() {
  // O perfil é criado aqui. Exigir um perfil neste portão impediria o primeiro acesso.
  const { demo } = await exigirAcesso("consentimento");
  const hoje = hojeBrasil();

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-t1">
      <FaixaDemo demo={demo} />
      <main className="mx-auto flex w-full max-w-[480px] flex-1 animate-[cc-entra_320ms_var(--ease-cc)_both] flex-col gap-[18px] px-5 pt-6 pb-[34px]">
        <header className="flex flex-col gap-3">
          <h1 className="num text-[30px] leading-[1.1] font-extrabold tracking-[-0.02em] text-balance">Conte sobre o seu negócio</h1>
          <p className="text-base leading-normal text-t2 text-pretty">Com esses dados, o app acompanha seu faturamento e mostra o limite e o DAS do seu MEI.</p>
        </header>
        {demo ? (
          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-card-solid p-[18px] text-base text-t2">
            <p>O perfil da conta de demonstração já está configurado.</p>
            <Link href="/painel" className={`${BOTAO.primario} w-full`}>Ir para o painel</Link>
          </div>
        ) : (
          <FormOnboarding hoje={hoje} />
        )}
        <BotaoSair />
      </main>
    </div>
  );
}
