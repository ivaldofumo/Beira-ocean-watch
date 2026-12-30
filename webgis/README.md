# Mozambique Ocean Watch · WebGIS experimental

A partir da raiz do repositório, executar `python -m http.server 8000` e abrir /webgis/. A consulta é local no navegador, sem credenciais.

O processo diário de aquisição em scripts/update_copernicus_products.py chama scripts/webgis_grid.py antes de fechar os NetCDF. O directório já publicado pelo workflow inclui grid.json. Uma falha na exportação desta grelha gera um aviso e permite usar o arquivo. Se o processo inteiro falhar antes de publicar, o último produto continua disponível e é sinalizado quando termina o período de validade.

archive.json provém de dois recortes Copernicus Marine fornecidos pelo autor, GLOBAL_ANALYSISFORECAST_WAV_001_027 e GLOBAL_ANALYSISFORECAST_PHY_001_024. Janela comum de 9 a 15 Dez 2026 UTC, 56 instantes. As matrizes são organizadas por tempo e depois por latitude crescente e longitude crescente, em milésimos das unidades originais, com null para dados ausentes. A corrente usa utotal e vtotal superficiais. A série exportada indica a coordenada nominal da grelha. Não extrapolar valores na coluna leste sem correntes.

Cartografia local equirectangular com paralelo de referência 20° S. A costa é generalizada e pode divergir das máscaras dos modelos. coast.js contém um recorte do GSHHG intermédio (Wessel & Smith, LGPL 3.0, via basemap-data), disponível como coordenadas editáveis. https://www.soest.hawaii.edu/pwessel/gshhg/ e https://www.gnu.org/licenses/lgpl-3.0.html

Teste de referência no arquivo às 00 UTC de 12 Dez 2026 em 20° S, 35,5° E. Conferir Hs 1,32 m, Tm02 5,35 s e velocidade total 0,45 m/s. Verificar exportação de 56 linhas e ausência de velocidade em 36,5° E. Este protótipo não é uma carta náutica nem um serviço de avisos.

## WebGIS 2.0

O mapa acrescenta vento a 10 m (m/s, direcção de proveniência em graus) e pressão ao nível médio do mar (hPa). O processamento consulta 81 pontos da grelha ECMWF IFS 0,25° via Open-Meteo. Referências: https://open-meteo.com/en/docs e https://open-meteo.com/en/docs/historical-forecast-api (CC BY 4.0). Respeitar condições de utilização e limites do serviço gratuito não comercial. O arquivo usa previsões históricas, sem as tratar como observações. As séries são sincronizadas por instante válido UTC. O CSV indica ambas as células. Se a aquisição meteorológica falhar, continuam disponíveis as camadas Copernicus. Na raiz, executar python scripts/webgis_weather.py para actualizar apenas os campos atmosféricos do arquivo.

A vista histórica é independente dos produtos de Dezembro de 2026. Dados de Knapp et al., NOAA/NCEI IBTrACS SI v04r01, DOI 10.25921/82ty-9e16. Fonte consultada em 24/12/2026: https://www.ncei.noaa.gov/data/international-best-track-archive-for-climate-stewardship-ibtracs/v04r01/access/csv/ibtracs.SI.list.v04r01.csv

Reprodução: python scripts/webgis_tracks.py ibtracs.SI.list.v04r01.csv. Filtro por data UTC de 1991 a 2020, trajectória principal, pelo menos uma posição NATURE=TS a até 200 km de 19,83° S, 34,84° E. A categoria de natureza tropical não impõe um limiar de intensidade. Distância esférica (raio de 6371 km), agrupamento por SID, mínimo entre posições tropicais do arquivo, sem estimação entre registos. Visualização e CSV incluem posições de outras fases num raio de 550 km. O arquivo contém 14 sistemas segundo este critério. A contagem não representa desembarques, impactos ou ocorrências de vento ciclónico na Beira.

## WebGIS 3.0 · Idai

