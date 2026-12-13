# Automatização do BEIRA OCEAN WATCH

## O que o workflow faz

O workflow `.github/workflows/update-ocean-data.yml` pode ser executado manualmente e está agendado diariamente às 14:30 UTC (16:30 em Moçambique). O fluxo:

1. Consulta o catálogo Copernicus Marine para descobrir a versão activa dos produtos de ondas e SMOC.
2. Descarrega um subconjunto regional de 34,5–36,5°E e 19–21°S, desde 24 horas antes até 72 horas depois da execução.
3. Verifica variáveis, coordenadas, tempos válidos, valores disponíveis e ponto mais próximo da referência.
4. Produz séries CSV, mapas SVG, gráficos SVG e `manifest.json`.
5. Guarda apenas os produtos derivados no repositório; os NetCDF brutos permanecem no espaço temporário do runner.
6. Publica o website através do artefacto GitHub Pages no mesmo workflow.

## Configuração inicial necessária

### 1. Guardar as credenciais Copernicus Marine

No repositório, abrir **Settings → Secrets and variables → Actions → New repository secret** e criar:

- `COPERNICUSMARINE_SERVICE_USERNAME`
- `COPERNICUSMARINE_SERVICE_PASSWORD`

Introduzir as credenciais da conta Copernicus Marine. Não as escrever no código, em ficheiros do repositório, nem partilhar no chat.

### 2. Configurar a fonte de publicação do GitHub Pages

Abrir **Settings → Pages → Build and deployment → Source** e seleccionar **GitHub Actions**.

O workflow publica o website através do artefacto Pages. Esta alteração é necessária para que o passo `actions/deploy-pages` possa publicar a versão actualizada. A página principal do TPC e a página da avaliação permanecem no mesmo repositório e são copiadas para o artefacto de publicação.

### 3. Primeira execução

Abrir **Actions → BEIRA OCEAN WATCH - Actualização oceanográfica → Run workflow**. A execução manual serve para testar autenticação, disponibilidade dos datasets, aquisição, controlo de qualidade, processamento e publicação.

Só depois de uma execução concluída com sucesso é que os produtos derivados mais recentes estarão disponíveis em `avaliacao-sumativa/data/latest/` e no painel do website.

## Produtos gerados

- `waves_point_latest.csv`
- `currents_point_latest.csv`
- `integrated_waves_currents_latest.csv`
- `waves_map_latest.svg`
- `currents_map_latest.svg`
- `waves_timeseries_latest.svg`
- `currents_components_latest.svg`
- `integrated_timeseries_latest.svg`
- `manifest.json`

## Limitações e manutenção

- A automatização cobre inicialmente ondas e correntes SMOC. Não produz previsões de vento, ciclones, precipitação, cheias ou inundação.
- O intervalo pedido é limitado para manter a transferência e o processamento pequenos; pode ser ajustado após verificar a cobertura e os tempos válidos devolvidos.
- Os tempos válidos do produto não devem ser confundidos com a inicialização do modelo ou lead time.
- As células mascaradas são mantidas como ausência de dados, nunca convertidas em zero.
- O processo não valida os campos contra bóias, ADCP ou drifters; a ausência de observações locais deve continuar a ser indicada.
- O agendamento é diário, não um serviço de alerta em tempo real. A frequência pode ser revista depois de testar os ciclos de publicação do catálogo.
