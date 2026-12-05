# Desenho metodológico — BEIRA OCEAN WATCH

## 1. Pergunta de investigação

Como variam as condições de agitação marítima ao largo da Beira e de que forma a integração de uma referência histórica com produtos operacionais de análise e previsão pode apoiar a interpretação do estado do mar?

## 2. Área e ponto de referência

Ponto inicial para extracção de séries: longitude 35.50°E, latitude 20.00°S. Área espacial inicial para mapas Copernicus: 34.50–36.50°E e 20.50–19.00°S. Estas coordenadas são parâmetros técnicos provisórios. Na aquisição ERA5, a localização seleccionada é aproximada ao ponto de grelha mais próximo; para ondas, a grelha time-series é de 0,5°. Devem ser registadas as coordenadas efectivamente devolvidas pelo conjunto de dados.

## 3. Variáveis

| Variável | ERA5 | Copernicus Marine | Unidade |
|---|---|---|---|
| Altura significativa combinada de ondas de vento e swell | `swh` (nome curto esperado; verificar metadados) | `VHM0` | m |
| Período médio de ondas | `mwp` (nome curto esperado; verificar metadados) | `VTM02` | s |
| Direcção média de ondas | `mwd` (nome curto esperado; verificar metadados) | `VMDR` | graus |

A selecção final dos nomes de variáveis deverá ser confirmada nos ficheiros/metadata efectivamente descarregados. `VTM02` representa o período médio associado ao momento espectral (0,2); não deve ser rotulado de forma genérica sem indicar a definição utilizada. A direcção é uma variável circular e não deve ser calculada por média aritmética convencional.

## 4. Análise 1 — variabilidade histórica

Fonte: ERA5 hourly time-series data on single levels from 1940 to present. Janela proposta: 01-01-1991 a 31-12-2020, a confirmar depois da aquisição.

Procedimentos: inspecção de metadados; controlo de cobertura e duplicações; verificação de unidade e coordenadas; cálculo de médias mensais e sazonais de Hs; percentis (incluindo P90/P95); séries anuais; e caracterização do período/direcção quando a qualidade e completude permitirem. A média de direcção deve ser circular. A climatologia mensal não deve ser confundida com extremos ou períodos de retorno.

Esta análise caracteriza uma estimativa de reanálise do estado passado do sistema, não um registo instrumental local.

## 5. Análise 2 — estado recente e previsão

Fonte: Copernicus Marine Global Ocean Waves Analysis and Forecast, dataset de 3 em 3 horas `cmems_mod_glo_wav_anfc_0.083deg_PT3H-i` (verificar a versão e a cobertura disponíveis ao executar). Variáveis previstas: `VHM0`, `VTM02`, `VMDR`.

Procedimentos: autenticação segura; consulta dos metadados; extracção de uma pequena sub-região oceânica; selecção do ponto de referência mais próximo; construção de mapa de Hs e série temporal de previsão; registo da hora de emissão/execução e do horizonte disponível. A janela de previsão deve corresponder à cobertura que o serviço efectivamente devolver.

## 6. Integração e interpretação

A primeira análise fornece contexto histórico; a segunda descreve a análise/previsão recente. Não são dados equivalentes e não devem ser fundidos numa única série homogénea. A comparação deve ser feita em termos de contexto e escala, explicitando diferenças de resolução, sistema de modelação, período e finalidade.

## 7. Limitações obrigatórias

- Ausência, nesta fase, de validação com ondógrafo ou outra observação in situ local.
- Resolução espacial dos produtos globais e representação limitada de processos costeiros muito locais.
- ERA5 é reanálise baseada em modelo e assimilação, não observação directa.
- Previsões MFWAM têm incerteza e podem mudar entre ciclos de emissão.
- A altura significativa é uma medida estatística do estado de mar; não representa a altura de cada onda individual.
- Direcções são circulares e exigem tratamento estatístico apropriado.
- A interpretação de risco para embarcações depende do tipo de embarcação, experiência, estado do mar local, vento, corrente, abrigo e critérios de autoridades competentes. Não serão propostos limiares universais de segurança sem fonte técnica aplicável.

## 8. Proveniência a registar

Para cada extracção: produto, dataset ID, versão, variáveis, unidade, área/ponto pedido, coordenadas devolvidas, período, passo temporal, data/hora UTC de acesso, método de download, software/versão, ficheiro original e checks de qualidade.
