"use client";

import { useEffect, useRef, useState } from "react";
import { RODAPE_FLUXO } from "@/app/(app)/fluxo-lancamento";
import { enviarPerfil } from "@/app/onboarding/enviar-perfil";
import { centavosDoTexto, erroFaturamento } from "@/app/onboarding/faturamento";
import { ufs } from "@/app/onboarding/ufs";
import { Aviso, BotaoEnviar, Campo, CLASSE_ENTRADA, CLASSE_ERRO, CLASSE_ROTULO } from "@/components/auth/campos";
import { useFormularioAcao } from "@/components/auth/use-formulario-acao";
import { FioDoLimite } from "@/components/fio-do-limite";
import { formatarCentavos, formatarSemSimbolo } from "@/components/moeda";
import { nivelDoFio } from "@/components/nivel-do-fio";
import { VALOR_MAX_CENTAVOS } from "@/lib/contracts/comum";
import type { Atividade } from "@/lib/contracts/perfil";
import { statusLimiteMei } from "@/lib/engine/status-limite-mei";

const atividades = {
  comercio: "Comércio ou indústria",
  servicos: "Prestação de serviços",
  ambos: "Comércio e serviços",
} satisfies Record<Atividade, string>;

// Opção de atividade (03): 64px, raio 16; selecionada com borda --acc, fundo --acc-a10 e rádio com miolo --acc.
const CLASSE_OPCAO =
  "flex min-h-16 cursor-pointer items-center gap-3.5 rounded-xl border border-line bg-card-solid px-4 py-3 text-base font-semibold text-t1 " +
  "has-checked:border-acc has-checked:bg-[var(--acc-a10)] has-data-invalido:border-err";
const CLASSE_RADIO =
  "size-[22px] shrink-0 cursor-pointer appearance-none rounded-full border-2 border-line-strong " +
  "checked:border-acc checked:bg-[radial-gradient(circle,var(--acc)_0_5px,transparent_5.5px)]";

export function FormOnboarding({ hoje }: { hoje: string }) {
  const { estado, despachar, aoEnviar, pendente } = useFormularioAcao(enviarPerfil);
  const formulario = useRef<HTMLFormElement>(null);
  const [centavos, setCentavos] = useState(0);
  const [dataAbertura, setDataAbertura] = useState("");
  const erro = pendente ? null : estado;
  const erroValor = erroFaturamento(centavos);
  const campos = erro?.campos;
  const ano = hoje.slice(0, 4);

  useEffect(() => {
    if (campos) formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalido]')?.focus();
  }, [campos]);

  return (
    <form
      ref={formulario}
      action={despachar}
      onSubmit={(e) => {
        if (!erroValor) return aoEnviar(e);
        e.preventDefault();
        formulario.current?.querySelector<HTMLElement>("#receitaInicialCentavos")?.focus();
      }}
      noValidate
      aria-busy={pendente}
      className="flex flex-col gap-[18px]"
    >
      <Campo
        id="nomeNegocio"
        name="nomeNegocio"
        rotulo="Nome do negócio"
        autoComplete="organization"
        maxLength={80}
        required
        erro={campos?.nomeNegocio && "Informe o nome do negócio (até 80 caracteres)."}
      />

      <fieldset className="flex min-w-0 flex-col gap-2.5">
        <legend className="mb-1.5 text-base font-bold text-t1">O que você faz como MEI?</legend>
        {Object.entries(atividades).map(([valor, rotulo]) => (
          <label key={valor} className={CLASSE_OPCAO}>
            <input
              type="radio"
              name="atividade"
              value={valor}
              required
              className={CLASSE_RADIO}
              data-invalido={campos?.atividade ? "" : undefined}
              aria-describedby={campos?.atividade ? "atividade-erro" : undefined}
            />
            <span>{rotulo}</span>
          </label>
        ))}
        {campos?.atividade && <p id="atividade-erro" className={CLASSE_ERRO}>Selecione a atividade do seu MEI.</p>}
      </fieldset>

      <div className="grid min-w-0 grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="uf" className={CLASSE_ROTULO}>UF</label>
          <select
            id="uf"
            name="uf"
            defaultValue=""
            required
            autoComplete="address-level1"
            aria-invalid={campos?.uf ? true : undefined}
            aria-describedby={campos?.uf ? "uf-erro" : undefined}
            className={`${CLASSE_ENTRADA} px-2`}
          >
            <option value="" disabled>UF</option>
            {ufs.map((uf) => <option key={uf}>{uf}</option>)}
          </select>
          {campos?.uf && <p id="uf-erro" className={CLASSE_ERRO}>Selecione a UF.</p>}
        </div>
        <Campo
          id="municipio"
          name="municipio"
          rotulo="Município"
          autoComplete="address-level2"
          maxLength={80}
          required
          erro={campos?.municipio && "Informe o município (até 80 caracteres)."}
        />
      </div>

      <Campo
        id="dataAbertura"
        name="dataAbertura"
        type="date"
        max={hoje}
        rotulo="Data de abertura"
        required
        onChange={(e) => setDataAbertura(e.target.value)}
        erro={campos?.dataAbertura === "A data de abertura não pode ser futura"
          ? campos.dataAbertura
          : campos?.dataAbertura && "Informe uma data de abertura válida."}
      />

      <CampoFaturamento
        ano={ano}
        centavos={centavos}
        onChange={setCentavos}
        erro={erroValor ?? (campos?.receitaInicialCentavos && `Informe um valor de zero a ${formatarCentavos(VALOR_MAX_CENTAVOS)}, com até duas casas decimais.`)}
      />
      <FioPrevio centavos={centavos} dataAbertura={dataAbertura} hoje={hoje} />

      {erro && <Aviso alerta={!campos}>{erro.mensagem}</Aviso>}
      <footer className={`${RODAPE_FLUXO} -mx-5`}>
        <BotaoEnviar pendente={pendente}>Salvar e ir para o painel</BotaoEnviar>
      </footer>
    </form>
  );
}

