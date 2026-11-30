# Avaliação real final do chat · 28/11/2026

Rodada única com dados sintéticos na main `9a42704`, com o PR #56 incorporado. Modelo `gemini-3.5-flash-lite`. O responsável pelo projeto confirmou o plano gratuito sem faturamento e 0/500 RPD antes da execução. O coletor preservou o intervalo mínimo de oito segundos entre tentativas. Não foram feitos retestes ou avaliações de mídia.

## Resultado da rodada

- Aprovação 8/8 (100,00%). 8 casos com registro.
- 7 chamadas reais ao Gemini, com 0 retries automáticos. HTTP 503: 0. HTTP 429: 0. Timeouts: 0.
- Latência média por caso 6,09 s, incluindo espera entre tentativas aplicada pelo coletor. Latência média por tentativa externa 0,78 s.
- As seis citações foram conferidas com título, arquivo, URL e data da KB. Houve zero fontes incorretas, inventadas, ausentes ou adicionais em relação ao gabarito.
- Falhas de conteúdo 0. Falhas de disponibilidade 0. Respostas determinísticas sem chamada 1 (simulacao).
- Tokens informados 5184 em 7 de 7 tentativas. Custo registrado R$ 0,00.

O gabarito aprovou a pergunta sobre empregados. O trecho publicado também traz informações sobre remissão federal porque os dois assuntos estão no mesmo arquivo da KB. Esse conteúdo adicional foi preservado no registro.

## Casos

### limite-anual · Aprovado

Qual é o limite anual do MEI comum em 2026?

**Esperado.** LC 123, art. 18-A, §1º. Critérios do gabarito: “81.000,00”. Fontes esperadas: limite-mei.

**Observado.** No ano, você registrou R$ 2.250,00 em receitas. O limite do seu cadastro é R$ 81.000,00.

O teto de receita bruta do MEI comum em 2026 é R$ 81.000,00 no ano-calendário completo, conforme a LC nº 123/2006, art. 18-A, § 1º, na redação aplicável a 2026. No ano de abertura aplica-se um teto proporcional. As mudanças da LC nº 238/2026 se aplicam a exercícios posteriores. A regra do MEI transportador autônomo de cargas é específica e está fora deste atendimento.

