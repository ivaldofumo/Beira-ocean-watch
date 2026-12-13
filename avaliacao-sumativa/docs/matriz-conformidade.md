# Matriz de conformidade — Avaliação Sumativa

| Requisito | Evidência publicada nesta página | Estado / ressalva |
|---|---|---|
| 5.1 Sistema de observação | ERA5, Copernicus Marine Waves e SMOC; variáveis, resoluções, cobertura e cadência temporal; workflow GitHub Actions e script de aquisição/controlo de qualidade preparados | Fontes e escalas documentadas; automatização configurada em código, mas Secrets, fonte Pages e primeira execução bem-sucedida ainda pendentes; sem observações locais |
| 5.2 Diagnóstico oceanográfico | Três análises complementares; gráficos adicionais de climatologia mensal, série interanual, rosa de ondas em 16 sectores e série integrada de 56 tempos; interpretação de vento/fetch/swell, sazonalidade média versus P95, períodos espectrais, marés, circulação regional, vórtices e deriva de Stokes | Coberto com dados derivados, visualizações e interpretação física; mecanismos específicos do período não são atribuídos sem vento, partições espectrais ou validação in situ |
| 5.3 Cenário futuro/prospectiva | Tempo válido de 12/12/2026 às 00:00 UTC nos produtos de análise/previsão | Coberto com reserva: inicialização e lead time não disponíveis nos NetCDF |
| 5.4 Integração de fontes | Hs, VTM02, VMDR, componentes oceânicas, de maré e Stokes, velocidade total | Coberto; direcção de onda (de onde vem) distinguida da corrente (para onde vai) |
| 5.5 Risco e incerteza | Matriz multirriscos: ondas adversas, correntes/deriva, ventos e tempestades, ciclones, sobre-elevação/inundação costeira e chuva/cheias; inclui pescadores, comunidades costeiras e sectores marítimos | Estruturado; probabilidade específica não estimada sem previsão probabilística e dados de exposição/vulnerabilidade; severidade/magnitude potencial descritas qualitativamente |
| 5.6 Parecer operacional | Situação do mar no instante de referência, evolução temporal indicada pelo produto, confiança por dimensão, riscos e recomendações para operações marítimas e comunidades costeiras | Consolidado; ressalva de lead time e ausência de validação local; sem go/no-go |
| 5.7 Apoio à decisão | Pescadores e Conselhos Comunitários de Pesca, URBE, cadeia de valor da pesca, autoridades marítimas/portuárias, operadores offshore, protecção civil, equipas ambientais e científicas; informação, decisões e canais de comunicação por sector | Separado do parecer; inclui riscos relevantes e canais comunitários/institucionais; produtos e alertas oficiais permanecem sob responsabilidade das entidades competentes |
| 5.8 Feedback e melhoria | Observações adicionais, métricas de validação, indicadores e gatilhos de revisão | Coberto como plano; validação in situ ainda não realizada |
| 5.9 Limitações e responsabilidade | Limitações ERA5/Copernicus, cobertura temporal e espacial, máscaras, ausência de validação in situ, limitações estatísticas e de previsão; condições que podem alterar ondas, correntes, exposição e riscos; responsabilidade de utilização | Desenvolvido; permanece sem validação local e sem integração numérica de meteorologia, hidrologia e inundação costeira |
| Apresentação oral (10–12 min) | Sequência sugerida: problema, sistema, diagnóstico, cenário, risco, parecer, decisões e limitações | Narrativa a ensaiar |

## Afirmações que devem ser evitadas

1. O workflow e o script de aquisição foram preparados, mas a actualização automática ainda não foi comprovada com uma execução bem-sucedida; os dados usados nos resultados da avaliação foram previamente descarregados e processados.
2. Não foi calculada skill por lead time.
3. Não se pode classificar o ponto como seguro/perigoso para navegação nem emitir autorização go/no-go.
4. Não se atribui causalidade a alinhamento vectorial ou correlação fraca.
5. Células mascaradas não são valores zero.
6. A componente de maré mais intensa nesta janela não prova dominância em outras épocas do ano.
