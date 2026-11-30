import Link from "next/link";
import { VERSAO_CONSENTIMENTO } from "@/lib/contracts/auth"; // arquivo direto: o barrel levaria todos os schemas ao bundle
import { CLASSE_ERRO } from "./campos";

/**
 * Caixas de consentimento (LGPD.md): NÃO pré-marcadas. Termos de Uso e Política de Privacidade são
 * aceites obrigatórios e independentes (cada um grava só a sua finalidade); o envio à IA é opcional e
 * específico: sem ele só o lançamento manual funciona.
 * A versão do texto aceito é VERSAO_CONSENTIMENTO e é gravada junto com o aceite.
 */
const CLASSE_LINK = "font-semibold underline underline-offset-2";
const CLASSE_LINHA = "flex min-h-11 cursor-pointer items-start gap-3 py-1 text-[15px] leading-[1.45] font-medium text-t2";
// Caixa 24px, raio 7, borda 1.5 (04 · Cadastrar). Marcada: --acc com ✓. Inválida: borda --err. Cor sem transição (06).
const CLASSE_CAIXA =
  "peer size-6 cursor-pointer appearance-none rounded-[7px] border-[1.5px] border-line-strong bg-transparent " +
  "checked:border-acc checked:bg-acc aria-[invalid=true]:border-err";

/** Checkbox nativo (mantém name, required e foco) com o desenho do handoff por cima. */
function Caixa(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <span className="relative mt-px grid size-6 shrink-0">
      <input type="checkbox" {...props} className={CLASSE_CAIXA} />
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="pointer-events-none absolute inset-1 hidden stroke-on-acc peer-checked:block"
        fill="none"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3.5 8.5l3 3 6-7" />
      </svg>
    </span>
  );
}

function CaixaObrigatoria({ nome, erro, children }: { nome: string; erro?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={nome} className={CLASSE_LINHA}>
        <Caixa
          id={nome}
          name={nome}
          required
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? `${nome}-erro` : undefined}
        />
        <span>{children}</span>
      </label>
      {erro && (
        <p id={`${nome}-erro`} className={CLASSE_ERRO}>
          {erro}
        </p>
      )}
    </div>
  );
}

export function CaixasConsentimento({ erros }: { erros?: Record<string, string> }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-semibold text-t2">Privacidade e termos</legend>

      <CaixaObrigatoria nome="aceiteTermosUso" erro={erros?.aceiteTermosUso}>
        Li e aceito os{" "}
        <Link href="/legal/termos" prefetch={false} target="_blank" rel="noopener noreferrer" className={CLASSE_LINK}>
          Termos de Uso
        </Link>
        .
      </CaixaObrigatoria>

      <CaixaObrigatoria nome="aceitePrivacidade" erro={erros?.aceitePrivacidade}>
        Li a{" "}
        <Link href="/legal/privacidade" prefetch={false} target="_blank" rel="noopener noreferrer" className={CLASSE_LINK}>
          Política de Privacidade
        </Link>
        .
      </CaixaObrigatoria>

      <label htmlFor="aceiteEnvioIa" className={CLASSE_LINHA}>
        <Caixa id="aceiteEnvioIa" name="aceiteEnvioIa" />
        <span>
          <strong className="font-semibold text-t1">Opcional:</strong> autorizo o envio de conteúdo fictício à API Gemini
          do Google (plano gratuito) na demonstração. O app envia textos para sugerir rascunhos e
          ajudar no chat. Também envia fotos, prints e gravações de áudio para sugerir rascunhos
          quando essas opções estiverem disponíveis. O tratamento pode ocorrer fora do Brasil.
          Posso lançar manualmente sem autorizar.
        </span>
      </label>

      <p className="text-sm text-t3">Versão do texto: {VERSAO_CONSENTIMENTO}</p>
    </fieldset>
  );
}
