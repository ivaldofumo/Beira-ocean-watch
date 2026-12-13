# BEIRA OCEAN WATCH — Relatório técnico da análise integrada

**Avaliação:** Oceanografia Operacional — Sistema Virtual de Oceanografia Operacional  
**Instante válido de referência:** 12 de Dezembro de 2026, 00:00 UTC  
**Ponto:** 20,000° S; 35,50001° E  
**Área regional:** 19–21° S; 34,5–36,5° E

## 1. Objectivo

Integrar parâmetros de ondas e correntes superficiais no sector oceânico adjacente à Beira. A integração pretende caracterizar o estado do mar e contextualizar o transporte superficial, produzindo informação de apoio à interpretação operacional. Não constitui um serviço oficial de previsão ou alerta.

## 2. Fontes e variáveis

### ERA5 — referência histórica
Dados horários de 1/01/1991 a 31/12/2020, com 262.992 registos no ponto devolvido pelo CDS (20,0° S; 35,5° E). Foram analisados altura significativa combinada de ondas e swell, período médio e direcção média. Para os parâmetros de onda utilizados, a resolução espacial é 0,5°.

### Copernicus Marine — ondas
Produto Global Ocean Waves Analysis and Forecast, modelo MFWAM; dataset `cmems_mod_glo_wav_anfc_0.083deg_PT3H-i_202411`. O ficheiro contém 73 tempos válidos de três em três horas, entre 8/12/2026 00:00 e 17/12/2026 00:00 UTC. Variáveis: `VHM0` (m), `VTM02` (s) e `VMDR` (graus, direcção de onde vêm as ondas). Resolução horizontal nominal: 0,083°.

### Copernicus Marine — correntes superficiais
Produto Global Ocean Physics Analysis and Forecast; dataset de correntes superficiais horárias `cmems_mod_glo_phy_anfc_merged-uv_PT1H-i_202211`. O ficheiro contém 169 instantes horários, de 8/12/2026 23:00 a 15/12/2026 23:00 UTC. Profundidade representativa: 0,494 m; grelha de 25 × 24 pontos. Variáveis: `uo`, `vo` (corrente oceânica euleriana); `utide`, `vtide` (componente de maré); `vsdx`, `vsdy` (deriva de Stokes); `utotal`, `vtotal` (velocidade superficial total).

A janela comum ondas-correntes é 9/12/2026 00:00 a 15/12/2026 21:00 UTC, com 56 tempos coincidentes espaçados de três horas. O ficheiro de correntes não cobre o dia 8 completo.

## 3. Controlo de qualidade

As cadências temporais são regulares no ponto de referência: 169 valores horários de correntes e 73 valores de ondas no respectivo eixo temporal. Não se substituíram células mascaradas por zero. No instante seleccionado, 417 de 600 células de correntes (69,5%) e 425 de 625 células de ondas (68,0%) têm valores válidos.

Os componentes totais aproximam-se da soma vectorial das componentes oceânica, de maré e de Stokes; o resíduo máximo absoluto indicado pela verificação de fecho foi 0,000977 m s⁻¹, compatível com arredondamento/precisão dos dados.

## 4. Diagnóstico histórico e recente

ERA5 (1991–2020): Hs média 1,21 m; mediana 1,10 m; P95 2,11 m; período médio 6,39 s. A direcção predominante de proveniência foi SE (54,5%), seguida de SSE (17,7%) e ESE (12,6%). A média de Hs foi maior na Primavera austral (SON: 1,25 m), enquanto o P95 sazonal máximo ocorreu no Inverno (JJA: 2,20 m). Não foi aplicado teste de tendência; portanto, não se conclui tendência de longo prazo.

Ondas Copernicus na janela de 8–17 de Dezembro: VHM0 média 1,238 m (mínimo 0,81 m; máximo 1,64 m); VTM02 média 4,763 s; VMDR média circular aproximada de 127,1°. Este período curto descreve variação intra-semanal e não representa climatologia.

Correntes no ponto ao longo dos 169 registos: velocidade superficial total média 0,339 m s⁻¹, mediana 0,343 m s⁻¹ e P95 0,564 m s⁻¹. As magnitudes médias da componente oceânica, maré e Stokes foram, respectivamente, 0,178, 0,278 e 0,071 m s⁻¹. A contribuição de maré foi a maior das três em média nesta janela curta; esta conclusão não deve ser generalizada para outras épocas.

### 4.1 Interpretação física dos padrões observados

#### Ondas: geração, propagação e distribuição

