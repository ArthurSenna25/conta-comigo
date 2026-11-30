"use server";

import { revalidatePath } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { salvarPerfil } from "@/actions/perfil";
import { paraCentavos } from "@/app/onboarding/receita";
import { ufs } from "@/app/onboarding/ufs";
import type { ErroResposta } from "@/lib/contracts/comum";

function texto(dados: FormData, campo: string) {
  const valor = dados.get(campo);
  return typeof valor === "string" ? valor.trim() : "";
}

type ErroOnboarding = ErroResposta["erro"];

export async function enviarPerfil(_: ErroOnboarding | null, dados: FormData): Promise<ErroOnboarding> {
  const uf = texto(dados, "uf");
  const resultado = await salvarPerfil({
    nomeNegocio: texto(dados, "nomeNegocio"),
    atividade: texto(dados, "atividade"),
    uf: ufs.includes(uf) ? uf : "",
    municipio: texto(dados, "municipio"),
    dataAbertura: texto(dados, "dataAbertura"),
    receitaInicialCentavos: paraCentavos(dados.get("receitaInicialCentavos")),
    ehMei: true,
  });
  if (!resultado.ok) return resultado.erro;

  revalidatePath("/painel");
  redirect("/painel", RedirectType.replace);
}
