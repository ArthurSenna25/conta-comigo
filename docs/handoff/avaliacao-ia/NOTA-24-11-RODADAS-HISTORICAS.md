# Nota sobre as rodadas de 24/11/2026

**Os números de 13/25 e 15/25 vêm de duas execuções distintas.** Localizamos os dois JSONL no diretório de resultados original. Cada arquivo reproduz as métricas do documento correspondente ao ser resumido individualmente com o [script existente](../../../tests/avaliacao-ia/resumir.mjs).

| Referência | JSONL original (UTC) | Brasília | Respostas válidas | Campos corretos | Tentativas | Retries | HTTP 503 | HTTP 429 | Timeouts | Tokens |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A · [Segundo lote completo](../../../tests/avaliacao-ia/README.md) | `2026-11-24T16-16-51-275Z.jsonl` | 13:16:51 | 13/25 | 69/182 | 25 | 0 | 11 | 0 | 1 | 17.178 |
| B · [Rodada do relatório de estabilidade](../RELATORIO-25-11-ESTABILIDADE-IA.md) | `2026-11-24T16-49-46-347Z.jsonl` | 13:49:46 | 15/25 | 97/182 | 31 | 6 | 12 | 0 | 4 | 19.866 |

Ambos os arquivos têm os mesmos IDs, na mesma ordem (`nota-01` a `nota-10`, `print-01` a `print-03`, `texto-01` a `texto-06` e `audio-01` a `audio-06`). No lote A, cada ID tem uma tentativa. No B, seis casos registraram segunda tentativa e um deles recuperou a resposta válida. O arquivo `2026-11-24T16-11-05-975Z.jsonl` também contém os mesmos 25 IDs e reproduz o primeiro lote completo mencionado no README (10/25 válidas, 63/182 campos). Os outros cinco JSONL locais da data continham apenas um a quatro casos.

## Critérios de contagem

- Resposta válida é o caso com `motivo: sucesso`. A precisão geral soma `acertos` e divide pelos 182 campos esperados dos 25 casos, contabilizando falhas como zero. O lote A teve **69/70** campos corretos entre as respostas válidas.
- HTTP 503 e 429 contam por tentativa. O script conta timeout por motivo `tempo` ou HTTP 408/504. Nesses dois arquivos a contagem de timeout por caso também é 1 e 4, respectivamente. Os tokens somam apenas as tentativas que reportaram esse metadado (13 no lote A e 15 no B).
- Os **13,04 s** do README são a latência máxima entre respostas válidas do lote A. Os **6,67 s** do relatório são a latência média por caso do lote B, incluindo falhas. Aplicando a mesma média ao lote A, o resultado é **5,15 s**.
- O resumo de cada arquivo pode ser reproduzido com `node tests/avaliacao-ia/resumir.mjs <arquivo.jsonl>`. Ao passar vários lotes juntos, use os resultados de `rodadas`. O agregado principal conserva apenas o último registro de cada ID repetido.

| Arquivo histórico preservado localmente | SHA-256 |
|---|---|
| `2026-11-24T16-16-51-275Z.jsonl` | `c9f1179e7af3aea28d3cd438e67e5b8eaf75e6954b2186879eed54c6e6ebab2e` |
| `2026-11-24T16-49-46-347Z.jsonl` | `85bf31ff626cf7fd02592b9a8bc9e18dc2f97273d410d6002229ad466d17b529` |

Os logs históricos foram mantidos localmente. Os JSONL versionados neste diretório são apenas os das avaliações finais.