As ondas de gravidade são geradas pela transferência de energia do vento para a superfície do mar. O crescimento do campo de ondas depende da velocidade do vento, da duração da sua actuação e do fetch (extensão da superfície sobre a qual o vento sopra). As ondas que se afastam da região de geração podem propagar-se como swell e manter energia mesmo quando o vento local já não sopra na mesma direcção.

A variável ERA5 `swh` e a variável Copernicus `VHM0` descrevem a altura significativa combinada do campo de ondas. Não se separaram neste exercício as componentes de ondas de vento e swell. Assim, a frequência de proveniência de sudeste no ERA5 (54,5%) caracteriza a direcção mais frequente de chegada das ondas, mas não identifica a direcção do vento gerador nem a localização da fonte de swell. A direcção de proveniência deve ser distinguida da direcção de propagação: ondas provenientes de SE propagam-se aproximadamente para NW, antes de alterações por refração e transformação em águas rasas.

A altura significativa média ERA5 foi 1,21 m, a mediana 1,10 m e o P95 2,11 m. A média superior à mediana e a distância até ao P95 mostram que a média isolada não descreve adequadamente a parte superior da distribuição. O P95 representa o percentil dos estados de mar horários e não a altura máxima de uma onda individual.

A média sazonal mais elevada ocorreu na Primavera austral (SON: 1,25 m), enquanto o P95 sazonal mais elevado ocorreu no Inverno (JJA: 2,20 m). A estação com maior média não coincide, portanto, com a estação em que a cauda superior da distribuição apresenta o maior valor. Não foi aplicado teste de significância nem foram integrados campos de vento ou partições espectrais; a diferença não é atribuída a um mecanismo atmosférico específico. O máximo horário de 8,23 m, em 14/03/2019 às 13:00 UTC, é tratado como extremo do produto ERA5 e não é associado a um ciclone ou evento específico sem confirmação independente.

Sitoe, Hoguane e Haddout (2023) analisaram dados semanais de 29/06/2019 a 31/12/2021 em dez áreas costeiras seleccionadas do Canal de Moçambique, incluindo uma quadrícula costeira de Beira, e reportaram Hs média aproximada de 1,8 ± 0,6 m para Beira e ondas geralmente mais elevadas no Inverno austral, que nesse estudo foi considerado de Abril a Outubro. Esse resultado constitui contexto regional, mas não é validação directa do ERA5 utilizado aqui: diferem a fonte de dados, o período, a amostragem, a extensão espacial e a definição sazonal (quadrícula costeira de vários graus versus um ponto da grelha ERA5 de 0,5°; Abril–Outubro versus JJA). A comparação recomenda validação futura com observações e produtos de maior resolução, mas não justifica substituir os resultados do presente conjunto.

#### Ondas recentes: evolução temporal e período

No produto Copernicus, VHM0 variou entre 0,81 e 1,64 m, com máximo em 11/12 às 00:00 UTC e mínimo em 14/12 às 09:00 UTC. A subida até 11 de Dezembro e a redução posterior descrevem a evolução do campo modelado no ponto de referência. Podem reflectir mudanças no forçamento do vento e/ou a passagem de sistemas de swell, mas a análise não permite distinguir essas contribuições porque não foram extraídas variáveis de vento nem partições espectrais de wind sea e swell.

A direcção média de proveniência roda de valores próximos de 141° no início para cerca de 112–117° na parte final da janela, caracterizando uma rotação do campo direccional de um quadrante mais próximo de SE para ESE. Esta mudança não identifica, por si só, o sistema meteorológico responsável.

O período médio ERA5 (`mwp`, média de 6,39 s) e o período Copernicus `VTM02` (média de 4,76 s) não devem ser tratados como métricas idênticas. O VTM02 é calculado a partir dos momentos espectrais 0 e 2 e é próximo do período de zero-upcrossing. A diferença numérica entre 6,39 s e 4,76 s não demonstra, por si só, que as ondas se tornaram temporalmente mais curtas; também reflecte definições espectrais e janelas de amostragem diferentes. A distinção entre wind sea e swell exigiria variáveis particionadas, por exemplo `VHM0_WW`, `VHM0_SW1`, os respectivos períodos e direcções.

#### Correntes superficiais: componentes e dinâmica regional

O produto Copernicus SMOC (Surface and Merged Ocean Currents) combina três contribuições vectoriais: circulação oceânica geral (`uo`, `vo`), correntes de maré (`utide`, `vtide`) e deriva de Stokes associada às ondas (`vsdx`, `vsdy`). A velocidade superficial total resulta da soma das componentes zonal e meridional:

`utotal = uo + utide + vsdx`  
`vtotal = vo + vtide + vsdy`

