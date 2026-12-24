# Beira Ocean Watch · WebGIS experimental

A partir da raiz do repositório, executar `python -m http.server 8000` e abrir /webgis/. A consulta é local no navegador, sem credenciais.

O processo diário de aquisição em scripts/update_copernicus_products.py chama scripts/webgis_grid.py antes de fechar os NetCDF. O directório já publicado pelo workflow inclui grid.json. Uma falha na exportação desta grelha gera um aviso e permite usar o arquivo. Se o processo inteiro falhar antes de publicar, o último produto continua disponível e é sinalizado quando termina o período de validade.

archive.json provém de dois recortes Copernicus Marine fornecidos pelo autor, GLOBAL_ANALYSISFORECAST_WAV_001_027 e GLOBAL_ANALYSISFORECAST_PHY_001_024. Janela comum de 9 a 15 Dez 2026 UTC, 56 instantes. As matrizes são organizadas por tempo e depois por latitude crescente e longitude crescente, em milésimos das unidades originais, com null para dados ausentes. A corrente usa utotal e vtotal superficiais. A série exportada indica a coordenada nominal da grelha. Não extrapolar valores na coluna leste sem correntes.

Cartografia local equirectangular com paralelo de referência 20° S. A costa é generalizada e pode divergir das máscaras dos modelos. coast.js contém um recorte do GSHHG intermédio (Wessel & Smith, LGPL 3.0, via basemap-data), disponível como coordenadas editáveis. https://www.soest.hawaii.edu/pwessel/gshhg/ e https://www.gnu.org/licenses/lgpl-3.0.html

Teste de referência no arquivo às 00 UTC de 12 Dez 2026 em 20° S, 35,5° E. Conferir Hs 1,32 m, Tm02 5,35 s e velocidade total 0,45 m/s. Verificar exportação de 56 linhas e ausência de velocidade em 36,5° E. Este protótipo não é uma carta náutica nem um serviço de avisos.
