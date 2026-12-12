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

## 8. Limitações e validação necessária

Os produtos são saídas de modelos/reanálise e não medições locais. Não existem observações in situ no ponto. Os ficheiros de análise/previsão contêm tempos válidos, mas não uma referência separada da inicialização da corrida nem lead time; por isso não se avaliou skill por prazo.

A resolução global não resolve canais portuários, rebentação, abrigo costeiro, drenagem urbana ou resposta local à inundação. A avaliação de ciclones e inundação requer integração de vento, pressão, precipitação, nível do mar, maré meteorológica, caudais fluviais, batimetria, topografia e dados de exposição/vulnerabilidade.

A validação futura deverá integrar bóia ondógrafo, ADCP, drifters superficiais, marégrafo, vento observado e batimetria de maior resolução. Recomenda-se comparar viés, MAE e RMSE para variáveis escalares, erro vectorial para correntes e erro angular circular para direcções.

## 9. Evolução operacional

A arquitectura do sistema prevê aquisição programática via Copernicus Marine Toolbox/API, execução agendada (por exemplo, GitHub Actions), controlo automático de qualidade e publicação de resultados. A automatização ainda não está implementada. As credenciais devem ser protegidas e a frequência de execução deve acompanhar o ciclo real de disponibilização de cada produto.

## 10. Fontes


- Copernicus Climate Change Service (C3S), ERA5 hourly time-series data on single levels, DOI: [10.24381/1cf1ad76](https://doi.org/10.24381/1cf1ad76).
- Copernicus Marine, Global Ocean Waves Analysis and Forecast, DOI: [10.48670/moi-00017](https://doi.org/10.48670/moi-00017).
- Copernicus Marine, Global Ocean Physics Analysis and Forecast, DOI: [10.48670/moi-00016](https://doi.org/10.48670/moi-00016).
- INAM, [Aviso para o Público](https://inam.gov.mz/produtos/aviso-para-o-publico/) e [Serviços de Previsão do Tempo](https://inam.gov.mz/servi%C3%A7os/previs%C3%A3o-do-tempo/).
- INGD, [Plano Anual de Contingência 2025–2026](https://ingd.gov.mz/wp-content/uploads/2025/10/PC-2025-26-CM.pdf).
- World Bank / GFDRR, [Disaster Risk Profile: Mozambique](https://documents.worldbank.org/curated/en/845611574234249644/pdf/Disaster-Risk-Profile-Mozambique.pdf), July 2019.
- ICLEI Africa, [Beira’s Biophysical Flood Risk Profile](https://africa.iclei.org/resource/beiras-biophysical-flood-risk-profile/).
- UNDRR, [Words into Action: A Guide to Multi-Hazard Early Warning Systems](https://www.humanitarianlibrary.org/sites/default/files/2024/02/Words%20into%20Action%20guidelines%20Multi-hazard%20early%20warning%20systems-Public-Review-Version.pdf).