No instante de referência, as magnitudes foram 0,149 m/s para a componente oceânica, 0,437 m/s para a maré e 0,043 m/s para Stokes; o módulo da velocidade superficial total foi 0,453 m/s. A maré foi a maior contribuição individual nesse instante. Na janela horária completa, as médias das magnitudes foram 0,178, 0,278 e 0,071 m/s, respectivamente. Estas estatísticas descrevem a janela analisada e não demonstram dominância permanente da maré durante o ano.

O Banco de Sofala é uma plataforma continental larga e pouco profunda, com marés fortes. Chevane et al. (2016), usando ROMS, estimaram correntes barotrópicas de maré de aproximadamente 0,4–0,7 m/s durante marés vivas na região central do Banco e descreveram elipses de maré orientadas transversalmente à plataforma, bem como efeitos na mistura vertical e na formação de frentes de maré. A componente de maré de 0,437 m/s no nosso instante é da mesma ordem de grandeza, mas a comparação não constitui validação: são diferentes períodos, posições, configurações de modelo, profundidades e condições de maré.

A circulação regional do Banco de Sofala resulta da combinação de correntes costeiras, marés e processos de maior escala no Canal de Moçambique. A literatura descreve uma corrente superficial costeira predominantemente para norte, presumivelmente associada aos ventos predominantes de sudeste, e a influência de vórtices que se propagam para sul ao largo. Estudos de modelação mostram que a influência dos vórtices sobre a circulação da plataforma e a direcção das plumas fluviais depende da sua intensidade e proximidade da margem. A circulação média ao largo de Beira foi descrita como relativamente fraca e menos sensível a esses vórtices do que noutras partes do Banco. Por isso, o vector instantâneo para NW no ponto offshore seleccionado não deve ser interpretado como a corrente costeira regional nem como a direcção persistente do transporte em toda a área.

A deriva de Stokes representa uma velocidade média associada ao movimento orbital assimétrico das partículas sob ondas progressivas; à superfície, tende a actuar na direcção de propagação das ondas e diminui com a profundidade. A inclusão desta componente torna o SMOC mais adequado à representação da deriva superficial do que a utilização isolada da circulação oceânica Euleriana. No entanto, o vector SMOC não é a trajectória garantida de uma rede, bóia ou embarcação. A trajectória real depende também do vento directo sobre o objecto (leeway), mistura turbulenta, profundidade de imersão, geometria e interacções onda-corrente não integralmente resolvidas por uma soma simples de componentes.

#### Síntese integrada e limites da inferência

Às 00:00 UTC de 12/12/2026, as ondas provinham de 135,4° (SE) e propagavam-se aproximadamente para 315,4° (NW); a velocidade superficial total deslocava-se para 312,8° (NW). A diferença angular de cerca de 2,6° descreve um alinhamento cinemático instantâneo, não prova acoplamento dinâmico nem causalidade. A correlação exploratória entre Hs e magnitude da velocidade total nos 56 tempos coincidentes foi r ≈ 0,07, uma associação linear fraca na amostra curta. Sem campos de vento, espectros particionados, séries mais longas e observações in situ, não é possível atribuir os padrões a um mecanismo único.

### 4.2 Produtos gráficos complementares

Para tornar a variabilidade mais legível e permitir leitura em diferentes escalas, foram acrescentadas quatro visualizações derivadas dos CSV originais:

1. **Climatologia mensal de Hs:** média mensal e P90, calculados a partir dos 262.992 registos horários ERA5 de 1991–2020.
2. **Variabilidade interanual de Hs:** média anual e P95 para cada ano de 1991 a 2020; a figura é descritiva e não representa um teste de tendência.
3. **Rosa direccional de ondas:** frequência por 16 sectores, com predominância de SE (54,54%), seguida de SSE (17,72%) e ESE (12,58%).
4. **Série integrada ondas–correntes:** 56 tempos coincidentes, de três em três horas, entre 9 e 15 de Dezembro de 2026, com dois painéis de escalas independentes: VHM0 (m) e magnitude da corrente superficial total (m s⁻¹).

Os gráficos são produzidos a partir dos ficheiros derivados publicados no repositório; os respectivos CSV permanecem disponíveis para consulta e reutilização. As quatro figuras ampliam a apresentação dos dados existentes, não introduzem novas observações nem alteram os valores calculados.

## 5. Diagnóstico no instante de referência

Em 12/12/2026 às 00:00 UTC, no ponto de referência:

