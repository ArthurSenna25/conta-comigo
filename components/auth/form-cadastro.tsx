"use client";

import { cadastrar } from "@/actions/auth";
import { CaixasConsentimento } from "./caixas-consentimento";
import { CampoSenha } from "./campo-senha";
import { Aviso, BotaoEnviar, Campo } from "./campos";
import { useFormularioAcao } from "./use-formulario-acao";

export function FormCadastro() {
  const { estado, despachar, aoEnviar, pendente } = useFormularioAcao(cadastrar);
  const erro = !pendente && estado && !estado.ok ? estado.erro : null;

  // Só aparece com "Confirm email" LIGADO no Supabase (então a resposta é igual para e-mail novo ou existente).
  // O foco vai para a mensagem: o formulário some e o foco cairia no <body>.
  if (estado?.ok && estado.dados.confirmarEmail) {
    return (
      <p
        role="status"
        tabIndex={-1}
        ref={(el) => el?.focus()}
        className="flex gap-3 rounded-xl border border-[oklch(0.84_0.13_160/0.4)] bg-[oklch(0.84_0.13_160/0.10)] p-4 text-[15px] leading-normal outline-hidden"
      >
        <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-ok text-sm font-bold text-on-ok">
          ✓
        </span>
        <span>
          Se o e-mail puder ser cadastrado, você receberá um link de confirmação. Depois de confirmar, entre com
          seu e-mail e senha.
        </span>
      </p>
    );
  }

  return (
    <form action={despachar} onSubmit={aoEnviar} noValidate aria-busy={pendente} className="flex flex-col gap-3.5">
      <Campo
        id="email"
        name="email"
        rotulo="E-mail"
        type="email"
        inputMode="email"
        autoComplete="username"
        autoCapitalize="none"
        placeholder="voce@email.com"
        required
        erro={erro?.campos?.email}
      />
      <CampoSenha
        id="senha"
        name="senha"
        rotulo="Senha"
        autoComplete="new-password"
        placeholder="Pelo menos 8 caracteres"
        minLength={8}
        contarMinimo={8}
        required
        erro={erro?.campos?.senha}
      />
      <CaixasConsentimento erros={erro?.campos} />
      {erro && <Aviso alerta={!erro.campos}>{erro.mensagem}</Aviso>}
      <BotaoEnviar pendente={pendente}>Criar minha conta</BotaoEnviar>
    </form>
  );
}
