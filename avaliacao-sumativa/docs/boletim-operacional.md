# Boletim operacional — sector oceânico ao largo da Beira

**Tempo válido:** 12 de Dezembro de 2026, 00:00 UTC  
**Ponto de referência:** 20,0° S; 35,5° E  
**Natureza:** boletim académico demonstrativo, baseado em produtos globais de análise/previsão.

## Situação representada

No ponto de referência, os produtos indicam ondas com altura significativa de 1,32 m, período médio espectral de 5,35 s e direcção de proveniência de 135,4° (sudeste). A direcção de propagação aproximada das ondas é 315,4° (noroeste). A corrente superficial total tem magnitude de 0,453 m s⁻¹ e desloca-se para 312,8° (noroeste).

A componente de maré tem magnitude de 0,437 m s⁻¹, superior à componente oceânica (0,149 m s⁻¹) e à deriva de Stokes (0,043 m s⁻¹) neste instante.

## Cenário prospectivo e confiança

O instante de 12/12/2026 00:00 UTC é um tempo válido existente nos produtos descarregados em 8/12/2026. Os NetCDF não permitem identificar de forma independente o instante de inicialização nem o lead time. Não se apresenta, por isso, uma avaliação de skill por prazo ou uma antecedência de previsão demonstrada.

A confiança é moderada na descrição do campo modelado à escala offshore e baixa para trajectórias reais de objectos, condições portuárias/costeiras e decisões de segurança de uma embarcação ou tarefa específica.

## Triagem qualitativa de riscos

| Processo | Possível consequência | Plausibilidade | Confiança |
|---|---|---|---|
| Deriva de objectos/equipamentos flutuantes | Deslocamento de bóias, equipamento ou artes flutuantes | Plausível no cenário; não quantificada | Moderada no vector modelado; baixa na trajectória real sem vento/leeway e validação |
| Exposição às ondas em operação offshore | O estado de agitação pode condicionar uma tarefa | Hs de 1,32 m no tempo válido; persistência não estimada | Moderada para estimativa offshore; baixa para segurança específica |
| Condições portuárias e costeiras | Correntes, rebentação, canais e abrigo locais podem diferir da grelha global | Não avaliada neste estudo | Baixa, sem observações locais e com resolução global |

## Parecer operacional

Para o sector offshore representado, a configuração justifica atenção à potencial deriva de objectos/equipamentos flutuantes e verificação cruzada das condições antes de operações offshore. O vector noroeste deve ser tratado como referência do campo modelado, não como trajectória de deriva.

## Recomendações

1. Utilizar estes resultados apenas como informação complementar de situação do mar, sempre acompanhados da data/hora válida, área, fonte, resolução e limitações.
2. Antes de operações no mar, consultar previsões e avisos oficiais, observações locais e critérios operacionais próprios da embarcação e da tarefa.
3. Para operações com objectos flutuantes, não estimar trajectórias sem vento observado, parâmetros de leeway, características do objecto e validação com drifters.
4. Para aplicações portuárias e costeiras, obter observações locais e considerar modelação hidrodinâmica/ondulatória de maior resolução.

**Este sistema académico não emite avisos oficiais, não declara condições seguras/inseguras e não fornece autorização go/no-go.**

## Utilizadores e aplicações

- **Autoridades marítimas e gestores portuários:** contextualização do estado offshore e pedido de informação complementar.
- **Operadores offshore:** preparação da monitorização meteo-oceanográfica antes de tarefas.
- **Equipas de resposta à poluição marinha:** enquadramento direccional inicial do transporte superficial, não trajectórias de derrame.
- **Gestores ambientais e equipas científicas:** planeamento de campanhas, bóias e drifters.
- **Comunidades de pesca artesanal:** contextualização educativa; não usar para decidir a segurança de pequenas embarcações.

## Observações adicionais e validação

Para melhorar a confiança: ADCP para correntes e perfis verticais; bóia ondógrafo para Hs, período e direcção; drifters para trajectórias; marégrafo para maré; vento observado para deriva/leeway; e batimetria de maior resolução em áreas portuárias/costeiras.

Indicadores de desempenho: disponibilidade dos dados, latência de actualização, percentagem de valores válidos, viés, MAE, RMSE, erro vectorial, erro angular circular e feedback documentado dos utilizadores.

## Quando rever este parecer

Rever após novos ciclos com alterações materiais, observações locais contraditórias, avisos oficiais de tempo severo, falhas ou alterações de metadados, ou informação específica sobre a operação.

**Estado da implementação:** descarga manual e processamento em Python. Aquisição programática, agendamento e actualização automática do website são melhorias propostas, ainda não implementadas.