| Indicador | Valor |
|---|---:|
| Altura significativa (VHM0) | 1,32 m |
| Período médio espectral (VTM02) | 5,35 s |
| Direcção média de origem das ondas (VMDR) | 135,4° (SE) |
| Direcção aproximada de propagação das ondas | 315,4° (NW) |
| Magnitude da corrente oceânica | 0,149 m s⁻¹ |
| Magnitude da componente de maré | 0,437 m s⁻¹ |
| Magnitude da deriva de Stokes | 0,043 m s⁻¹ |
| Magnitude da corrente superficial total | 0,453 m s⁻¹ |
| Direcção da corrente total (para onde se desloca) | 312,8° (NW) |

A diferença angular entre o vector da corrente total e a direcção de propagação das ondas é aproximadamente 2,6°. É uma descrição cinemática instantânea, não prova de causalidade nem de interacção onda-corrente acoplada. A corrente total é calculada vectorialmente; não se somam directamente os módulos das componentes.

## 6. Variação temporal e associação exploratória

Nos 56 tempos comuns, a correlação linear exploratória entre Hs e a magnitude da corrente total foi fraca (r ≈ 0,07). Este resultado refere-se apenas à co-variação linear da amostra curta; não permite estabelecer causalidade, excluir mecanismos físicos ou avaliar skill preditiva.

## 7. Avaliação multirriscos e implicações operacionais

A avaliação distingue perigos oceanográficos que podem ser parcialmente caracterizados pelos produtos utilizados e perigos meteorológicos, hidrológicos e costeiros que requerem informação complementar. A estrutura segue a abordagem de avaliação de impactos que relaciona perigo, probabilidade, exposição e vulnerabilidade. Quando não existe previsão probabilística, limiares de impacto ou dados de exposição suficientes, a probabilidade do impacto é indicada como não estimada, e não como zero.

| Perigo | Evidência disponível / lacuna | Elementos expostos | Probabilidade no cenário de 12/12/2026 00:00 UTC | Severidade e magnitude potencial | Confiança |
|---|---|---|---|---|---|
| Agitação marítima e ondas adversas | VHM0 modelada de 1,32 m; sem limiar de impacto por classe de embarcação | Pescadores artesanais, embarcações, artes de pesca, tripulações e operações offshore | Não estimada; a altura de onda é um estado modelado, não uma probabilidade de impacto | Moderada a muito elevada, dependendo da embarcação, exposição, vento e condições locais; desde interrupção da actividade até danos ou acidentes graves | Moderada para campo offshore; baixa para rebentação, zona costeira e segurança específica |
| Correntes e deriva superficial | Corrente total de 0,453 m/s; P95 da série de 0,564 m/s; sem vento/leeway nem drifters | Pescadores, artes e equipamentos flutuantes, operadores e equipas ambientais | Não estimada; não foi calculada probabilidade de perda ou deslocamento de equipamento | Baixa a elevada, dependendo do objecto e da exposição; desde deslocamento localizado até perda de equipamento e custos de recuperação | Moderada para vector modelado; baixa para trajectórias reais |
| Ventos fortes e tempestades | Variáveis de vento, rajadas e pressão não foram integradas | Pescadores, tripulações, comunidades costeiras, mercados e operadores marítimos | Não estimada nesta análise; consultar avisos e previsões do INAM | Moderada a muito elevada, conforme intensidade, duração e exposição | Não avaliada pelo núcleo oceanográfico actual |
| Ciclones tropicais e perigos combinados | Perigo regional documentado; sem previsão de ciclone no produto utilizado | Pescadores, comunidades, infra-estruturas, portos e cadeias de valor da pesca | Não estimada para o instante seleccionado; risco regional histórico não equivale à probabilidade de um evento específico | Muito elevada em cenários severos, com possibilidade de impactos em múltiplas comunidades e sectores | Contexto regional documentado; não avaliado prospectivamente pelo sistema |
| Sobre-elevação meteorológica e inundação costeira | Não foram integrados nível do mar, maré meteorológica, topografia e batimetria costeira | Populações em zonas baixas, locais de desembarque, habitações, estradas e ecossistemas | Não estimada | Alta a muito elevada, desde inundação localizada a afectação extensa de zonas costeiras e infra-estruturas | Baixa para este exercício |
| Chuva intensa e cheias fluviais/urbanas | Não foram integrados precipitação, níveis/caudais fluviais ou drenagem urbana | Comunidades costeiras e ribeirinhas, pescadores, acessos, mercados e infra-estruturas | Não estimada nesta análise; requer previsão meteorológica/hidrológica e estado das bacias | Moderada a muito elevada, podendo interromper acessos, actividades e meios de subsistência | Não avaliada pelo núcleo oceanográfico actual |

