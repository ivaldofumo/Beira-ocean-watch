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

## 7. Implicação operacional e limites

O cenário offshore seleccionado apresenta ondas com Hs próxima de 1,32 m, provenientes de sudeste, e corrente superficial total modelada próxima de 0,45 m s⁻¹ para noroeste. A configuração justifica atenção à potencial deriva de objectos/equipamentos flutuantes e verificação cruzada das condições antes de operações offshore.

Não é defensável derivar deste diagnóstico trajectórias, probabilidades de acidente, um aviso oficial, limite seguro de navegação ou decisão go/no-go. A deriva real depende também de vento, leeway, geometria do objecto, mistura vertical e outros processos. A resolução global não representa adequadamente canais, rebentação, abrigo ou condições dentro do porto.

## 8. Limitações e validação necessária

Os produtos são saídas de modelos/reanálise e não medições locais. Não existem observações in situ no ponto. Os ficheiros de análise/previsão contêm tempos válidos, mas não uma referência separada da inicialização da corrida nem lead time; por isso não se avaliou skill por prazo.

A validação futura deverá integrar bóia ondógrafo, ADCP, drifters superficiais, marégrafo, vento observado e batimetria de maior resolução. Recomenda-se comparar viés, MAE e RMSE para variáveis escalares, erro vectorial para correntes e erro angular circular para direcções.

## 9. Evolução operacional

Nesta avaliação, a aquisição foi manual, seguida de processamento em Python e publicação estática. A evolução proposta é aquisição programática via Copernicus Marine Toolbox/API, execução agendada (por exemplo, GitHub Actions), controlo automático de qualidade e publicação de resultados. A automação ainda não está implementada. As credenciais devem ser protegidas e a frequência de execução deve acompanhar o ciclo real de disponibilização de cada produto.

## 10. Fontes

- Copernicus Climate Change Service (C3S), ERA5 hourly time-series data on single levels, DOI: [10.24381/1cf1ad76](https://doi.org/10.24381/1cf1ad76).
- Copernicus Marine, Global Ocean Waves Analysis and Forecast, DOI: [10.48670/moi-00017](https://doi.org/10.48670/moi-00017).
- Copernicus Marine, Global Ocean Physics Analysis and Forecast, DOI: [10.48670/moi-00016](https://doi.org/10.48670/moi-00016).
