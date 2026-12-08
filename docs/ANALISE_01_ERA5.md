# Análise — Variabilidade histórica das ondas ao largo da Beira (1991–2020)

## Objectivo
Caracterizar a variabilidade temporal da altura significativa e do período médio das ondas, e descrever a distribuição direccional das ondas num ponto oceânico de referência ao largo da Beira, Moçambique.

## Dados e fonte
- **Fonte:** Copernicus Climate Data Store (CDS), implementado pelo ECMWF.
- **Produto:** *ERA5 hourly time-series data on single levels from 1940 to present*.
- **DOI:** [10.24381/1cf1ad76](https://doi.org/10.24381/1cf1ad76).
- **Período:** 01/01/1991 00:00 UTC a 31/12/2020 23:00 UTC.
- **Coordenadas devolvidas no ficheiro:** 20,0° S; 35,5° E.
- **Resolução horizontal dos parâmetros de ondas:** 0,5° × 0,5°.
- **Frequência temporal:** horária.
- **Número de registos:** 262.992.
- **Variáveis:** `swh` — altura significativa combinada de ondas de vento e ondulação (m); `mwp` — período médio das ondas (s); `mwd` — direcção média das ondas (graus verdadeiros).
- **Natureza dos dados:** reanálise ERA5, não medições directas de uma bóia ou estação local.

O catálogo CDS descreve este produto como um subconjunto reamostrado do ERA5 global, concebido para extrair séries temporais longas num ponto. Quando as coordenadas solicitadas não coincidem com um ponto da grelha, é devolvido o ponto de grelha mais próximo. Neste ficheiro, as coordenadas efectivamente devolvidas são 20,0° S e 35,5° E.

## Controlo de qualidade do ficheiro
O ficheiro contém exactamente 262.992 marcas temporais horárias, cobrindo integralmente o intervalo solicitado. Não foram detectados duplicados, intervalos não horários ou valores em falta nas três variáveis. Esta verificação confirma a integridade temporal e estrutural do ficheiro; não constitui validação independente do ERA5 contra bóias ou medições locais.

## Resultados principais
- A altura significativa média (Hs) foi **1,2079 m** (≈ **1,21 m**), com mediana de **1,1033 m** (≈ **1,10 m**).
- Os percentis 90 e 95 de Hs foram **1,8111 m** e **2,1102 m**, respectivamente.
- O máximo horário de Hs foi **8,2306 m** em **14/03/2019 às 13:00 UTC**.
- O período médio (Tm) apresentou média de **6,3852 s** (≈ **6,39 s**) e mediana de **6,2783 s**.
- A direcção circular média foi aproximadamente **130,7°**.

### Variabilidade mensal
A média mensal de Hs mais elevada ocorreu em **Outubro (1,3102 m)** e a mais baixa em **Dezembro (1,1021 m)**. O P90 mensal mais elevado ocorreu em **Julho (1,9817 m)**. Assim, o mês de maior média não coincide com o mês de maior P90: o comportamento da distribuição superior dos estados de mar não é descrito apenas pela média mensal.

### Variabilidade sazonal
Considerando as estações austrais:

| Estação | Hs média (m) | Hs P95 (m) | Tm média (s) |
|---|---:|---:|---:|
| Verão (DJF) | 1,1818 | 2,0319 | 6,2157 |
| Outono (MAM) | 1,1994 | 2,0935 | 6,6098 |
| Inverno (JJA) | 1,1969 | 2,2000 | 6,5302 |
| Primavera (SON) | 1,2536 | 2,0991 | 6,1796 |

A média de Hs foi mais elevada na Primavera (SON) e mais baixa no Verão (DJF). O P95 sazonal mais elevado ocorreu no Inverno (JJA). São medidas diferentes da distribuição e não devem ser interpretadas como uma única classificação de risco.

### Variabilidade interanual
As médias anuais de Hs variaram entre **1,1339 m (1993)** e **1,2749 m (2019)**. Esta amplitude descreve a variabilidade entre anos; não foi aplicado um teste estatístico de tendência, pelo que não se conclui aqui a existência de tendência de longo prazo.

### Distribuição direccional
A frequência foi agrupada em 16 sectores. Os sectores mais frequentes foram **SE (54,5363%)**, **SSE (17,7154%)**, **ESE (12,5825%)** e **E (7,6991%)**. A documentação ECMWF indica que os parâmetros escalares de direcção de ondas são codificados na convenção meteorológica: 0° significa proveniente de Norte e 90° proveniente de Este. A distribuição representa, portanto, a direcção de proveniência das ondas.

## Interpretação e limites da inferência
Os resultados descrevem variabilidade mensal, sazonal e interanual das condições de ondas no ponto de grelha seleccionado. A diferença entre médias e percentis superiores demonstra que a média isolada não resume a frequência relativa de condições mais elevadas. A distribuição direccional apresenta predominância do sector sudeste. Estes resultados são descritivos: não identificam, por si só, os mecanismos atmosféricos ou oceânicos que causam os padrões observados. Para investigar esses mecanismos seriam necessárias variáveis adicionais e análises específicas.

O máximo de 8,2306 m é um valor extremo do produto ERA5 neste ponto e horário. Não é aqui atribuído a ciclone ou evento meteorológico específico; essa associação exigiria confirmação independente.

## Limitações
1. ERA5 é uma reanálise baseada em modelação e assimilação, não observação in situ.
2. A resolução horizontal de 0,5° dos parâmetros de ondas é limitada para representar processos costeiros, batimetria local, abrigo e transformação das ondas em águas rasas.
3. O ponto de grelha não é uma bóia nem uma estação observacional.
4. A série não permite, isoladamente, inferir condições de rebentação na praia, condições dentro do porto ou limites de segurança para embarcações.
5. A verificação de completude do ficheiro não equivale a validação física independente.
6. Não foi realizado nesta análise um teste de tendência de longo prazo nem atribuição de eventos extremos a sistemas meteorológicos específicos.

## Produtos publicados no website
Os ficheiros derivados estão em `outputs/analise-01-era5/`:

- `fig01_climatologia_mensal_Hs.png` — média mensal e P90 de Hs.
- `fig02_variabilidade_interanual_Hs.png` — média anual e P95 anual de Hs.
- `fig03_frequencia_direccao_ondas.png` — frequência por sector direccional.
- `era5_monthly_climatology_1991_2020.csv` — climatologia mensal.
- `era5_seasonal_summary_1991_2020.csv` — resumo sazonal.
- `era5_annual_summary_1991_2020.csv` — resumo anual.
- `era5_wave_direction_frequency_16_sectors.csv` — frequência direccional.
- `era5_validacao_e_resumo.csv` — controlo de qualidade e estatísticas gerais.

## Referências
Copernicus Climate Change Service (C3S). *ERA5 hourly time-series data on single levels from 1940 to present*. DOI: [10.24381/1cf1ad76](https://doi.org/10.24381/1cf1ad76). Licença: CC-BY; manter a atribuição indicada na página do dataset.

ECMWF. [ERA5 data documentation](https://confluence.ecmwf.int/display/CKB/ERA5%3A+data+documentation) — descrição dos parâmetros, unidades e resolução dos campos de ondas.

ECMWF. [Ocean wave model output parameters](https://confluence.ecmwf.int/download/attachments/59774192/wave_parameters.pdf) — definição da direcção média e convenção meteorológica dos parâmetros escalares de direcção.