A documentação do Banco Mundial identifica a província de Sofala entre as áreas particularmente afectadas por sobre-elevação meteorológica associada a ciclones. O perfil regional da Beira também reconhece a vulnerabilidade a eventos de precipitação intensa, ciclones e inundação costeira. Esta evidência é contextual e não constitui previsão para o instante estudado. O INAM disponibiliza avisos ao público sobre chuva intensa, vento forte, trovoadas e ciclones; o INGD publica planos de contingência e informação de risco hidrológico e de inundações.

### Oportunidades identificadas

- **Pescadores e Conselhos Comunitários de Pesca:** contextualizar ondas e correntes e articular a informação com avisos do INAM antes das actividades no mar.
- **Protecção de artes e equipamentos:** priorizar observações de deriva superficial, sem inferir trajectórias reais apenas a partir do vector modelado.
- **Preparação multirriscos:** combinar informação oceânica com avisos meteorológicos, precipitação, hidrologia e exposição costeira.
- **Gestão ambiental e investigação:** orientar campanhas com bóias, ADCP, drifters e marégrafos e melhorar a cobertura local de observações.
- **Comunicação institucional e comunitária:** partilhar produtos com Conselhos Comunitários de Pesca, URBE, associações, autoridades locais e canais de comunicação adequados, sempre em articulação com avisos oficiais.

A magnitude indicada na matriz é potencial e qualitativa; não representa danos medidos nem uma estimativa monetária ou populacional. A probabilidade não foi calculada para os perigos meteorológicos e costeiros porque as variáveis, as previsões probabilísticas e os dados de exposição necessários não fazem parte da análise actual. A matriz não constitui um aviso oficial nem uma decisão de segurança.

### 7.1 Parecer operacional (requisito 5.6)

**Instante de referência:** 12 de Dezembro de 2026, 00:00 UTC; ponto offshore 20,0° S; 35,5° E. Os valores são campos modelados válidos para o instante e não observações directas em tempo real.

| Elemento | Resultado / interpretação |
|---|---|
| Situação das ondas | VHM0 = 1,32 m; VTM02 = 5,35 s; proveniência de 135,4° (SE). |
| Corrente superficial total | 0,453 m s⁻¹, para 312,8° (NW); a componente de maré tem magnitude 0,437 m s⁻¹. |
| Relação direccional | Propagação das ondas 315,4° (NW) e corrente 312,8° (NW); diferença de cerca de 2,6°, apenas cinemática e instantânea. |
| Evolução posterior indicada pelo produto | Médias diárias de VHM0: 1,04 m (13/12), 0,97 m (14/12), 1,07 m (15/12) e 1,36 m (16/12). Em 17/12 existe apenas um tempo válido às 00:00 UTC (1,44 m), não uma média diária. |
| Grau de confiança | Moderado para a descrição dos campos offshore; baixo para trajectórias reais e condições costeiras/segurança específica; não avaliado para ciclones, cheias e inundação neste conjunto. |

A sequência de ondas indica redução da altura significativa até 14 de Dezembro, seguida de recuperação. O ficheiro não inclui referência independente à inicialização nem lead time; por isso, não se avalia a antecedência exacta nem a skill por prazo. Não foram extrapolados campos de correntes depois de 15/12 às 21:00 UTC.

**Riscos e recomendações.** A configuração modelada é relevante para contextualizar agitação e circulação superficial, planear observações e considerar possível deslocamento de equipamentos flutuantes. Não permite calcular probabilidade de acidente, perda de artes ou trajectória de embarcação. Para operações marítimas e offshore, os produtos devem ser combinados com observações locais, actualizações, avisos e critérios operacionais próprios. Para pescadores, a informação serve apenas de contexto complementar; decisões de saída para o mar devem considerar avisos do INAM, condições locais e orientações das estruturas competentes. Para ciclones, cheias e inundação, devem ser consultados os avisos oficiais do INAM e do INGD e informação meteorológica/hidrológica específica.

**Parecer consolidado.** No instante de referência, os produtos modelados indicam ondas de 1,32 m provenientes de sudeste e corrente superficial total de 0,453 m s⁻¹ para noroeste. A sequência temporal de ondas indica redução até 14 de Dezembro e recuperação posterior. A confiança é moderada na descrição dos campos offshore, mas baixa ou não determinada para impactos locais e segurança de actividades específicas. Recomenda-se a utilização da informação para contextualização, planeamento de observações e comunicação técnica, em articulação com observações locais e avisos oficiais. O sistema não emite alertas nem decisões go/no-go.

### 7.2 Apoio à decisão (requisito 5.7)

