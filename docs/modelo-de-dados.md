# Modelo de dados — Etapas 2 a 5

O banco de dados é a fonte única da verdade do sistema. O schema foi definido
com PostgreSQL e Drizzle ORM, usando UUIDs para as entidades principais,
timestamps com fuso horário para eventos e `date` para datas de calendário.

## Entidades principais

### `users`

Usuários autenticados da aplicação.

- identidade externa (`auth_subject`);
- email e nome de exibição;
- perfil `admin` ou `employee`;
- status ativo/inativo;
- timestamps.

### `customers`

Cadastro único de clientes.

- razão/nome legal e nome comercial;
- documento, email e telefone;
- início do relacionamento;
- status;
- observações comerciais.

Não armazena manualmente faturamento, frequência ou quantidade de pedidos.
Esses valores deverão ser calculados a partir do histórico.

O backend expõe essas informações como métricas derivadas, sem duplicá-las no
cadastro:

- quantidade de projetos;
- quantidade total de orçamentos;
- quantidade de orçamentos aceitos;
- total sugerido dos itens orçados;
- total finalizado dos itens com preço final;
- data do orçamento mais recente.

Clientes são desativados por mudança de status. A exclusão física permanece
impedida por `restrict` quando houver projetos ou orçamentos dependentes.

### `products`

Catálogo de produtos e defaults de fabricação.

- SKU;
- nome e descrição;
- material, espessura, acabamento e complexidade padrão;
- custo unitário padrão;
- status ativo/inativo.

O SKU é único. Produtos podem ser desativados para não aparecerem no catálogo
operacional sem perder a referência histórica que será usada pelos itens de
orçamento.

Os valores usados em um orçamento serão copiados para o item do orçamento como
um snapshot, preservando o que realmente foi orçado mesmo que o catálogo mude.

### `projects`

Contexto específico de um trabalho de um cliente.

- cliente;
- nome e descrição;
- prazo solicitado;
- nível de urgência;
- endereço de entrega.

O backend só cria ou transfere um projeto para clientes ativos. A resposta da
API inclui uma referência resumida do cliente para evitar uma segunda consulta
na tela de seleção.

### `quotes`

Cabeçalho do orçamento.

- número único;
- cliente, projeto e usuário criador;
- status do ciclo de vida;
- situação de pagamento;
- vencimento e pagamento;
- moeda e observações do cliente.

Os campos de pagamento permitem calcular futuramente atrasos com dados
confirmados, sem transformar um indicador derivado em campo manual.

### `quote_items`

Itens e características efetivamente informados no orçamento.

- produto opcional do catálogo;
- descrição;
- quantidade;
- material;
- espessura e dimensões;
- acabamento e complexidade;
- custo unitário;
- preço unitário sugerido;
- preço unitário final.

### `ml_models`

Registro de modelos treinados.

- tipo do modelo;
- versão;
- status candidato/promovido/retirado/rejeitado;
- caminho do artefato;
- definição das features;
- métricas;
- datas de treinamento e promoção;
- usuário responsável pelo registro.

### `pricing_predictions`

Cada previsão gerada pelo modelo.

- orçamento e modelo utilizados;
- preço sugerido;
- limite inferior e superior;
- pontuação e método de confiança, quando aplicável;
- features relevantes;
- snapshot das entradas;
- data da previsão.

O snapshot permite auditar a previsão mesmo se o cadastro do cliente ou produto
mudar posteriormente.

### `pricing_decisions`

Decisão final do proprietário.

- orçamento e previsão relacionados;
- usuário que decidiu;
- decisão aceita ou ajustada;
- preço sugerido;
- preço final;
- diferença;
- comentário original;
- data da decisão.

Cada orçamento possui no máximo uma decisão final registrada nesta primeira
versão.

### `price_reasons` e `decision_reason_links`

Catálogo de motivos estruturados e relacionamento muitos-para-muitos com as
decisões.

O texto livre permanece em `pricing_decisions.owner_comment`. As categorias
estruturadas poderão ser informadas ou posteriormente classificadas sem
substituir o texto original.

### `audit_log`

Registro de ações relevantes.

- usuário responsável, quando houver;
- ação;
- tipo e identificador da entidade;
- identificador da requisição;
- metadata;
- data.

## Relacionamentos

```text
users ───────< quotes
users ───────< pricing_decisions
users ───────< ml_models
users ───────< audit_log

customers ──< projects ──< quotes ──< quote_items
customers ────────────────────────< quotes

quotes ──────< pricing_predictions >──── ml_models
quotes ──────1 pricing_decisions
pricing_decisions >──── price_reasons
```

## Integridade e desempenho

- Clientes não podem ser excluídos enquanto houver projetos ou orçamentos
  dependentes.
- Itens são removidos junto com o orçamento.
- Modelos usados por previsões não podem ser removidos.
- Motivos usados por decisões não podem ser removidos; podem ser inativados.
- Existem índices para cliente, status, datas, modelos, previsões e auditoria.
- Valores monetários usam `numeric` com precisão definida, evitando `float`
  para armazenamento financeiro.
- As tabelas possuem timestamps para auditoria e ordenação temporal.

## Fora do schema desta etapa

Foram deixados para etapas posteriores:

- tabelas de importação e validação de CSV/planilhas;
- interpretação persistida dos comentários;
- views ou consultas agregadas de dashboard além das métricas cadastrais
  calculadas sob demanda;
- tabelas específicas de OCR;
- métricas materializadas de desempenho;
- tabelas de sessões do provedor de autenticação escolhido.

Esses itens serão adicionados quando os fluxos correspondentes e seus contratos
de API forem definidos.
