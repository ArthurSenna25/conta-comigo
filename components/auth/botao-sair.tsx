import { sair } from "@/actions/auth";
import { BOTAO } from "@/components/botao";

/** Server Component: o formulário chama a action direto, sem JavaScript no cliente. */
export function BotaoSair() {
  return (
    <form action={sair}>
      <button type="submit" className={`${BOTAO.secundario} w-full`}>
        Sair
      </button>
    </form>
  );
}