| Utilizador / sector | Informação e riscos de interesse | Decisões que pode apoiar | Comunicação |
|---|---|---|---|
| Pescadores artesanais e Conselhos Comunitários de Pesca | Estado do mar, ondas adversas, vento forte, tempestades, ciclones, correntes, deslocamento de redes/equipamentos, inundação costeira e cheias quando existirem avisos oficiais. | Preparar actividades, proteger embarcações e artes de pesca, consultar avisos antes da saída e organizar preparação comunitária. | Conselhos Comunitários de Pesca, URBE, associações, autoridades locais, rádio comunitária, SMS e mensagens de voz, em articulação com avisos oficiais. |
| Mulheres e intervenientes da cadeia de valor da pesca | Tempestades, ciclones, inundação, interrupção do desembarque, danos em locais de processamento e perturbações no transporte/comercialização. | Preparar processamento, conservação, armazenamento, transporte e comercialização; proteger meios de subsistência. | Associações, estruturas comunitárias, mercados e autoridades locais. |
| Autoridades marítimas e gestores portuários | Ondas, correntes, vento, condições costeiras e avisos marítimos. | Contextualizar o estado offshore, priorizar monitorização e solicitar informação local complementar. | Boletins técnicos, mapas, séries temporais e canais institucionais. |
| Operadores offshore e marítimos | Altura/período de ondas, direcção, correntes, vento e condições meteorológicas adversas. | Planear tarefas e campanhas e comparar condições com critérios operacionais próprios. | Boletins técnicos, tabelas, mapas e canais institucionais. |
| Protecção civil e autoridades locais | Ciclones, precipitação intensa, sobre-elevação meteorológica, inundação costeira e cheias. | Articular contexto oceânico com avisos oficiais, dados hidrológicos e procedimentos de preparação e resposta. | INAM, INGD, autoridades locais, estruturas comunitárias, rádio e mecanismos oficiais de alerta. |
| Equipas de resposta à poluição marinha | Correntes superficiais, ondas, vento e transporte potencial de materiais flutuantes. | Enquadrar observações e recolha de dados; não substituir modelos de trajectória de derrame. | Boletins técnicos, mapas vectoriais e equipas de campo. |
| Gestores ambientais e equipas científicas | Variabilidade de ondas/correntes, transporte superficial, máscaras e incertezas. | Planear campanhas, bóias, ADCP, drifters e recolha de dados. | Website, ficheiros de dados, relatórios e documentação metodológica. |

A comunicação deve identificar zona, validade temporal, fonte e limitações. Os avisos e orientações de segurança permanecem sob responsabilidade das entidades oficiais.
## 8. Limitações e responsabilidade técnica

### 8.1 Limitações dos dados

**ERA5 — ondas.** A série de 1991–2020 é uma reanálise modelada e não uma medição directa no ponto. Os parâmetros de ondas utilizados foram tratados na grelha de 0,5°, adequada ao enquadramento histórico regional, mas insuficiente para resolver processos costeiros detalhados, rebentação, canais, abrigo e condições dentro do porto.

**Copernicus Marine — ondas.** O produto global MFWAM tem resolução horizontal nominal de 0,083° (cerca de 8–9 km) e disponibiliza parâmetros de onda em tempos de três em três horas. A resolução global não representa pormenores de batimetria, transformação junto à costa, rebentação ou abrigo local. O ficheiro utilizado contém 73 tempos válidos de 8 a 17 de Dezembro de 2026.

**Copernicus Marine — correntes.** O conjunto de correntes superficiais horárias tem resolução nominal de 0,083° e profundidade representativa de aproximadamente 0,494 m. Não descreve toda a estrutura vertical nem substitui medições de correntes junto ao fundo, em canais ou em zonas costeiras rasas. A grelha contém máscaras: no instante de referência, 417 de 600 células de correntes e 425 de 625 células de ondas eram válidas. As restantes células foram preservadas como mascaradas, e não tratadas como valores zero.

**Cobertura temporal e espacial.** A integração ondas–correntes utiliza 56 tempos comuns de três em três horas, entre 9 e 15 de Dezembro de 2026, num domínio regional e num ponto de referência offshore. Esta amostra curta não representa, por si só, a variabilidade sazonal ou interanual das correntes nem as condições de todas as zonas da costa da Beira.

### 8.2 Limitações metodológicas

