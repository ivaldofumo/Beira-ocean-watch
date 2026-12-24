# Beira Ocean Watch · WebGIS experimental

A partir da raiz do repositório, executar `python -m http.server 8000` e abrir /webgis/. A consulta é local no navegador, sem credenciais.

O processo diário de aquisição em scripts/update_copernicus_products.py chama scripts/webgis_grid.py antes de fechar os NetCDF. O directório já publicado pelo workflow inclui grid.json. Uma falha na exportação desta grelha gera um aviso e permite usar o arquivo. Se o processo inteiro falhar antes de publicar, o último produto continua disponível e é sinalizado quando termina o período de validade.

archive.json provém de dois recortes Copernicus Marine fornecidos pelo autor, GLOBAL_ANALYSISFORECAST_WAV_001_027 e GLOBAL_ANALYSISFORECAST_PHY_001_024. Janela comum de 9 a 15 Dez 2026 UTC, 56 instantes. As matrizes são organizadas por tempo e depois por latitude crescente e longitude crescente, em milésimos das unidades originais, com null para dados ausentes. A corrente usa utotal e vtotal superficiais. A série exportada indica a coordenada nominal da grelha. Não extrapolar valores na coluna leste sem correntes.

Cartografia local equirectangular com paralelo de referência 20° S. A costa é generalizada e pode divergir das máscaras dos modelos. coast.js contém um recorte do GSHHG intermédio (Wessel & Smith, LGPL 3.0, via basemap-data), disponível como coordenadas editáveis. https://www.soest.hawaii.edu/pwessel/gshhg/ e https://www.gnu.org/licenses/lgpl-3.0.html

Teste de referência no arquivo às 00 UTC de 12 Dez 2026 em 20° S, 35,5° E. Conferir Hs 1,32 m, Tm02 5,35 s e velocidade total 0,45 m/s. Verificar exportação de 56 linhas e ausência de velocidade em 36,5° E. Este protótipo não é uma carta náutica nem um serviço de avisos.

## WebGIS 2.0

O mapa acrescenta vento a 10 m (m/s, direcção de proveniência em graus) e pressão ao nível médio do mar (hPa). O processamento consulta 81 pontos da grelha ECMWF IFS 0,25° via Open-Meteo. Referências: https://open-meteo.com/en/docs e https://open-meteo.com/en/docs/historical-forecast-api (CC BY 4.0). Respeitar condições de utilização e limites do serviço gratuito não comercial. O arquivo usa previsões históricas, sem as tratar como observações. As séries são sincronizadas por instante válido UTC. O CSV indica ambas as células. Se a aquisição meteorológica falhar, continuam disponíveis as camadas Copernicus. Na raiz, executar python scripts/webgis_weather.py para actualizar apenas os campos atmosféricos do arquivo.

A vista histórica é independente dos produtos de Dezembro de 2026. Dados de Knapp et al., NOAA/NCEI IBTrACS SI v04r01, DOI 10.25921/82ty-9e16. Fonte consultada em 24/12/2026: https://www.ncei.noaa.gov/data/international-best-track-archive-for-climate-stewardship-ibtracs/v04r01/access/csv/ibtracs.SI.list.v04r01.csv

Reprodução: python scripts/webgis_tracks.py ibtracs.SI.list.v04r01.csv. Filtro por data UTC de 1991 a 2020, trajectória principal, pelo menos uma posição NATURE=TS a até 200 km de 19,83° S, 34,84° E. A categoria de natureza tropical não impõe um limiar de intensidade. Distância esférica (raio de 6371 km), agrupamento por SID, mínimo entre posições tropicais do arquivo, sem estimação entre registos. Visualização e CSV incluem posições de outras fases num raio de 550 km. O arquivo contém 14 sistemas segundo este critério. A contagem não representa desembarques, impactos ou ocorrências de vento ciclónico na Beira.