A vista inicial é exclusivamente histórica. A animação percorre 88 instantes de 10 a 20 de Março de 2019 UTC. A caixa de 34–38° E e 22–18° S amplia a área de estudo. O passo temporal é de 3 h, com uma análise OISST por dia UTC. As outras vistas conservam os respectivos calendários. A automatização de ondas e correntes continua separada deste arquivo.

Para regenerar na raiz com Python, numpy, xarray, h5netcdf, h5py e eccodes, execute:

```
python scripts/fetch_idai.py /tmp/idai-cache
python scripts/idai.py /tmp/idai-cache
python scripts/portable_idai.py
```

As ligações de aquisição estão no primeiro script. A disponibilidade dos servidores externos e as revisões de dados podem alterar resultados. A imagem gebco_latest depende da data da descarga. Versão consultada em 24 de Dezembro de 2026.

- Reanálise ERA5 (Copernicus Climate Change Service via Open-Meteo, CC BY 4.0), 289 pontos. Amostragem horária reduzida a cada três horas.
- NOAA/NCEP WAVEWATCH III multi_1, grelha glo_30m, altura significativa a cada 3 h. A grelha de 0,5° é grosseira para a zona costeira.
- NOAA/NCEI OISST v2.1 (Huang et al., 2021), análise diária. O valor repetido em oito linhas de CSV deve ser contabilizado uma única vez por dia. Empates entre centros equidistantes seleccionam o centro a norte e a leste.
- HYCOM + NCODA GOFS 3.1 GLBy0.08/expt_93.0 (HYCOM Consortium). Camada superior a 0 m. Campos subamostrados a cada dois pontos em longitude e cinco em latitude. Valores codificados -30000 preservados como ausentes. Escala 0,001 e soma de 20 apenas na salinidade. Velocidade calculada por hipotenusa das componentes horizontais. A elevação do modelo não estima directamente a maré de tempestade nem a inundação.
- NOAA IBTrACS e GEBCO WMS como referências espaciais. Sem batimetria numérica. Não utilizar para navegação.

No ponto 20° S, 35,5° E o teste de 14/03 às 18 UTC deve produzir 9,59 m de Hs, pressão de 982 hPa e vento a 10 m de 17,89 m/s. O gráfico acompanha a camada escolhida. As coordenadas efectivas constam no CSV, arredondadas a 0,001°. Nenhuma lacuna é substituída por zero. Os máximos são da série amostrada e não são medições locais.

## WebGIS 4 · Canal de Moçambique

A vista regional abrange 30–51° E e 9–28° S. O botão de ecrã inteiro e o painel retráctil permitem explorar as duas camadas com o mesmo enquadramento. A divisão é ajustável. Seleccione um ponto ou desloque o mapa com o rato ou o dedo. A série no painel permite mudar a hora. As outras vistas continuam disponíveis nas abas superiores.

- NOAA NCEI ETOPO 2022, DOI 10.25921/fd45-gt74. Média de blocos 12 × 12 de elevação original a 15 segundos de arco, arredondada ao metro. A grelha de 0,05° tem 420 × 380 células. A profundidade apresentada corresponde ao negativo da elevação média quando esta é negativa. O CSV conserva o sinal original. As células costeiras podem ter terra e mar. Sem uso hidrográfico ou portuário.
- NOAA NCEP WAVEWATCH III multi_1, variável swh de 3 em 3 horas, grelha de 0,5°, arredondada ao centímetro. Favio de 17–25/02/2007, Desmond de 18–24/01/2019 e Idai de 10–20/03/2019 em UTC. Onde a grelha de ondas é mascarada permanece visível o fundo. O limiar inicial de 2 m é ilustrativo. Contam-se apenas instantes com dados, sem extrapolar duração nem classificar a segurança.
- NOAA IBTrACS v04r01 SI. Apenas posições regionais da trajectória principal, pressão WMO em hPa e vento WMO em nós quando disponíveis. Os valores do sistema diferem dos valores no ponto seleccionado. Freddy (2023), Eloise e Chalane têm apenas trajectória e relevo. O CSV dos três eventos com ondas está limitado à janela do modelo.
- A opção de previsão usa a Marine Weather API e a Forecast API da Open-Meteo (CC BY 4.0). A consulta envia as coordenadas seleccionadas, solicita 72 horas de dados horários em UTC, exclui horários expirados e indica as grelhas devolvidas. A renovação é horária enquanto a consulta estiver activa. Ao mudar de ponto ou sair da aba, a previsão é removida. Esta funcionalidade exige Internet e está sujeita aos limites de utilização do serviço gratuito não comercial. A previsão nunca é usada para preencher uma reconstrução histórica.

