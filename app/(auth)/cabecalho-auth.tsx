import Link from "next/link";
import { BotaoDemo } from "@/components/auth/botao-demo";

/** Título Manrope 28/1.1 800 e subtítulo 16/1.5 --t2 (04 · Entrar/Cadastrar). */
export function CabecalhoAuth({ titulo, subtitulo }: { titulo: string; subtitulo: string }) {
  return (
    <header className="flex flex-col gap-4">
      <h1 className="num text-[28px] leading-[1.1] font-extrabold tracking-[-0.02em] text-balance">{titulo}</h1>
      <p className="text-base leading-normal text-t2 text-pretty">{subtitulo}</p>
    </header>
  );
}

/** Divisor "ou", conta demo e o link para a outra tela. A nota da IA na demo é verdade durante a avaliação. */
export function RodapeAuth({ pergunta, rotulo, href }: { pergunta: string; rotulo: string; href: "/entrar" | "/cadastrar" }) {
  return (
    <>
      <div aria-hidden="true" className="flex items-center gap-3 text-sm text-t3">
        <span className="h-px flex-1 bg-line" />
        ou
        <span className="h-px flex-1 bg-line" />
      </div>
      <section aria-label="Demonstração" className="flex flex-col gap-2">
        <BotaoDemo />
        <p className="text-center text-sm text-t3">Durante a avaliação, a IA só funciona na conta demo.</p>
      </section>
      <p className="flex min-h-11 items-center justify-center gap-1 text-[15px] font-medium text-t2">
        {pergunta}
        <Link href={href} className="inline-flex min-h-11 items-center font-bold text-acc-ink no-underline">
          {rotulo}
        </Link>
      </p>
    </>
  );
}