interface CampoFaturamentoProps {
  ano: string;
  centavos: number;
  onChange: (centavos: number) => void;
  erro?: string;
}

/**
 * InputMoeda xl (03): centavos entram primeiro, "R$" fixo. Envia "34.020,00", formato que a action já aceita;
 * vazio envia "" (zero), como antes.
 */
function CampoFaturamento({ ano, centavos, onChange, erro }: CampoFaturamentoProps) {
  const descricoes = erro ? "receitaInicialCentavos-dica receitaInicialCentavos-erro" : "receitaInicialCentavos-dica";
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="receitaInicialCentavos" className="text-base font-bold text-t1">
        Quanto você já faturou em {ano}?
      </label>
      <p id="receitaInicialCentavos-dica" className="text-[15px] leading-[1.45] text-t2">
        Informe o que ainda não registrou em lançamentos. Se ainda não faturou, deixe em branco.
      </p>
      <div
        className={`mt-1 flex h-[76px] items-center gap-2.5 rounded-2xl border px-5 focus-within:border-ring focus-within:shadow-[0_0_0_4px_var(--ring-halo)] ${
          erro ? "border-err bg-[color-mix(in_oklch,var(--err)_8%,var(--s2))]" : "border-line-strong bg-s2"
        }`}
      >
        <span aria-hidden="true" className="num text-2xl font-bold text-t3">R$</span>
        <input
          id="receitaInicialCentavos"
          name="receitaInicialCentavos"
          inputMode="numeric"
          autoComplete="off"
          placeholder="0,00"
          value={centavos ? formatarSemSimbolo(centavos) : ""}
          onChange={(e) => onChange(centavosDoTexto(e.target.value))}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descricoes}
          className="num h-full w-full min-w-0 bg-transparent text-4xl font-extrabold tracking-[-0.02em] text-t1 placeholder:text-t3 focus-visible:outline-none"
        />
      </div>
      {erro && <p id="receitaInicialCentavos-erro" className={CLASSE_ERRO}>{erro}</p>}
    </div>
  );
}

/**
 * "Seu fio, por enquanto" (04 · Passo 2): prévia com o teto proporcional do lib/engine. Só aparece com uma data
 * de abertura válida, porque o teto depende dela. Sem lançamentos ainda, o faturado é só o valor digitado.
 */
function FioPrevio({ centavos, dataAbertura, hoje }: { centavos: number; dataAbertura: string; hoje: string }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataAbertura) || dataAbertura > hoje) return null;
  const limite = statusLimiteMei({ receitasAnoCentavos: centavos, dataAbertura, hoje });
  return (
    <div className="flex flex-col gap-2.5 rounded-[18px] border border-line bg-card-solid p-[18px]">
      <div className="flex justify-between text-sm font-semibold text-t3">
        <span>Seu fio, por enquanto</span>
        <span className="num">{Math.floor(limite.pct)}% do teto</span>
      </div>
      <FioDoLimite
        variante="onboarding"
        nivel={nivelDoFio(limite.faixa)}
        faturadoCentavos={centavos}
        limiteCentavos={limite.limiteCentavos}
        vazio={centavos === 0}
      />
    </div>
  );
}
