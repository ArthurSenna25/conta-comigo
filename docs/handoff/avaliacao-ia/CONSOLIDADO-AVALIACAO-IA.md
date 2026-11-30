# Consolidado das avaliações finais da IA

| Lote | Casos aprovados | Chamadas HTTP 200 | Respostas determinísticas | Campos de extração corretos | Latência média | Tokens reportados |
|---|---:|---:|---:|---:|---|---:|
| [Chat · 28/11](RELATORIO-28-11-AVALIACAO-REAL-CHAT.md) | 8/8 | 7 | 1 | — | 0,78 s por chamada externa | 5.184 |
| [Imagens · 29/11](RELATORIO-29-11-AVALIACAO-REAL-MIDIAS.md) | 2/2 | 2 | 0 | 28/28 | 2,341 s por caso | 4.300 |
| [Áudios · 29/11](RELATORIO-29-11-AVALIACAO-REAL-MIDIAS.md) | 2/2 | 2 | 0 | 21/21 | 2,470 s por caso | 1.930 |
| **Total** | **12/12** | **11** | **1** | **49/49** | — | **11.414** |

Houve **zero retries, HTTP 429, HTTP 503 e timeouts** nas avaliações finais. O custo monetário registrado foi de **R$ 0,00**. As seis citações do chat coincidiram com o gabarito e a base jurídica usada na rodada. O caso `simulacao` foi aprovado com resposta determinística e sem chamada externa.

## Método e escopo

Os coletores foram executados localmente com o Gemini Free (`gemini-3.5-flash-lite`) e dados exclusivamente sintéticos. As chamadas externas exercitaram o provedor diretamente. No chat, o coletor também percorreu a lógica local que gera a resposta determinística. O gabarito de extração compara sete campos por lançamento esperado, incluindo valores, datas e origem. As latências do chat usam `medicoes[].duracaoMs` (778,714 ms em média). As de mídia usam `duracaoMs` por caso. As medições falam sobre estas amostras e versões do código. A qualidade geral da IA, a disponibilidade em produção e o QA integrado em celular exigem evidências próprias.

Os JSONL abaixo são cópias byte a byte dos originais locais. Contêm somente entradas sintéticas, saídas e medições, com URLs de fontes jurídicas públicas. Nenhuma chamada adicional foi feita para produzir esta documentação.

| Evidência | SHA-256 |
|---|---|
| [Chat](2026-11-28T20-54-34-890Z.jsonl) | `e806ae7974b4405bb07926f66f67419309ea2ef99261512a8a084f7f54bea9dd` |
| [Imagens](2026-11-29T14-43-23-621Z.jsonl) | `18de75b74ab9de3bb2d68d2fe13056a173df560fb6f943d1a0ebc9d1d2e82275` |
| [Áudios](2026-11-29T14-43-53-836Z.jsonl) | `8bae7ad21e087e3d8f8319e8b33fefc866f814f22f00ae63a8ed1b4b1f0fef8e` |

As rodadas de 24/11 são [evidências históricas separadas](NOTA-24-11-RODADAS-HISTORICAS.md). Este consolidado documenta as rodadas finais para a [página pública de avaliação do PR #74](https://github.com/ArthurSenna25/conta-comigo/pull/74).