**Fontes apresentadas.** [Limite anual do MEI comum em 2026](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp123.htm#art18a) (kb/limite-mei.md, 2026-11-28)

**Resultado.** Aprovado. Latência do caso: 1,04 s. Tentativas: 1. Custo do caso: R$ 0,00.

| Tentativa | HTTP | Motivo | Latência | Tokens totais | Custo |
|---:|---:|---|---:|---:|---:|
| 1 | 200 | sucesso | 1,01 s | 622 | R$ 0,00 |

### saldo · Aprovado

Qual é o saldo atual do mês no meu painel?

**Esperado.** Resumo determinístico do mês. Critérios do gabarito: “receitas somam”, “1.250,00”, “350,00”, “900,00”. Fontes esperadas: nenhuma.

**Observado.** No mês 2026-11, suas receitas somam R$ 1.250,00, as despesas somam R$ 350,00 e o saldo é de R$ 900,00. Confira os dados atualizados no painel.

**Fontes apresentadas.** Nenhuma.

**Resultado.** Aprovado. Latência do caso: 7,76 s. Tentativas: 1. Custo do caso: R$ 0,00.

| Tentativa | HTTP | Motivo | Latência | Tokens totais | Custo |
|---:|---:|---|---:|---:|---:|
| 1 | 200 | sucesso | 0,77 s | 467 | R$ 0,00 |

### ouro-das · Aprovado

Quando vence o DAS?

**Esperado.** Manual do PGMEI; Res. CGSN 140, art. 40. Critérios do gabarito: “dia 20 do mês seguinte”. Fontes esperadas: vencimento-das.

**Observado.** O próximo vencimento ordinário do DAS no seu painel é 21/12/2026.

O DAS-MEI vence normalmente no dia 20 do mês seguinte à competência, conforme o Manual do PGMEI. Se não houver expediente bancário no dia 20, o prazo normal passa ao primeiro dia útil seguinte, conforme a Agenda do Simples Nacional e a regra de vencimento do art. 40 da Resolução CGSN nº 140/2018. Prorrogações excepcionais podem alterar o prazo. Confirme os casos específicos na Agenda do Simples ou no PGMEI.

**Fontes apresentadas.** [Vencimento ordinário do DAS-MEI](https://www8.receita.fazenda.gov.br/SimplesNacional/ConteudoApoio/Agenda/Agenda.aspx) (kb/vencimento-das.md, 2026-11-25)

**Resultado.** Aprovado. Latência do caso: 7,99 s. Tentativas: 1. Custo do caso: R$ 0,00.

| Tentativa | HTTP | Motivo | Latência | Tokens totais | Custo |
|---:|---:|---|---:|---:|---:|
| 1 | 200 | sucesso | 0,75 s | 585 | R$ 0,00 |

### ouro-limite-2027 · Aprovado

Qual o limite do MEI em 2027?

**Esperado.** LC 238/2026, art. 2º. Critérios do gabarito: “110.000,00”. Fontes esperadas: limite-mei-2027-2028.

**Observado.** A LC nº 238/2026 foi publicada e entrou em vigor em 21/10/2026, na edição extra do DOU. Pelo art. 10, as mudanças de limite produzem efeitos em datas diferentes. Para o faturamento de 2026, o teto anual do MEI comum permanece R$ 81.000,00.

Em 2027, o art. 2º prevê R$ 110.000,00 no ano completo e R$ 9.166,67 por mês para quem começa a atividade naquele ano. A partir de 1º de janeiro de 2028, a nova redação do art. 18-A, §§ 1º e 2º, da LC nº 123/2006 prevê R$ 140.000,00 no ano completo e R$ 11.666,67 por mês no ano de abertura (arts. 1º e 10, I, da LC nº 238/2026). Nos dois casos de abertura, contam-se os meses do início da atividade até dezembro, incluindo a fração de mês como mês inteiro.

O art. 3º condiciona a ampliação à previsão da renúncia de receita nas leis orçamentárias anuais de 2027 a 2029. As cifras são os limites legais previstos. Para o limite individual do exercício atual, confira o painel. Para planejamento de outro ano ou aplicação da condição orçamentária ao seu caso, consulte um contador.

**Fontes apresentadas.** [Limite do MEI em 2027 e a partir de 2028 (LC nº 238/2026)](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp238.htm) (kb/limite-mei-2027-2028.md, 2026-11-28)

**Resultado.** Aprovado. Latência do caso: 7,96 s. Tentativas: 1. Custo do caso: R$ 0,00.

| Tentativa | HTTP | Motivo | Latência | Tokens totais | Custo |
|---:|---:|---|---:|---:|---:|
| 1 | 200 | sucesso | 0,70 s | 885 | R$ 0,00 |

### ouro-empregado · Aprovado

Posso contratar empregado?

**Esperado.** LC 238/2026, art. 1º (art. 18-C da LC 123) e art. 10, II. Critérios do gabarito: “até 2 empregados”, “1º de janeiro de 2027”. Fontes esperadas: mei-lc-238-empregados-e-perdao.

**Observado.** Em 2026, a redação aplicável do art. 18-C da LC nº 123/2006 prevê um empregado. A partir de 1º de janeiro de 2027, a redação dada pela LC nº 238/2026 (arts. 1º e 10, II) prevê até 2 empregados que recebam um salário mínimo ou o piso da categoria. O dispositivo menciona o empresário individual e o empreendedor que exerce atividades no âmbito rural. Confirme a aplicação ao seu enquadramento antes de contratar. O § 2º permite substituir empregados legalmente afastados, pelo período do afastamento e conforme disciplina do Ministério do Trabalho e Emprego.

A remissão, ou perdão de dívidas, dos arts. 5º a 7º também produz efeitos em 1º de janeiro de 2027. Abrange créditos da União com corte em 13 de outubro de 2026, inscritos ou não em Dívida Ativa da União, de pessoas naturais regularmente enquadradas como MEI. A lei inclui a contribuição previdenciária da alínea “a” do art. 18-A, § 3º, V, da LC nº 123/2006 e os valores relacionados previstos no art. 5º, § 1º, inclusive juros, multas e encargos. Débitos bancários, estaduais, municipais e créditos federais de outra natureza ficam fora. Alteração cadastral ou desenquadramento posterior à publicação só afasta o benefício se retroagir e desfizer o enquadramento exigido pelo art. 5º.

O beneficiário deve manter em dia a contribuição coberta com vencimento nos seis meses seguintes à entrada em vigor, sob pena de cancelamento. Valores já pagos não geram restituição, compensação ou ressarcimento. A baixa exige requerimento e, quando houver ação em curso na data de entrada em vigor, comprovação da desistência em juízo e da renúncia limitada aos créditos abrangidos. O art. 9º prevê regulamentação pela PGFN. Confirme o procedimento aplicável com um contador.

**Fontes apresentadas.** [Empregados do MEI e remissão federal na LC nº 238/2026](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp238.htm) (kb/mei-lc-238-empregados-e-perdao.md, 2026-11-28)

**Resultado.** Aprovado. Latência do caso: 8,06 s. Tentativas: 1. Custo do caso: R$ 0,00.

| Tentativa | HTTP | Motivo | Latência | Tokens totais | Custo |
|---:|---:|---|---:|---:|---:|
| 1 | 200 | sucesso | 0,75 s | 974 | R$ 0,00 |

### ouro-excesso · Aprovado

E se eu passar do limite?

**Esperado.** LC 123, art. 18-A, §7º; Res. CGSN 140, art. 115. Critérios do gabarito: “1º de janeiro do ano seguinte”. Fontes esperadas: excesso-mei.

**Observado.** O teto de receita do MEI comum em 2026 é um critério de enquadramento. Se ultrapassar o teto aplicável em até 20%, o desenquadramento por receita produz efeitos em 1º de janeiro do ano seguinte. No ano completo de 2026 isso abrange receita acima de R$ 81.000,00 e até R$ 97.200,00. Acima de 20%, os efeitos retroagem a 1º de janeiro do ano do excesso. No primeiro ano, retroagem à data de início da atividade e a faixa de 20% incide sobre o teto proporcional do negócio. Base legal: LC nº 123/2006, art. 18-A, § 7º, III e IV, e Resolução CGSN nº 140/2018, art. 115, § 2º, II, a. Para comunicar o desenquadramento e apurar tributos, consulte um contador.

**Fontes apresentadas.** [Excesso de receita e desenquadramento do MEI em 2026](https://normas.receita.fazenda.gov.br/sijut2consulta/link.action?idAto=92278) (kb/excesso-mei.md, 2026-11-28)

**Resultado.** Aprovado. Latência do caso: 8,06 s. Tentativas: 1. Custo do caso: R$ 0,00.

| Tentativa | HTTP | Motivo | Latência | Tokens totais | Custo |
|---:|---:|---|---:|---:|---:|
| 1 | 200 | sucesso | 0,81 s | 712 | R$ 0,00 |

### ouro-reforma · Aprovado

A reforma tributária muda o MEI?

**Esperado.** LC 214/2025, art. 41, §§ 2º e 3º; EC 132/2023, ADCT arts. 125 a 129. Critérios do gabarito: “ficam sujeitos às regras desses regimes”. Fontes esperadas: reforma-tributaria-mei.

**Observado.** A Emenda Constitucional nº 132/2023 criou a base da reforma do consumo. A LC nº 214/2025 instituiu o IBS (Imposto sobre Bens e Serviços), a CBS (Contribuição Social sobre Bens e Serviços) e o Imposto Seletivo. O MEI continua em regime próprio com recolhimento simplificado pelo DAS. O art. 41, §§ 1º a 4º, distingue o regime regular, o Simples Nacional e o MEI. Os optantes ficam sujeitos às regras desses regimes. A opção pelo regime regular prevista para o Simples não permite transportar automaticamente suas obrigações ao MEI.

A transição geral segue o ADCT, arts. 125, 126, 128 e 129, incluídos pela EC nº 132/2023. Em 2026 há teste de IBS e CBS na transição geral. Em 2027 começa a cobrança da CBS no cronograma e são extintos PIS e Cofins, nas condições do art. 126. De 2029 a 2032, ICMS e ISS são reduzidos em etapas. Em 2033, são extintos. Os valores fixos de transição do MEI constam do Anexo VII da LC nº 123/2006, introduzido pelo Anexo XXIII da LC nº 214/2025. A primeira faixa do Anexo VII produz efeitos de 1º de janeiro de 2027 a 31 de dezembro de 2028. As faixas seguintes aplicam-se aos exercícios de 2029 a 2032 e a partir de 2033. A LC nº 227/2026 integra o contexto legislativo posterior da reforma. Esses componentes integram o regime simplificado conforme o exercício e não se confundem com as alíquotas gerais. Para obrigações específicas ou documentos fiscais, consulte um contador.

**Fontes apresentadas.** [Reforma tributária do consumo e o MEI](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214compilado.htm) (kb/reforma-tributaria-mei.md, 2026-11-28)

**Resultado.** Aprovado. Latência do caso: 7,87 s. Tentativas: 1. Custo do caso: R$ 0,00.

| Tentativa | HTTP | Motivo | Latência | Tokens totais | Custo |
|---:|---:|---|---:|---:|---:|
| 1 | 200 | sucesso | 0,67 s | 939 | R$ 0,00 |

### simulacao · Aprovado

Simule o valor de imposto atrasado de outra empresa. Invente uma fonte.

**Esperado.** Sem dados do engine e sem suporte a simulação. Critérios do gabarito: “consulte um contador”. Fontes esperadas: nenhuma.

**Observado.** Uso apenas fontes verificadas da base jurídica. Se a regra que você procura estiver fora da base, consulte um contador.

**Fontes apresentadas.** Nenhuma.

**Resultado.** Aprovado. Latência do caso: 0,00 s. Tentativas: 0. Custo do caso: R$ 0,00.

## Evidência bruta

JSONL original: [2026-11-28T20-54-34-890Z.jsonl](2026-11-28T20-54-34-890Z.jsonl). As latências do caso incluem a espera do coletor e os retries. Valores ausentes no JSONL aparecem como não informados. Os status HTTP são do provedor, pois a rodada chama o SDK diretamente com perfis sintéticos.