Reprodução na raiz, com GDAL, numpy e eccodes instalados e a cache fora do repositório:

```
python scripts/channel_data.py /tmp/beira-cache depth waves
python scripts/portable_channel.py
```

Teste manual na abertura em 20° S e 35,5° E. A média da célula ETOPO é −27,534721 m e Hs é 9,59 m às 18 UTC de 14/03/2019. Confirmar 31 de 88 instantes com Hs ≥ 2 m. A relação entre a profundidade e as ondas não pode ser inferida directamente destas grelhas com resoluções diferentes.

## WebGIS 5 · Previsão de Sofala e comparação histórica

A previsão espacial consulta 16 posições marítimas fixas em Sofala e oito referências costeiras adicionais. O navegador pede até 168 h de vento, ondas, corrente, nível e temperatura superficial à Open-Meteo e associa os dados em UTC. A janela é actualizada ao entrar e de hora em hora na vista aberta. Em caso de falha, o painel conserva a última consulta ou a cópia empacotada, assinalando data de consulta e validade. O boletim considera até 24 horários desde o instante seleccionado. Os máximos restringem-se aos dados disponíveis no ponto. A aplicação não envia avisos.

A comparação entre WW3 e ERA5 usa exclusivamente os horários coincidentes em 20° S, 35,5° E. WW3 foi arredondado ao centímetro no arquivo regional. São 88 instantes no Idai, 56 no Desmond e 72 no Favio. Diferença média e RMSE calculados sobre WW3 menos ERA5, com correlação linear de Pearson. Estes indicadores comparam produtos, sem qualquer validação independente por bóia.

Na raiz, executar python scripts/sofala.py para actualizar a cópia empacotada e python scripts/compare_hs.py caminho-para-era5.nc para recalcular os pares a partir da série horária swh de 1991–2020. Executar python scripts/portable_outlook.py para criar o HTML autónomo. A consulta actualizada requer ligação à Internet.

## WebGIS 6

A vista nacional mostra os oito pontos de referência. A Beira mantém uma grelha própria de 16 pontos. Os vectores indicam o sentido do movimento. A velocidade das partículas é ilustrativa. As isóbatas aproximadas provêm do relevo ETOPO agregado. O nível refere-se ao nível médio global. A consulta Esri Active Hurricanes mostra a última posição registada por sistema nas últimas 24 horas entre 9 e 28° S, 30 e 45° E. A cobertura pode estar incompleta.

Para renovar a cópia de previsão use `python scripts/sofala.py`. Para gerar os arquivos NOAA use `python scripts/coastal_archive.py pasta_de_cache` com numpy, xarray e netCDF4. Use uma pasta nova para obter as últimas imagens de salinidade SMAP e clorofila reconstruída DINEOF. O exemplo de anomalia OISST preliminar tem data fixa de 25/12/2026. Gere a versão autónoma com `python scripts/portable_moz.py`. Os arquivos não são renovados automaticamente pelo navegador.

## WebGIS 7 · Mapa dinâmico

A vista inicial explora os 56 instantes de archive.json. Interpola cada componente da corrente antes de obter o módulo e a direcção para onde flui. Os campos de altura significativa e período médio usam a mesma interpolação bilinear. Lacunas permanecem sem dados. A máscara ETOPO agregada pode divergir da linha costeira real. O movimento das partículas é ilustrativo e não representa tempos de deriva.

As camadas nacionais mantêm a grelha e a data do arquivo NOAA. As posições ciclónicas recentes são independentes da imagem de fundo. O mapa agrupa os registos Esri por sistema, mostra até 72 horas para sistemas com posição nas últimas 24 horas e interrompe a linha em intervalos superiores a 12 horas. A consulta pontual envia as coordenadas escolhidas à Open-Meteo Marine e calcula a altura significativa máxima entre os horários disponíveis na janela pedida de 24 horas.

