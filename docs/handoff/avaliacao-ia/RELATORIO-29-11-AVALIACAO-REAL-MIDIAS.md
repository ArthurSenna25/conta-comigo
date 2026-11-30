# Avaliação real de mídias e revisão do PR #62 — 29/11/2026

## Execução

Uma rodada local de imagens às 11h43min23s e uma de áudios às 11h43min53s, horário de Brasília. Ambas usaram a main `e5573b0`, o provider Gemini (`lib/ai/gemini.ts` em `25e2de9`) e o `gemini-3.5-flash-lite`. O projeto estava no plano Free sem faturamento, com 8/500 RPD usados antes dos lotes, 15 RPM e 250 mil TPM. Foram usadas quatro fixtures sintéticas existentes, com intervalo configurado de 12 segundos e sem repetir casos.

| Caso | Resultado | Campos | Latência do caso / tentativa | Tentativas | HTTP | Tokens (entrada + saída) | Custo |
|---|---|---:|---:|---:|---:|---:|---:|
| nota-01 (foto) | Aprovado | 7/7 | 2.478 / 2.475 ms | 1 | 200 | 2.018 (1.856 + 162) | R$ 0,00 |
| print-01 (print) | Aprovado | 21/21 | 2.204 / 2.203 ms | 1 | 200 | 2.282 (1.861 + 421) | R$ 0,00 |
| audio-01 (áudio) | Aprovado | 14/14 | 2.532 / 2.528 ms | 1 | 200 | 1.053 (759 + 294) | R$ 0,00 |
| audio-03 (áudio) | Aprovado | 7/7 | 2.407 / 2.406 ms | 1 | 200 | 877 (717 + 160) | R$ 0,00 |
| Total | 4 aprovados, 0 reprovados | 49/49 | 2.405,25 / 2.403 ms (médias) | 4 | 4 × 200 | 6.230 | R$ 0,00 |

Foto e print somaram 28/28 campos e 4.300 tokens, com média de **2.341 ms por caso**. Áudio somou 21/21 campos e 1.930 tokens, com média de **2.469,5 ms por caso**. Houve **zero** HTTP 429, HTTP 503, timeouts e retries. A precisão cobre tipo, data, valor, categoria, pagamento, contraparte e origem. Descrição e confiança ficam registradas no JSONL. Nenhum caso apresentou perguntas pendentes.

## Resultados individuais

- **nota-01.** O cupom sintético traz mercadorias de R$ 256,90, desconto de R$ 26,90 e total de R$ 230,00. O modelo retornou uma despesa de estoque de **R$ 230,00**, em 24/11/2026, paga via Pix, com contraparte Armazém Horizonte e origem foto. Coincidiu com o gabarito.
- **print-01.** O extrato sintético lista três vendas e um total diário. O modelo retornou só as três receitas de vendas, **R$ 42,90 no Pix**, **R$ 87,10 no cartão** e **R$ 60,00 no Pix**, todas em 24/11/2026, sem contraparte e com origem print. O total de R$ 190,00 ficou fora dos lançamentos, como esperado.
- **audio-01.** A fala sintética informa uma venda e um gasto de frete. O modelo retornou uma receita de vendas de **R$ 1.200,00 no cartão** e uma despesa de frete de **R$ 300,00 no Pix**, ambas em 24/11/2026 (data de referência do caso), sem contraparte e com origem áudio. Coincidiu com o gabarito.
- **audio-03.** A fala sintética informa um serviço de costura recebido ontem. O modelo retornou uma receita de serviços prestados de **R$ 80,00 no Pix** em 23/11/2026, sem contraparte e com origem áudio. Coincidiu com o gabarito.

Os arquivos originais foram preservados. [JSONL de imagens](2026-11-29T14-43-23-621Z.jsonl) · [JSONL de áudios](2026-11-29T14-43-53-836Z.jsonl)

