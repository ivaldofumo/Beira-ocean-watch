# Mozambique Ocean Watch
## Monitorização do estado do mar e apoio à decisão na costa moçambicana

Registo de desenvolvimento para o futuro artigo científico · 30 de Dezembro de 2026

### Pergunta de investigação

Com que precisão e antecedência os produtos globais representam a altura significativa das ondas ao largo da costa moçambicana? Como varia o desempenho entre localidades, épocas do ano e episódios de agitação elevada?

### Desenho do estudo

A aplicação integra previsões externas, uma referência climatológica e um catálogo de trajectórias. A análise deverá distinguir o desempenho dos modelos, a fiabilidade da distribuição dos dados e a utilidade dos boletins para os diferentes sectores. Uma interface que apresenta os dados correctamente não demonstra capacidade preditiva.

A amostra climatológica compreende nove pontos de Pemba à Ponta do Ouro, com 262 992 valores horários por ponto em 1991–2020. O cálculo usa os meses UTC e quantis lineares. Para a Beira conservou-se o ficheiro original do CDS. Nos restantes pontos a reanálise ERA5-Ocean foi consultada através da Open-Meteo. As coordenadas nominais e efectivas devem acompanhar cada resultado. A agregação por mês não estima períodos de retorno.

### Evidência disponível

A série ERA5 ao largo da Beira, a 20° S e 35,5° E, apresenta Hs média anual de 1,21 m, P95 de 2,11 m e P99 de 2,78 m. Na janela histórica do Idai, a sequência principal de Março de 2019 contém 76 amostras horárias consecutivas iguais ou superiores ao P95 mensal. Destas, 49 atingiram o P99. Os valores demonstram o comportamento do algoritmo na reanálise que também fornece os limiares. Não medem a capacidade de antecipar um ciclone.

Na versão 11 a grelha costeira recebida contém 238 pontos e 56 instantes. A previsão dos 24 pontos fixos fornece até 168 instantes. O teste de selecção de 31 de Dezembro de 2026 às 16 h locais manteve a hora entre mapa e boletim da Beira. Uma janela solicitada de 168 h ficou limitada a 144 h nessa recolha. O teste de exportação confirmou o início da transferência de um PDF. Estas verificações dizem respeito ao funcionamento do software.

### Protocolo de avaliação por executar

1. Preservar os lotes de previsão antes de cada validade, com versão do código, fonte, recolha UTC, inicialização do modelo quando disponível, células e variáveis. Separar a antecedência relativamente à recolha da antecedência relativamente à inicialização.
2. Obter medições independentes de Hs com coordenadas, metadados, proveniência, licença e indicadores de qualidade. Verificar se foram assimiladas na geração do produto. Definir os critérios espaciais e temporais antes de calcular o desempenho.
3. Apresentar cobertura, falhas e número de pares por ponto. Separar as antecedências e épocas. Comparar o desempenho com persistência e climatologia. Calcular viés, MAE, RMSE, SI centrado e correlação. Publicar incertezas considerando a dependência entre horas consecutivas.
4. Avaliar detecção, falsos alarmes e antecedência dos episódios contra registos observacionais sem usar o período de teste para ajustar os critérios. Distinguir horas e episódios. Para cada localidade, confirmar se a referência ao largo é adequada à actividade proposta.
5. Avaliar a interpretação dos boletins com utilizadores de cada sector, mediante consentimento. Registar erros de leitura, compreensão das limitações e tarefas concluídas. Não inferir redução do risco a partir da disponibilidade do produto.

### Materiais de reprodução

Os scripts, a ordem das variáveis, os testes e os limites de cada produto encontram-se no [README](README.md). As referências de dados incluem [ERA5](https://doi.org/10.24381/cds.adbb2d47), [Open-Meteo Marine](https://open-meteo.com/en/docs/marine-weather-api), [Open-Meteo Weather](https://open-meteo.com/en/docs), [NOAA IBTrACS](https://www.ncei.noaa.gov/products/international-best-track-archive) e [Copernicus Marine](https://marine.copernicus.eu/). Antes da submissão, fixar versões e datas de acesso e documentar revisões dos dados.
