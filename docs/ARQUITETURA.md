# ARQUITETURA — Conta Comigo

Monólito modular Next.js (App Router) + Supabase, deploy na Vercel. Decisões em `docs/adr/`.

## Atributos de qualidade (em ordem)

1. **Correção fiscal:** número de imposto/limite só sai de `lib/engine` (puro, testado). A IA extrai e explica; nunca calcula.
2. **Segurança e privacidade:** dado financeiro isolado por usuário (RLS + authz na action), mínimo coletado, áudio nunca gravado. Ver `AMEACAS.md` e `LGPD.md`.
3. **Entregabilidade:** 4 pessoas (2 iniciantes) em 8 dias. Pastas com dono, contratos fixos e mocks: ninguém espera ninguém.

## C4 nível 1 — contexto

```mermaid
flowchart LR
  mei([MEI no celular]) -->|foto, áudio, texto, chat| app[Conta Comigo<br/>aplicação web Next.js na Vercel]
  app -->|auth, Postgres, Storage| supa[(Supabase)]
  app -->|extração e chat<br/>só servidor| ia[Provedor de IA]
  app -.->|link, sem integração| pgmei[Portal do Empreendedor / PGMEI]
```

## C4 nível 2 — contêineres e módulos

```mermaid
flowchart TB
  subgraph next[App Next.js]
    ui[app/ + components/<br/>Server Components, telas]
    act[actions/ + app/api/<br/>Zod, authz, orquestração]
    eng[lib/engine<br/>regras puras]
    ai[lib/ai<br/>AiProvider]
    db[lib/db<br/>consultas]
    ct[lib/contracts<br/>Zod + tipos]
  end
  kb[(kb/*.md<br/>base legal)]
  ui --> act
  act --> eng & ai & db
  act --> kb
  eng & ai & db --> ct
  db --> pg[(Supabase Postgres + RLS)]
  act --> st[(Supabase Storage privado)]
  ai --> prov[Provedor de IA]
```

## Camadas e regra de dependência

`app/`, `components/` → `actions/` (ou `app/api/`) → { `lib/db`, `lib/ai`, `lib/engine` } → `lib/contracts`

| Camada | Pode importar | Não pode |
|---|---|---|
| `lib/contracts` | `zod` | tudo o mais |
| `lib/engine` | `lib/contracts`, `zod` | next, react, supabase, SDK de IA, fs, outras camadas |
| `lib/ai`, `lib/db` | `lib/contracts` (+ SDK do provedor / cliente supabase) | engine, uma à outra |
| `actions/`, `app/api/` | todas as `lib/*` | — (sem regra de negócio: só valida, autoriza, chama e devolve `Resultado<T>`) |
| `app/`, `components/` | `actions/`, `lib/contracts` | `lib/db`, `lib/ai` |

**Como é cumprida:** `eslint.layers.mjs` (`no-restricted-imports`, sem dependência nova) + `tests/camadas.test.ts` (allowlist: falha se `lib/engine` ou `lib/contracts` importar algo fora dela).

**Acoplamento por interface só onde há 2 implementações:** `AiProvider` (real em `lib/ai`, falso em `lib/contracts/mocks.ts`). `lib/db` exporta funções simples, sem interface de repositório.

## Fluxos

- **Ingestão (M2–M4):** `/api/ingest` (FormData) → sessão → Zod `IngestRequest` → reserva 1 chamada por tentativa (`reservar_uso_ia`) → `AiProvider.extrair` (imagem/áudio em memória) → Zod `IngestResponse` → rascunhos voltam para a tela. **Nada é gravado**, nem o arquivo.
- **Confirmação:** action `confirmar` → sessão → Zod `ConfirmarRequest` (revalida tudo; o que veio da IA não tem privilégio) → se houver imagem: grava no Storage + linha em `documentos` → `INSERT` em `lancamentos`.
- **Dashboard (M6/M7):** action lê perfil + lançamentos do ano → `lib/engine` (resumoMes, statusLimiteMei, projecaoAnual, proximoVencimentoDas, valorDas, gerarAlertas) → `DashboardResponse`. Alertas calculados na leitura.
- **Chat (M8):** `/api/chat` aceita só `role=user` → action monta `ContextoChat` (perfil + dashboard do engine + trechos de `kb/` por palavra-chave) → `AiProvider.responder` → fontes só de `kb/`. Histórico fica no navegador.
- **Exclusão de conta:** apagar arquivos do Storage → `auth.admin.deleteUser` (secret key só no servidor) → cascade. Ver `DADOS.md`.

## Mocks

`NEXT_PUBLIC_USE_MOCKS=true`: as actions devolvem `lib/contracts/mocks.ts` e usam `mockAiProvider`. O front fica pronto antes do back; desligar a flag não muda nenhum tipo.

## Portão de `app/api/*` (para quem cria route handlers)

Todo `route.ts` começa chamando `exigirAcessoApi(req)` de `@/actions/portao-api` (`tests/portao.test.ts` falha se faltar). Ele **nunca redireciona**: devolve `Response` com `ErroResposta` (401 sem sessão, 403 sem consentimento/perfil/Origin, 429 com teto de IA em 0 (só com `{ ia: true }`), 500 em falha interna). Em método de escrita (POST/PUT/PATCH/DELETE) exige `Origin` igual ao da aplicação; sem Origin, recusa.

```ts
import { exigirAcessoApi } from "@/actions/portao-api";

export async function POST(req: Request) {
  // Rotas que mandam dado ao provedor de IA (/api/ingest, /api/chat) passam { ia: true }:
  // exige envio_ia aceito NA VERSÃO ATUAL e não revogado. O teste falha se uma rota que importa lib/ai esquecer.
  const acesso = await exigirAcessoApi(req, { ia: true });
  if (acesso instanceof Response) return acesso; // 401/403/429/500 prontos
  // ... acesso.userId, acesso.demo, acesso.mock; Zod no corpo; reserva por tentativa (app/api/ingest/reserva.ts) antes da IA
}
```

Use `export async function METODO` (nunca `export const` nem reexport) e chame o portão em CADA handler. GET/HEAD não podem ter efeito colateral (não checam Origin). Há UMA regra de Origin para todo `app/api/*`: esquema da URL + cabeçalho `Host` que o cliente usou (o Next normaliza `req.url` para localhost). `x-forwarded-host/proto` não são lidos: a doc da Vercel só confirma a sobrescrita de `x-forwarded-for`, então a regra não depende deles. Se o `Host` chegar interno, a escrita falha FECHADA (403); validar com um POST real no preview (AMEACAS #16). Sem Origin em escrita, 403. No modo mock o Origin também vale. `/api/ingest` usa o mesmo portão (sem exceção); a reserva de chamadas de IA fica na rota, não no portão.

Erros do corpo/IA usam `respostaErro(codigo)` de `@/lib/security/portao-api` (mensagens genéricas, `cache-control: no-store`). O proxy continua barrando `/api/*` sem sessão com 401; o portão cobre o resto.