A chamada direta ao provider cobriu as fixtures existentes, incluindo WAV. O aplicativo grava outros formatos conforme o navegador. Permissões, captura, envio pela interface, API publicada e compatibilidade com celular físico seguem com verificação própria.

## Revisão do PR #62 (registro histórico)

O parecer abaixo se refere ao commit revisado na data da avaliação.

**Parecer: precisa de correções antes da aprovação.** Revisão do diff no commit `0db03f1`. CI verde em `check`, `audit`, `secrets` e preview da Vercel. Localmente, 126/126 testes determinísticos passaram em sete suítes, incluindo gravador, tela de gravação, leitura do formulário, ingestão e validação de mídia. O preview redirecionou para SSO da Vercel. As variáveis de IA e o fluxo integrado no preview ficaram sem validação. Na consulta ao GitHub, só havia comentário do bot da Vercel e nenhuma revisão publicada pelo Murilo. [PR #62](https://github.com/ArthurSenna25/conta-comigo/pull/62) · [CI](https://github.com/ArthurSenna25/conta-comigo/actions/runs/46273269817)

### Achados

1. **P2 — Permissão tardia pode sobrescrever um envio em curso.** Em `app/(app)/adicionar/adicionar.tsx:64,110–125`, a limpeza de outra ação alcança só o gravador já inicializado. `gravador.ts:49` inicia a captura quando a permissão é concedida. Para reproduzir com mocks, deixe a promessa de permissão pendente, comece um envio por texto ou imagem e conceda a permissão antes de ele terminar. A captura pode começar e a tela de gravação pode substituir o estado do envio. Use um identificador ou sinal de cancelamento por solicitação, invalide-o ao começar outra ação ou desmontar e libere as tracks assim que uma permissão tardia resolver.
2. **P2 — O timer envia o áudio sem ação explícita.** Em `app/(app)/adicionar/gravador.ts:66,80–88`, o timer encerra a captura pelo mesmo caminho de `Parar e enviar`. Em `adicionar.tsx:130–131`, um arquivo válido segue para a API. Para reproduzir com mocks, grave por 30 segundos sem tocar em enviar e observe a chamada de ingestão. O áudio pode chegar ao Gemini Free mesmo quando a pessoa só esperava o fim da gravação. Ao atingir o limite, finalize a captura e deixe o envio ou descarte a cargo da pessoa. A confirmação do lançamento em `/conferir` é uma etapa posterior.
3. **P2 — O envio de voz diverge da política e dos termos.** `app/legal/privacidade/page.tsx:59–62` e `app/legal/termos/page.tsx:29–31` descrevem o envio de texto. Leia a política e compare com o fluxo de áudio usando ingestão em mock. O aviso apresentado na tela informa o uso de IA, enquanto a política deixa a voz fora da descrição do tratamento. Alinhar a cobertura dos documentos e a necessidade de atualizar a versão do consentimento antes de habilitar o áudio.

### Guardas e QA físico

O portão valida sessão, perfil e consentimento. A conta real é recusada antes da leitura do corpo e da reserva de IA. A demo valida o teto de 1 MiB no cliente e no servidor, antes da reserva. A validação no servidor confere a assinatura do contêiner. Há uma leitura em andamento por vez, tratamento de 429, 503, 504 e timeout do cliente, preenchimento manual e confirmação explícita em `/conferir` antes de salvar.

Em iPhone/Safari e Android/Chrome, conferir permissão concedida, negada e pendente, microfone indisponível, cancelamento e saída de tela, fim pelo timer, gravação vazia ou acima do teto e cliques repetidos. Comparar MIME efetivo e assinatura de MP4/M4A ou WebM/Opus com o que o servidor aceita. O gravador rotula o arquivo com o MIME solicitado em `gravador.ts:83–88`, por isso vale inspecionar o arquivo efetivamente emitido em cada aparelho. Validar carregamento, erros e alternativa manual com mocks, além do rascunho e confirmação de salvamento. Essas verificações de aparelho seguem pendentes.
