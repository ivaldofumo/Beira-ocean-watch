# Mozambique Ocean Watch | Avaliação da previsão de ondas na costa moçambicana

Documento de trabalho para o artigo · 31 de Dezembro de 2026

**Pergunta de investigação.** Como varia o erro da altura significativa das ondas (Hs) com a antecedência da previsão, a região costeira e a estação do ano?

## Desenho do estudo

O estudo separa uma comparação retrospectiva no Banco de Sofala de uma avaliação prospectiva da previsão costeira nacional. A primeira testa o emparelhamento de dados de satélite e do Copernicus Marine. A segunda requer observações posteriores à recolha das previsões do Open-Meteo Marine. Não se transferem estimativas de erro entre os dois produtos.

## Aquisição e controlo da previsão nacional

O [processamento nacional](../scripts/national.py) consulta o [Open-Meteo Marine](https://open-meteo.com/en/docs/marine-weather-api) em 238 pontos marinhos numa grelha nominal de 0,5°. Retêm-se até sete pontos de mar por latitude a partir de oeste. O emparelhamento usa as coordenadas devolvidas pelo serviço. A distância entre consultas não representa a resolução nativa do modelo.

Das 168 horas solicitadas, o sistema guarda 56 instantes de três em três horas. Os inteiros de Hs são divididos por 100 para obter metros. A antecedência operacional é a diferença entre a hora válida e o início da recolha em UTC. A hora de recolha não identifica o ciclo do modelo. O tempo até à publicação não foi medido.

O [monitor](../scripts/monitor_ocean.py) verifica o espaçamento temporal, as coordenadas distintas e a cobertura de Hs. Exige valores presentes entre 0 m inclusive e 25 m exclusive e cobertura de pelo menos 75% por intervalo diário. São critérios técnicos do projecto, sujeitos a revisão para eventos extremos. O [relatório de controlo](../avaliacao-sumativa/data/latest/monitor/README.md) sinaliza recolhas com mais de 30 horas à data da execução. O arquivo preserva cada hora de recolha distinta.

### Verificação de consistência em 30 de Dezembro

Compararam-se as recolhas das [14h11 UTC](../avaliacao-sumativa/data/latest/monitor/forecasts/20261230T141117Z.json) e das [20h51 UTC](../avaliacao-sumativa/data/latest/monitor/forecasts/20261230T205143Z.json). Para reproduzir o teste, cruzar longitude, latitude e instante UTC exactos, excluir instantes anteriores ou iguais à segunda recolha e pares com dados ausentes, e subtrair os valores de Hs.

Os 238 pontos partilharam 53 instantes futuros, entre 30 de Dezembro às 23h00 e 6 de Janeiro às 11h00 UTC. Os 12 614 pares foram idênticos à precisão armazenada de 0,01 m. Os ficheiros estendem-se até horas distintas. A coincidência não comprova a origem num mesmo ciclo nem a exactidão das previsões. Para evitar sobreponderação, a análise principal usará uma recolha por dia UTC, a última válida, e examinará separadamente a repetição entre dias.

Na segunda recolha, 55 instantes eram futuros, com oito por dia nos seis primeiros intervalos e sete no último. Obtiveram-se 13 090 valores disponíveis. O último instante ficou cerca de 164 horas após a recolha. Não se demonstrou cobertura até à hora 168.

## Comparação retrospectiva no Banco de Sofala

Entre 9 e 15 de Dezembro de 2026 foram pesquisados 28 ficheiros diários de altimetria NOAA CoastWatch de Sentinel-3A, Sentinel-3B, Sentinel-6A e Jason-3. No domínio de 34,5–36,5° E e 19–21° S, emparelhou-se a SWH em banda Ku com VHM0 do produto Copernicus Marine `cmems_mod_glo_wav_anfc_0.083deg_PT3H-i`. Usou-se a célula mais próxima na grelha de 1/12° e o instante mais próximo até 90 minutos, sem interpolação. Excluíram-se SWH fora de [0, 25) m e células sem dados.

Calculou-se a média das observações de cada passagem na mesma célula e hora do modelo. Cada grupo recebeu peso igual. Grupos consecutivos podem estar correlacionados.

| Passagem UTC | Medições | Grupos | Viés (m) | RMSE (m) |
|---|---:|---:|---:|---:|
| [Sentinel-3B, 11 Dez](https://coastwatch.noaa.gov/data/pub0010/lsa/johnk/coastwatch/3b/3b_20261211.nc) | 17 | 13 | −0,466 | 0,484 |
| [Jason-3, 15 Dez](https://coastwatch.noaa.gov/data/pub0010/lsa/johnk/coastwatch/j3/j3_20261215.nc) | 33 | 22 | −1,386 | 1,443 |
| Conjunto | 50 | 35 | −1,044 | 1,181 |

O modelo apresentou valores inferiores aos observados nestas passagens. Não se aplicou filtro adicional de contaminação costeira. A independência face à assimilação e a antecedência de emissão do produto estão por confirmar. Os resultados não justificam corrigir a previsão nacional. Os pares estão na [plataforma com exportação CSV](https://beira-ocean-watch-ivaldo.tenderpitch32.chatgpt.site/?v=14#altimetria).

## Protocolo prospectivo proposto

1. Separar instantes futuros em sete intervalos de 24 horas, abertos à esquerda e fechados à direita. Registar a antecedência máxima efectiva.
2. Seleccionar passagens posteriores à recolha e verificar os indicadores de qualidade de cada missão. Testar inicialmente distância máxima de 25 km e diferença temporal de 90 minutos. Repetir com 10 km e 60 minutos para avaliar sensibilidade. Excluir correspondências separadas por terra e identificar áreas de possível contaminação costeira.
3. Atribuir cada medição ao ponto e instante elegíveis mais próximos. Agrupar por passagem, ponto, instante válido e recolha. Comparar os horizontes também sobre o subconjunto de observações comuns sempre que possível.
4. Definir e = Hs prevista − Hs observada. Calcular viés = média(e), MAE = média(|e|), RMSE = √média(e²) e índice de dispersão centrado = desvio-padrão populacional(e) / média(Hs observada). Omitir o índice se a média for zero e a correlação de Pearson se alguma série for constante ou houver menos de três pares.
5. Apresentar número de pares, passagens, datas e pontos por intervalo, região e trimestre climatológico (DJF, MAM, JJA, SON). Avaliar incerteza por reamostragem de passagens completas quando houver passagens suficientes. Identificar lacunas e evitar conclusões sazonais antes de cobrir as quatro estações.
6. Documentar alterações da fonte e do modelo, quando identificáveis. Verificar eventual assimilação das observações antes de classificar a avaliação como independente.

## Observações complementares

Selecciona-se o perfil Argo mais recente por flutuador nos últimos 30 dias dentro de 35–43° E e 11–26° S. Exigem-se indicadores de qualidade 1 para posição, tempo e níveis de pressão, temperatura e salinidade, com pelo menos seis níveis aceites. Nos modos A e D usam-se variáveis ajustadas. O recorte rectangular inclui áreas adjacentes ao Canal.

A rotina consulta oito [ficheiros horários NDBC](https://www.ndbc.noaa.gov/data/hourly2/) espaçados de três horas e filtra posições das últimas 48 horas. A ausência de registos regionais não demonstra ausência de bóias. O processamento utiliza apenas posições e horas. Perfis e trajectórias ficam excluídos do cálculo do erro de Hs.

## Primeiro teste intradiário · 30 de Dezembro de 2026

O [processamento automático](../scripts/verify_forecasts.py) produz um [relatório por antecedência](../avaliacao-sumativa/data/latest/monitor/verification/README.md) e um CSV. Apenas dias UTC terminados entram na pesquisa de altimetria. O sistema volta a procurar ficheiros indisponíveis durante dez dias. As comparações são exploratórias enquanto faltarem os controlos costeiros e de independência. As séries anteriores à última recolha diária ficam na amostra de teste.

A recolha das 14h11 UTC foi comparada com passagens de [Sentinel-3B](https://coastwatch.noaa.gov/data/pub0010/lsa/johnk/coastwatch/3b/3b_20261230.nc) e [Sentinel-6A](https://coastwatch.noaa.gov/data/pub0010/lsa/johnk/coastwatch/6a/6a_20261230.nc) próximas das 20h UTC. Os horários das passagens antecedem a recolha das 20h51, que fica excluída desta comparação. A avaliação cobre cerca de seis horas de antecedência.

| Filtro | Medições | Grupos | Viés (m) | MAE (m) | RMSE (m) | SI | r |
|---|---:|---:|---:|---:|---:|---:|---:|
| 25 km e 90 min | 229 | 35 | +0,060 | 0,130 | 0,156 | 0,117 | 0,853 |
| 10 km e 60 min | 35 | 13 | +0,066 | 0,139 | 0,150 | 0,113 | 0,878 |

Para reproduzir o segundo cálculo, filtrar as linhas de Hs do CSV da recolha das 14h11 por distância e diferença temporal antes de reagrupar por passagem, coordenadas previstas e hora válida. Uma redução de 0,006 m no RMSE com alteração da amostra não demonstra melhoria do modelo. Os 35 grupos deste teste são distintos dos 35 da análise Copernicus de 9–15 de Dezembro.

O [perfil Argo 7901013, ciclo 160](https://data-argo.ifremer.fr/dac/coriolis/7901013/profiles/R7901013_160.nc) registou 28,092 °C a 3,6 dbar às 17h24 UTC. A previsão mais próxima foi 28,90 °C às 17h00 UTC, a 23,26 km. A diferença de +0,808 °C inclui discrepâncias espaciais, temporais e verticais. O filtro de 10 km exclui este par.

A actualização de 31 de Dezembro acrescentou o perfil Argo 7901003, ciclo 155, com 30,516 °C a 0,4 dbar. A previsão de 30,50 °C correspondeu a uma diferença de −0,016 °C a 18,19 km e 68 minutos. Este perfil aparece em ambas as recolhas, pelo que conta apenas uma vez na análise principal. Um único par não caracteriza a precisão térmica.

Para as correntes, investigar a [série horária do Global Drifter Program](https://www.aoml.noaa.gov/phod/gdp/hourly_data.php). Confirmar a cobertura, a presença da âncora flutuante, a profundidade e as incertezas das componentes leste e norte antes de comparar com o modelo. A ausência de posições NDBC recentes não permite estimar o erro de velocidade.