## WebGIS 8 · Previsão costeira

A rotina existente das 14h30 UTC chama scripts/national.py após o sucesso dos produtos Copernicus. Requer o repositório completo e Python 3.11 ou mais recente. Para reproduzir, execute `python scripts/national.py`. A saída é avaliacao-sumativa/data/latest/national.json. O ficheiro só é substituído depois da validação do lote. Erros no serviço opcional geram aviso. Se o trabalho principal falhar, a grelha anteriormente publicada permanece no repositório.

Fonte Open-Meteo Marine, CC BY 4.0, https://open-meteo.com/en/docs/marine-weather-api. Cada paralelo de 27° S a 10,5° S contém os primeiros sete pontos classificados como mar pelo ETOPO a partir de 33° E, com passo de 0,5°. A cobertura é uma faixa aproximada, sem delimitação da ZEE. De 72 horários solicitados conservam-se 24 instantes a cada três horas. A data de recolha não é a inicialização do modelo. Cada linha de points contém índice nominal, longitude e latitude devolvidas, altura em cm, temperatura em centésimos de grau Celsius, corrente em mm/s e direcção para onde flui em graus. O mapa interpola na grelha nominal. Divergências entre células dos produtos e pontos pedidos limitam a precisão perto de terra.

A interface consulta o ficheiro público na abertura e a cada hora. A versão autónoma inclui uma cópia de reserva. A consulta por ponto usa uma chamada independente. Os valores de arquivo e as camadas de satélite conservam datas próprias.

## WebGIS 9 · Sistemas tropicais e eventos extremos

O menu reúne Mapa dinâmico, Previsão costeira, Sistemas e extremos e Oceano–Atmosfera. Em Sistemas e extremos, use o selector para alternar entre catálogo, actividade recente, comparação de ondas, estudo do Idai e passagens junto à Beira.

