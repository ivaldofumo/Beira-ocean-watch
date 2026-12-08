# Análise 2 — Condições recentes do estado do mar e evolução temporal das ondas ao largo da Beira

## 1. Objectivo

Caracterizar a evolução temporal e a distribuição espacial da altura significativa das ondas, do período médio espectral e da direcção média de proveniência das ondas na área oceânica adjacente à Beira, usando o produto global de análise e previsão de ondas do Copernicus Marine.

## 2. Fonte de dados e proveniência

- **Serviço:** Copernicus Marine Service Information.
- **Produto:** Global Ocean Waves Analysis and Forecast.
- **Product ID:** `GLOBAL_ANALYSISFORECAST_WAV_001_027`.
- **Dataset ID:** `cmems_mod_glo_wav_anfc_0.083deg_PT3H-i_202411`.
- **Instituição produtora indicada nos metadados:** METEO-FRANCE.
- **Data/hora de extracção indicada no ficheiro:** 08-12-2026 08:08:55 UTC.
- **DOI do produto:** [10.48670/moi-00017](https://doi.org/10.48670/moi-00017).
- **Formato:** NetCDF.
- **Resolução espacial nominal do produto:** aproximadamente 0,083° (cerca de 1/12°).
- **Resolução temporal:** 3 horas.

A análise utiliza o ficheiro NetCDF efectivamente descarregado. Não foi necessário repetir o download nem utilizar API. O procedimento de extracção foi realizado através da interface gráfica Subset do Copernicus Marine.

## 3. Área e período analisados

O subconjunto cobre:
- Longitude: 34.50° E a 36.50° E;
- Latitude: 19.00° S a 21.00° S;
- Grelha: 25 × 25 pontos;
- Ponto de referência: 20.0° S, 35.5° E;
- Período dos tempos válidos: 08-12-2026 00:00 UTC a 17-12-2026 00:00 UTC;
- Número de tempos: 73, com intervalo regular de 3 horas.

A janela cobre nove dias decorridos (73 instantes, incluindo os extremos). Não deve ser descrita como dez dias completos. O dia 17 de Dezembro contém apenas o tempo válido das 00:00 UTC e, por isso, o respectivo resumo diário é parcial, não uma média de 24 horas.

## 4. Variáveis

| Código | Descrição | Unidade |
|---|---|---|
| `VHM0` | Altura significativa espectral das ondas (Hm0) | m |
| `VTM02` | Período de onda associado aos momentos espectrais m0/m2 (Tm02) | s |
| `VMDR` | Direcção média de proveniência das ondas (Mdir) | graus |

A variável `VMDR` é uma direcção **de onde** as ondas vêm, conforme o atributo `long_name` do próprio ficheiro (`Mean wave direction from`). Os ângulos são tratados como dados circulares; a média direccional é calculada por média circular, não por média aritmética simples.

## 5. Controlo de qualidade e consistência

A leitura dos metadados e dos arrays confirmou:
- As três variáveis `VHM0`, `VTM02` e `VMDR` estão presentes.
- As dimensões são 73 × 25 × 25 (tempo × latitude × longitude).
- O intervalo temporal é regular, exactamente de 10 800 segundos (3 horas).
- O ponto de referência 20,0° S; 35,5° E coincide com um nó da grelha do subconjunto.
- No ponto de referência, as três variáveis apresentam 73 valores válidos e nenhum valor em falta.
- Para `VHM0`, existem 425 células válidas em cada instante, de um total de 625 células. As restantes 200 células (32%) apresentam valores ausentes na máscara espacial. Esses valores não foram substituídos por zero nem usados nos cálculos espaciais.

## 6. Resultados no ponto de referência

| Indicador | Resultado |
|---|---:|
| VHM0 média temporal | 1.24 m |
| VHM0 mediana | 1.26 m |
| VHM0 mínimo | 0.81 m, em 14-12-2026 09:00 UTC |
| VHM0 máximo | 1.64 m, em 11-12-2026 00:00 UTC |
| VTM02 média temporal | 4.76 s |
| VTM02 mínimo–máximo | 3.56–6.49 s |
| VMDR média circular | 127.2° |
| VMDR mínimo–máximo | 92.5–143.5° |

A altura significativa no ponto de referência variou entre 0.81 m e 1.64 m durante a janela analisada. O valor mínimo ocorreu em 14-12-2026 às 09:00 UTC e o máximo em 11-12-2026 às 00:00 UTC. A média temporal foi 1.24 m.

O período médio espectral (`VTM02`) variou entre 3.56 s e 6.49 s, com média de 4.76 s. A direcção média circular de proveniência foi 127.2°, aproximadamente no sector Este-Sudeste (ESE). A direcção variou entre 92.5° e 143.5°.

## 7. Interpretação da evolução

Na série temporal do ponto de referência, a altura significativa diminui no início da janela, volta a aumentar em 10–11 de Dezembro, reduz-se até ao mínimo de 14 de Dezembro e volta a aumentar em 16–17 de Dezembro. Este padrão descreve a evolução indicada pelo produto para o ponto e período seleccionados.

A direcção média de proveniência muda de valores próximos de 141° no início para valores próximos de 112–117° na parte final da janela. Assim, o campo indica uma rotação gradual da direcção de proveniência de um quadrante mais próximo de Sudeste para um quadrante mais próximo de Este-Sudeste. Esta interpretação refere-se apenas à direcção modelada no ponto de referência.

Os mapas de `VHM0` em três tempos válidos (início, meio e fim da janela) permitem visualizar a variabilidade espacial na área seleccionada. A média espacial de `VHM0` foi calculada apenas sobre as células válidas; as células mascaradas foram excluídas.

## 8. Limitações e interpretação responsável

1. O ficheiro contém uma dimensão temporal `time`, mas não contém uma dimensão separada `forecast_reference_time` nem uma variável de prazo (`lead time`). Por isso, esta análise descreve a sequência de tempos válidos do produto de análise e previsão; não separa de forma independente o instante de emissão e o prazo de previsão, nem avalia a skill do modelo.
2. Os resultados são saídas de um produto numérico, não observações in situ no local. Não foi fornecida uma série de bóia ou outra medição local para validação.
3. As 200 células sem valores em cada instante devem ser interpretadas como células sem dados na máscara espacial do subconjunto. Não são valores zero nem falhas temporais.
4. A grelha global de aproximadamente 0,083° pode não representar adequadamente processos costeiros muito localizados, a transformação das ondas em águas rasas, a rebentação ou condições dentro do porto.
5. O período é curto (9 dias decorridos). Não permite inferir climatologia, tendência sazonal, tendência interanual ou comportamento de longo prazo.
6. Os valores não devem ser usados isoladamente para emitir avisos de segurança marítima ou definir limites operacionais de embarcações.

## 9. Conclusão

O subconjunto Copernicus Marine fornece uma sequência espacial e temporal coerente de 73 tempos de três em três horas para a janela de 8 a 17 de Dezembro de 2026. No ponto de referência 20,0° S; 35,5° E, a altura significativa média foi 1.24 m, com mínimo de 0.81 m e máximo de 1.64 m. O período médio espectral foi 4.76 s e a direcção média circular de proveniência foi 127.2°.

Estes resultados constituem uma caracterização de curto prazo baseada num produto de análise e previsão. A sua utilidade no TPC é demonstrar como dados operacionais podem ser extraídos, verificados, visualizados e interpretados para descrever condições de ondas numa região de interesse. A validação local e a avaliação de skill estão fora do âmbito desta análise.

## 10. Ficheiros associados

- `data/cmems_mod_glo_wav_anfc_0.083deg_PT3H-i_1796717335091.nc` — ficheiro NetCDF original.
- `data/metadados_validacao_copernicus.json` — metadados e resumo de controlo de qualidade.
- `outputs/analise-02-copernicus/fig01_serie_temporal_ponto_referencia.png` — evolução temporal no ponto de referência.
- `outputs/analise-02-copernicus/fig02_mapa_VHM0_2026120800.png` — mapa de VHM0 no início da janela.
- `outputs/analise-02-copernicus/fig03_mapa_VHM0_2026121200.png` — mapa de VHM0 no instante intermédio seleccionado.
- `outputs/analise-02-copernicus/fig04_mapa_VHM0_2026121700.png` — mapa de VHM0 no último tempo válido.
- `outputs/analise-02-copernicus/fig05_evolucao_regional_VHM0.png` — média, mínimo e máximo espaciais de VHM0.
- `outputs/analise-02-copernicus/copernicus_point_timeseries_3hourly_2026-12-08_17.csv` — série horária de 3 em 3 horas no ponto.
- `outputs/analise-02-copernicus/copernicus_point_daily_summary_2026-12-08_17.csv` — resumo diário no ponto.
- `outputs/analise-02-copernicus/copernicus_regional_summary_3hourly_2026-12-08_17.csv` — estatísticas espaciais ao longo do tempo.
- `outputs/analise-02-copernicus/copernicus_point_summary_statistics.csv` — resumo estatístico no ponto de referência.

## Referência

Copernicus Marine Service Information. *Global Ocean Waves Analysis and Forecast*, product `GLOBAL_ANALYSISFORECAST_WAV_001_027`, dataset `cmems_mod_glo_wav_anfc_0.083deg_PT3H-i_202411`. DOI: [https://doi.org/10.48670/moi-00017](https://doi.org/10.48670/moi-00017). Dados extraídos em 8 de Dezembro de 2026.
