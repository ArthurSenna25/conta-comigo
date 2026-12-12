# Conta Comigo

Assistente contábil e financeiro com IA para MEIs, feito para o **Hack Brasil 2026**. Na aplicação web mobile-first, o painel mostra o limite anual do MEI, o DAS e alertas. O chat cita as fontes quando disponíveis.

Na demonstração, a IA recebe texto, foto, print e áudio de até 30 segundos e sugere rascunhos. O usuário confere e confirma antes de salvar o lançamento. O áudio é capturado e processado temporariamente, sem persistência pelo aplicativo. A imagem enviada para leitura também é descartada antes da confirmação; no app, uma imagem só é persistida no Storage quando enviada explicitamente como anexo na confirmação. O Gemini Free é restrito à demonstração com dados fictícios; não fazemos promessa sobre a retenção do provedor.

A demonstração oferece uma sessão isolada por visitante, iniciada com dados limpos a cada novo acesso, quando `DEMO_POR_VISITANTE=1`. Sem essa configuração, utiliza a conta compartilhada de demonstração.

> Os cálculos fiscais e financeiros são feitos pela engine determinística e testada em `lib/engine`.

[Consulte os relatórios e dados das avaliações da IA](docs/handoff/avaliacao-ia/CONSOLIDADO-AVALIACAO-IA.md).

Fora de escopo: emitir nota ou DAS, integração gov.br, Open Finance, app nativo.

## Como rodar
Requisitos: Node 24 e pnpm 12 (`corepack enable`).

```bash
pnpm install --frozen-lockfile
cp .env.example .env.local   # preencha só localmente; nunca versione
NEXT_PUBLIC_USE_MOCKS=true pnpm dev  # http://localhost:3000
```

Comandos: `pnpm lint` · `pnpm typecheck` · `pnpm test` · `pnpm check` (tudo) · `pnpm build`.

Com `NEXT_PUBLIC_USE_MOCKS=true` em desenvolvimento, é possível abrir as páginas públicas e testar o painel, lançamentos e respostas da IA usando fixtures locais, sem credenciais reais do Supabase ou Gemini. O modo mock não valida autenticação real, RLS, Storage, integração com o Gemini, limites de produção ou dados persistidos no banco; ele só funciona em desenvolvimento ou teste.

## Dependências externas
Em produção, o Supabase fornece autenticação, banco e Storage; o Gemini processa as entradas da IA e responde ao chat. Os nomes das variáveis necessárias estão em [.env.example](.env.example); não versione valores. A separação entre as camadas está descrita em [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

## Variáveis de ambiente (só os nomes)
`NEXT_PUBLIC_SUPABASE_URL` · `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` · `SUPABASE_SECRET_KEY` (só servidor) · `AI_PROVIDER` · `AI_API_KEY` · `AI_DAILY_BUDGET_CENTS` · `NEXT_PUBLIC_USE_MOCKS`

## Pastas e donos
| Pasta | Dono | Papel |
|---|---|---|
| `app/(marketing)`, `app/page.tsx` | Arthur | landing |
| `app/(app)`, `app/onboarding`, `app/legal`, `kb` | Frigeri | telas autenticadas, termos/LGPD, base de conhecimento |
| `app/api`, `kb/prompts` | Gui | ingestão e chat |
| `actions`, `components`, `lib/db`, `lib/security`, `lib/supabase`, `supabase/migrations` | Arthur | mutações, UI, dados, segurança |
| `lib/engine`, `supabase/seed` | Murilo | cálculo fiscal e financeiro (puro) |
| `lib/ai` | Gui | provedor de IA |
| `lib/contracts` | Arthur | schemas Zod compartilhados (puro) |

Regra de camadas: `lib/engine` e `lib/contracts` não importam next, react, supabase, SDK de IA nem fs; `lib/ai` e `lib/db` dependem só de `lib/contracts`; `app/` e `components/` passam por `actions/`.

Documentação: `docs/` (kit e base de conhecimento), `docs/projeto/` (dossiê), `docs/_projeto/PROGRESS.md` (estado atual). Contribuição: [CONTRIBUTING.md](CONTRIBUTING.md).