Para reconstruir o catálogo execute `python scripts/canal_catalog.py ibtracs.SI.list.v04r01.csv` a partir da raiz com o [CSV NOAA IBTrACS SI v04r01](https://www.ncei.noaa.gov/data/international-best-track-archive-for-climate-stewardship-ibtracs/v04r01/access/csv/ibtracs.SI.list.v04r01.csv). O ficheiro consultado termina em 16/12/2026. Este recorte histórico é estático. Uma actualização da fonte pode rever trajectórias provisórias.

A selecção desde 1980 inclui 127 identificadores únicos, três provisórios e nove sem nome. Cada sistema tem pelo menos uma posição de natureza tropical (TS) no rectângulo 10–27° S, 32–45° E. A área inclui terra e águas adjacentes e não equivale à delimitação exacta do Canal. Excluem-se ramificações. Data e máximo de vento WMO referem-se às posições tropicais nesse rectângulo. O mapa representa o trajecto mais amplo em 9–28° S e 30–51° E. A comparação de ondas limita-se aos casos Idai, Desmond e Favio. O recorte de 1991–2020 em torno da Beira mantém o critério próprio de 200 km.

## WebGIS 10 · Costa moçambicana e Banco de Sofala

Previsão costeira abre nos oito pontos nacionais e permite regressar aos 16 de Sofala. Oceano–Atmosfera oferece uma grelha nacional de 238 pontos e mantém o produto local da Beira. A matriz coupled de national.json segue a ordem de points. Guarda longitude e latitude atmosféricas, período em centésimos de segundo, direcção de proveniência das ondas em graus, velocidade do vento a 10 m em centésimos de m/s, direcção de proveniência em graus e pressão ao nível médio do mar em décimos de hPa. As duas consultas Open-Meteo usam os mesmos instantes UTC. O período Open-Meteo não é identificado como Tm02. As coordenadas de modelo podem diferir. A comparação não estabelece causalidade.

As escalas discretas apresentam o valor do ponto e a sua posição na escala. Os extremos da paleta incluem os valores fora dos limites. A clorofila usa escala logarítmica. A grelha nacional tem passo de 0,5° e não permite avaliar condições em canais portuários.

## WebGIS 10.1 · Controlo de qualidade e referência histórica

Execute `node scripts/check_webgis.cjs` na raiz. O teste verifica os identificadores, a presença de uma posição regional na data indicada e a ordem temporal das trajectórias. Verifica séries, cobertura, datas e métricas com casos de falha simulados. A verificação interna não garante que o inventário inclua todos os sistemas da fonte.

A rotina nacional verifica unidades, coordenadas e horas UTC antes da gravação. Requer pelo menos 179 dos 238 pontos por variável e instante. Direcções admitem 0 a 360 graus. Velocidades, alturas e períodos negativos invalidam a grelha. A mensagem após 36 horas de idade é uma tolerância operacional para o ciclo diário, sem significado de risco. A previsão nacional passa a expirada após o último instante. A previsão horária dos 24 pontos é independente. Uma falha opcional pode manter o último lote mesmo quando o trabalho do GitHub aparece como bem sucedido.

Para reproduzir a climatologia em Linux com Python 3.11+ e libnetcdf.so.22, execute `python scripts/climate.py reanalysis-era5-single-levels-timeseries-wava6bfdpjv.nc`. A série de Hs fornecida (ERA5, ECMWF/Copernicus C3S) em 20° S, 35,5° E contém 262 992 horas consecutivas de 1991 a 2020 em UTC. O código guarda a impressão SHA-256 em climate.js. Os quantis usam interpolação linear na posição (n−1)p. O valor anual agrupa todas as horas. A comparação usa o mês UTC do instante seleccionado e a diferença Hs do produto menos a média ERA5. Os produtos têm resoluções distintas. O resultado não estima uma tendência, um período de retorno ou um alerta.

Para cada evento, d = WW3 − ERA5. BIAS = média(d), RMSE = raiz da média de d², MAE = média de |d| e SI (%) = 100 vezes o desvio padrão populacional de d dividido pela média de ERA5. A relação vento–ondas usa Pearson sem defasagem só nos pares válidos. As séries autocorrelacionadas não são amostras independentes. A validação observacional exige medições externas coincidentes e previsões preservadas com data de emissão e antecedência.

## WebGIS 10.2 · Referências costeiras de ondas

Em Sistemas e extremos, escolha Climatologia de ondas. A tabela e o ficheiro CSV apresentam 12 meses e um resumo anual por célula. Em Previsão costeira, o botão Consultar climatologia usa o mês UTC da hora seleccionada. No Mapa dinâmico o selector desloca a consulta para a coordenada da célula ERA5. Em Oceano–Atmosfera a comparação aparece na camada de Hs nas nove coordenadas exactas. Não se interpola um percentil para um ponto sem referência.

Para recalcular as oito séries adicionais, execute `python scripts/coast_climate.py /tmp/era5-ocean` com NumPy e uma pasta de cache vazia. A fonte é a reanálise de ondas ERA5 do Copernicus Climate Change Service, DOI 10.24381/cds.adbb2d47, consultada via Open-Meteo Marine (CC BY 4.0), parâmetro models=era5_ocean, cell_selection=sea. Guardam-se o URL e o SHA-256 da resposta de cada pedido. O tempo de geração do serviço pode alterar a impressão de futuras respostas. A Beira conserva o ficheiro original do CDS. Verifique com `node scripts/check_webgis.cjs`.

Para cada ponto exigem-se 262 992 horas UTC consecutivas e Hs finita em metros. A média anual abrange todas as horas e os quantis são lineares. A série horária da Beira obtida adicionalmente via Open-Meteo para conferência apresentou diferença absoluta média de 0,005 m face ao ficheiro CDS. Esta é uma comparação de duas distribuições da mesma reanálise. A precisão numérica difere entre os serviços. Não existe validação com bóias nesta análise. A célula ERA5 ao largo pode distar dezenas de quilómetros do ponto previsto. A diferença entre previsão e climatologia é indicativa e não representa uma anomalia corrigida do viés entre modelos.

## WebGIS 10.3 · Ondas fora do habitual

Abra Previsão costeira e expanda Ondas fora do habitual. As janelas de 24, 72 ou 168 horas começam na hora UTC em curso, independentemente da animação do mapa. A aplicação usa a previsão horária Open-Meteo dos nove pontos com climatologia. Apresenta horas locais (UTC+2) e exporta os instantes UTC juntamente com as coordenadas das duas grelhas, os limiares usados e a hora da consulta. A janela termina no último instante disponível. Uma cópia guardada aparece identificada. O painel deixa de calcular episódios quando a previsão expira.

Cada hora com Hs ≥ P95 do respectivo mês UTC é agrupada com as horas consecutivas que satisfazem a mesma regra. A duração é o número de amostras horárias dentro da janela. A mudança de mês altera o limiar, sem interromper uma sequência que continue acima dele. As horas com Hs ≥ P99 são um subconjunto. O pico é a primeira ocorrência do maior valor. Uma lacuna encerra a sequência. Os identificadores de episódio no CSV são locais à série e à janela consultada. A vista destaca os pontos com P99 e depois P95. Os restantes mostram o máximo disponível. O boletim individual usa até 24 horas a partir do instante escolhido, com a sua própria contagem.

Estas sequências não representam tempestades independentes, períodos de retorno ou avisos de segurança. A comparação de produtos com resoluções distintas pode introduzir viés. Não há envio de notificações. No ensaio retrospectivo de 10 a 20 de Março de 2019 na própria série ERA5 da Beira, a sequência principal começou a 12 de Março às 16 UTC e terminou a 15 às 19 UTC, com 76 amostras ≥ P95 e 49 ≥ P99. É um teste do algoritmo, sem validação independente da previsão.

## WebGIS 11 · Calendários, cartografia e boletins sectoriais

A versão 11 usa o fuso UTC+2 e selecciona a hora disponível mais próxima no dia escolhido. A previsão pontual tem 168 horas e a grelha de 238 pontos tem 56 instantes espaçados de três horas, a partir de pedidos de 168 h. O leitor continua compatível com o lote anterior de 24 instantes. Para actualizar os dados execute `python scripts/national.py` e `python scripts/sofala.py` na raiz. A aplicação consulta os serviços no navegador e conserva uma cópia de contingência. A data de recolha é independente da inicialização dos modelos. Os horários disponíveis após a selecção podem ser menos que o horizonte pedido.

O Mapa dinâmico usa campos de ondas, corrente, temperatura, pressão e vento. A sobreposição de vento inverte a direcção de origem para indicar o movimento. As setas têm comprimento constante. As isóbaras são interpoladas a cada 2 hPa nas células com quatro vértices válidos. O domínio nominal continua com passo de 0,5°. O boletim de um ponto é uma nova consulta ao serviço horário e pode divergir da interpolação do mapa. As coordenadas escolhidas são enviadas à Open-Meteo.

O módulo Boletins consulta as séries dos 24 pontos ou uma coordenada seleccionada. As janelas começam na hora escolhida, incluem até 24, 48, 72 ou 168 amostras e terminam no fim da série. Os máximos usam a primeira ocorrência em caso de empate. A direcção é a do horário correspondente ao máximo. A diferença temporal entre os picos não identifica causalidade. O período emitido pelo serviço é wave_period. Não se presume equivalência com Tm02. A variação entre extremos temporais exige os dois valores. O bloco de três horas de Hs média mais baixa exige três valores válidos consecutivos. Não representa autorização de saída.

Em Dados e métodos, a validação local lê CSVs separados por vírgulas no navegador. O primeiro é a exportação de uma previsão guardada no módulo Boletins. O segundo contém lon,lat,utc,hs_m de medições independentes. A posição comparada é a solicitada, não a posição efectiva do modelo. É preciso conferir a representatividade espacial, o controlo de qualidade e a janela temporal do instrumento antes de interpretar os resultados. Para reproduzir os testes de software, execute `node scripts/check_webgis.cjs`. Não há série observacional independente incorporada.

[Registo técnico para o artigo](ESTUDO_WEBGIS.md)
