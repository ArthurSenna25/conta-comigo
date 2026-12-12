const EXISTE = [
  "Demo pública: a conta de demonstração usa dados fictícios.",
  "Código aberto: o repositório é público no GitHub.",
  "1.084 testes automatizados, em 83 arquivos.",
  "O cálculo do limite e do DAS fica no código do app, não na IA.",
] as const;

const NAO_EXISTE = [
  "Não há usuários pagantes.",
  "O próximo passo é um piloto com MEIs de verdade.",
] as const;

function Lista({ itens }: { itens: readonly string[] }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
      {itens.map((t) => (
        <li key={t} className="lp-corpo text-base">
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Estado honesto do projeto. Sem depoimento, sem métrica de uso, sem oferta ativa. */
export function EstadoEPlanos() {
  return (
    <section id="estado" aria-labelledby="titulo-estado" className="lp-secao">
      <div className="lp-contido flex flex-col gap-[var(--lp-bloco)]">
        <div className="flex max-w-[780px] flex-col gap-[var(--lp-pilha)]">
          <p className="lp-kicker m-0">Transparência</p>
          <h2 id="titulo-estado" className="lp-h2">
            Estado do projeto e planos
          </h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2 md:gap-4">
          <div className="lp-vidro flex flex-col gap-4 rounded-3xl p-5 md:p-6">
            <h3 className="num m-0 text-xl leading-[1.15] font-extrabold tracking-[-0.02em] xl:text-2xl">O que existe hoje</h3>
            <Lista itens={EXISTE} />
            <a
              href="https://github.com/ArthurSenna25/conta-comigo"
              rel="noopener noreferrer"
              className="lp-corpo text-base underline underline-offset-4"
            >
              Ver o código no GitHub
            </a>
          </div>
          <div className="lp-vidro flex flex-col gap-4 rounded-3xl p-5 md:p-6">
            <h3 className="num m-0 text-xl leading-[1.15] font-extrabold tracking-[-0.02em] xl:text-2xl">O que ainda não existe</h3>
            <Lista itens={NAO_EXISTE} />
            <p className="lp-corpo text-base">
              Plano pago: é só uma hipótese em avaliação, em torno de R$ 19,90. Não há oferta ativa nem cobrança.
            </p>
          </div>
        </div>
        <p className="lp-corpo text-base">
          Código aberto e testes automatizados verificáveis:{" "}
          <a
            href="https://github.com/ArthurSenna25/conta-comigo"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            repositório
          </a>{" "}
          e{" "}
          <a
            href="https://github.com/ArthurSenna25/conta-comigo/actions"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            execuções no GitHub Actions
          </a>
          .
        </p>
        <p className="lp-corpo text-base">
          Feito pela equipe É os D (PUC Campinas) para o Hack Brasil 2026. Atualizado em{" "}
          <time dateTime="2026-12-12">12/12/2026</time>.
        </p>
      </div>
    </section>
  );
}