- As estatísticas ERA5 são descritivas; não foi realizado um teste estatístico formal de tendência de longo prazo.
- A janela Copernicus de 8–17 de Dezembro descreve variação intra-período, não uma climatologia.
- A correlação entre altura significativa e magnitude da corrente (r ≈ 0,07) é exploratória, calculada em 56 tempos comuns, e não demonstra causalidade nem ausência de outros mecanismos.
- A diferença angular de aproximadamente 2,6° entre a propagação das ondas e a direcção da corrente é uma comparação cinemática num único instante; não demonstra acoplamento dinâmico.
- A velocidade total é uma soma vectorial de componentes; não se somam directamente as magnitudes.
- Não foram simuladas trajectórias lagrangianas de objectos, redes ou derrames; não foi construído um modelo acoplado de ondas e correntes.
- Não foram estimadas probabilidades de acidente ou de inundação, nem definidos limiares de segurança por tipo de embarcação ou operação.
- Os ficheiros utilizados apresentam tempos válidos, mas não permitiram identificar de forma independente uma referência de inicialização e o lead time correspondente. Por isso, não se calculou skill por prazo de previsão.

### 8.3 Incertezas associadas às conclusões

A confiança é moderada para a descrição dos campos modelados à escala offshore, dentro da resolução e do período utilizados. É baixa ou não determinada para trajectórias reais de objectos, condições de rebentação e portuárias, segurança de embarcações específicas e impactos sobre comunidades.

A ausência de validação independente por bóia ondógrafo, ADCP, drifters ou marégrafo impede quantificar o erro local dos produtos utilizados. A ausência de vento, pressão, precipitação, nível do mar, caudais fluviais, topografia e batimetria costeira também limita a avaliação dos perigos meteorológicos, hidrológicos e de inundação.

A localização de valores máximos junto à fronteira sul/leste do domínio espacial requer cautela, pois os extremos próximos dos limites de uma grelha podem ser influenciados pela cobertura espacial e pela máscara do produto.

### 8.4 Condições que podem alterar significativamente os resultados

| Condição / informação nova | Resultados ou interpretações susceptíveis de alteração |
|---|---|
| Nova corrida ou actualização dos produtos Copernicus | Altura, período e direcção das ondas; velocidade e direcção das correntes no instante e domínio analisados. |
| Vento forte, rajadas, alterações de pressão ou aproximação de ciclone tropical | Geração e evolução das ondas, circulação superficial, exposição marítima e perigos combinados. |
| Precipitação extrema, subida de caudais ou falhas de drenagem | Cheias, inundação urbana/costeira, acessos e exposição de comunidades e locais de desembarque. |
| Maré, sobre-elevação meteorológica ou variação anormal do nível do mar | Nível total da água, galgamento, erosão e potencial de inundação costeira. |
| Novas observações in situ ou comunitárias que contradigam os produtos | Confiança nos campos modelados, interpretação local e recomendações. |
| Alteração da batimetria, linha de costa, abrigo, uso da área ou tipo de embarcação/operação | Transformação das ondas, correntes locais, exposição e severidade potencial dos impactos. |
| Alteração de versão, grelha, variáveis, metadados ou método de processamento | Comparabilidade entre ciclos, estatísticas derivadas e consistência dos mapas e indicadores. |

Perante qualquer destas condições, os dados e metadados devem ser verificados e o diagnóstico e parecer revistos quando a alteração for material. Avisos de tempo severo devem ser consultados nos canais oficiais do INAM e a informação sobre cheias e resposta a desastres articulada com o INGD.

### 8.5 Responsabilidade técnica

O BEIRA OCEAN WATCH é um protótipo académico de apoio à interpretação oceanográfica. Os produtos apresentados são reanálises e saídas de modelos, não observações locais nem avisos oficiais. Não devem ser usados isoladamente para declarar uma situação segura ou perigosa, autorizar uma saída de pesca, estabelecer limites operacionais, ordenar evacuações ou substituir previsões e avisos do INAM e orientações das autoridades competentes.

Quando os dados forem insuficientes, contraditórios ou estiverem desactualizados, a incerteza deve ser comunicada e o parecer revisto. A aplicação a uma operação específica requer observações locais, informação sobre a embarcação ou actividade, critérios técnicos adequados e validação pelos responsáveis competentes.

## 9. Evolução operacional e estado da automatização

Foi criado no repositório um fluxo de trabalho `.github/workflows/update-ocean-data.yml` e o script `scripts/update_copernicus_products.py`. O fluxo está preparado para execução manual e agendamento diário às 14:30 UTC (16:30 em Moçambique), depois do ciclo de disponibilização dos produtos. O script consulta o catálogo Copernicus Marine para identificar as versões activas dos produtos de ondas e SMOC, descarrega subconjuntos regionais, verifica variáveis/coordenadas/tempos válidos, gera séries CSV, mapas SVG, gráficos SVG e um manifesto de proveniência. Os NetCDF originais permanecem no espaço temporário do runner; apenas produtos derivados são guardados no repositório.

