# BEIRA OCEAN WATCH

**Sistema académico de monitorização e análise das condições de agitação marítima ao largo da Beira, Moçambique.**

Este repositório contém a primeira versão do website estático e os notebooks para aquisição e análise de dados ERA5 e Copernicus Marine. O projecto está em desenvolvimento: os resultados científicos só serão publicados depois de descarregar, verificar e processar os dados reais.

## Estrutura

- `index.html` — website publicado pelo GitHub Pages.
- `assets/` — folhas de estilo e JavaScript.
- `notebooks/01_era5_historical_waves.ipynb` — série histórica ERA5 (1991–2020, janela proposta).
- `notebooks/02_copernicus_wave_forecast.ipynb` — aquisição e análise de ondas Copernicus Marine.
- `docs/METODOLOGIA.md` — desenho científico, variáveis e limitações.
- `data/README.md` — política de armazenamento e proveniência dos dados.
- `outputs/` — figuras e tabelas processadas a adicionar após execução.

## Publicar com GitHub Pages

1. Crie um repositório público no GitHub com o nome `beira-ocean-watch`.
2. Carregue todos os ficheiros e pastas deste projecto para a raiz do repositório (a raiz contém `index.html`).
3. No repositório, abra **Settings → Pages**.
4. Em **Build and deployment**, seleccione **Deploy from a branch**.
5. Escolha a branch `main` e a pasta `/(root)` e guarde.
6. Aguarde a execução da publicação e abra o endereço indicado em Settings → Pages.

A documentação oficial confirma que GitHub Pages publica sites estáticos e procura um ficheiro `index.html` na raiz da fonte seleccionada. Em contas GitHub Free, o repositório precisa de ser público. O site publicado é público; não coloque credenciais, dados privados ou informação sensível no repositório.

## Executar os notebooks

1. Abra o notebook no Google Colab: `https://colab.research.google.com/`.
2. Faça upload do notebook ou abra-o a partir do GitHub.
3. Para ERA5, crie uma conta no Climate Data Store, aceite os termos do conjunto de dados e configure o token no Colab Secrets com o nome `CDS_API_KEY`.
4. Para Copernicus Marine, crie uma conta e configure `CMEMS_USERNAME` e `CMEMS_PASSWORD` no Colab Secrets.
5. Execute as células pela ordem indicada. Os ficheiros de credenciais não devem ser guardados no GitHub.
6. Examine os metadados, coordenadas efectivamente devolvidas, período temporal, unidades, valores em falta e avisos antes de interpretar os resultados.
7. Exporte as figuras e tabelas para `outputs/` e publique-as no website apenas depois da validação.

## Nota científica

O ponto (35.5°E, 20.0°S) e a área envolvente são uma selecção inicial de referência, não uma estação de observação nem um ponto validado por medições locais. ERA5 é uma reanálise, não uma observação directa nem uma previsão operacional. Copernicus MFWAM é um produto de análise/previsão de ondas. Os produtos globais não substituem medições locais ou modelos costeiros de maior resolução.

## Fontes

- ERA5 hourly time-series data: https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels-timeseries (DOI: 10.24381/1cf1ad76).
- ERA5 data documentation: https://confluence.ecmwf.int/display/CKB/ERA5%3A+data+documentation.
- Copernicus Marine Global Ocean Waves Analysis and Forecast: https://data.marine.copernicus.eu/product/GLOBAL_ANALYSISFORECAST_WAV_001_027/description (DOI: 10.48670/moi-00017).
- Copernicus Marine Toolbox: https://toolbox-docs.marine.copernicus.eu/en/stable/.
- GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site.
