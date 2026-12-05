# Dados brutos e derivados

Não adicionar aqui credenciais, tokens, passwords, nem grandes ficheiros de dados sem confirmar a licença, dimensão e necessidade de publicação.

Recomenda-se manter os ficheiros originais localmente/na pasta de trabalho, conservar os metadados e publicar apenas os dados derivados/figuras estritamente necessários, com atribuição de fonte, data de acesso e documentação de processamento.

Estrutura recomendada quando os dados forem validados:

- `data/raw/era5/` — ficheiro original ERA5 (não versionar se for demasiado grande).
- `data/raw/copernicus/` — ficheiro original MFWAM (não versionar se for demasiado grande).
- `data/processed/` — tabelas reduzidas, derivadas e com metadados.
- `outputs/` — figuras de análise final.