**Estado de implementação à data deste relatório:** o código e o workflow estão no repositório, mas a aquisição automática ainda não foi demonstrada numa execução bem-sucedida. Para a activar, são necessários os Secrets `COPERNICUSMARINE_SERVICE_USERNAME` e `COPERNICUSMARINE_SERVICE_PASSWORD`, a selecção de **GitHub Actions** como fonte de publicação em Settings → Pages e uma primeira execução manual validada. Até essa execução terminar com sucesso, os produtos que fundamentam a avaliação continuam a ser os subconjuntos anteriormente adquiridos e processados; não se afirma actualização operacional contínua.

A frequência diária proposta não é a resolução temporal dos campos: os dados de ondas têm tempos de três em três horas e o SMOC é horário. A aquisição programada recolhe uma janela móvel de 24 horas anteriores até 72 horas posteriores ao momento da execução, sujeita à disponibilidade efectiva dos tempos válidos. O produto de ondas tem ciclos de actualização publicados pelo Copernicus Marine; a execução foi colocada após o ciclo diário do produto físico/SMOC. A frequência poderá ser revista depois de observar a latência real do catálogo.


## 10. Fontes


- Copernicus Climate Change Service (C3S), ERA5 hourly time-series data on single levels, DOI: [10.24381/1cf1ad76](https://doi.org/10.24381/1cf1ad76).
- Copernicus Marine, Global Ocean Waves Analysis and Forecast, DOI: [10.48670/moi-00017](https://doi.org/10.48670/moi-00017).
- Copernicus Marine, Global Ocean Physics Analysis and Forecast, DOI: [10.48670/moi-00016](https://doi.org/10.48670/moi-00016); Product User Manual and Quality Information Document for the SMOC dataset.
- Copernicus Marine Help Center, [How to describe wave height, period and direction parameters](https://help.marine.copernicus.eu/en/articles/6175153-how-to-describe-wave-height-period-and-direction-parameters).
- Chevane, C. M., Penven, P., Nehama, F. P. J., & Reason, C. J. C. (2016). [Modelling the tides and their impacts on the vertical stratification over the Sofala Bank, Mozambique](https://doi.org/10.2989/1814232X.2016.1236039). African Journal of Marine Science, 38(4), 465–479.
- Machaieie, H. A., Nehama, F. P. J., Silva, C. G., & Oliveira, E. N. (2022). [Satellite assessment of coastal plume variability and its relation to environmental variables in the Sofala Bank](https://doi.org/10.3389/fmars.2022.897429). Frontiers in Marine Science, 9, 897429.
- Malauene, B. S., Moloney, C. L., Lett, C., Marsac, F., & Penven, P. (2018). [Impact of offshore eddies on shelf circulation and river plumes of the Sofala Bank, Mozambique Channel](https://doi.org/10.1016/j.jmarsys.2018.05.001). Journal of Marine Systems, 185, 1–12.
- Sitoe, A. F., Hoguane, A. M., & Haddout, S. (2023). [Preliminary assessment of near-shore wave energy potential in the Mozambique Channel](https://doi.org/10.2166/wcc.2022.475). Journal of Water and Climate Change, 14(1), 330–349.
- Rühs, S., van den Bremer, T., Clementi, E., Denes, M. C., Moulin, A., & van Sebille, E. (2025). [Non-negligible impact of Stokes drift and wave-driven Eulerian currents on simulated surface particle dispersal in the Mediterranean Sea](https://doi.org/10.5194/os-21-217-2025). Ocean Science, 21, 217–240.
- INAM, [Aviso para o Público](https://inam.gov.mz/produtos/aviso-para-o-publico/) e [Serviços de Previsão do Tempo](https://inam.gov.mz/servi%C3%A7os/previs%C3%A3o-do-tempo/).
- INGD, [Plano Anual de Contingência 2025–2026](https://ingd.gov.mz/wp-content/uploads/2025/10/PC-2025-26-CM.pdf).
- World Bank / GFDRR, [Disaster Risk Profile: Mozambique](https://documents.worldbank.org/curated/en/845611574234249644/pdf/Disaster-Risk-Profile-Mozambique.pdf), July 2019.
- ICLEI Africa, [Beira’s Biophysical Flood Risk Profile](https://africa.iclei.org/resource/beiras-biophysical-flood-risk-profile/).
- UNDRR, [Words into Action: A Guide to Multi-Hazard Early Warning Systems](https://www.humanitarianlibrary.org/sites/default/files/2024/02/Words%20into%20Action%20guidelines%20Multi-hazard%20early%20warning%20systems-Public-Review-Version.pdf).
