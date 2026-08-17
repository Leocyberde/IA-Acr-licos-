# Sistema de IA de Precificação para Empresa de Acrílicos

## 1. Objetivo deste documento

Este documento define a arquitetura inicial, os limites de responsabilidade e a
ordem de construção do sistema de precificação. Ele é a referência antes da
criação do banco de dados e da implementação do núcleo da aplicação.

O sistema deve sugerir preços com base em dados históricos, mas a decisão final
continua pertencendo ao proprietário. O sistema também deve continuar
funcionando para cadastro, orçamento e decisão mesmo quando o n8n ou qualquer
serviço externo de IA estiver indisponível.

## 2. Princípios arquiteturais

1. **Banco antes de Machine Learning:** sem dados confiáveis, não existe
   previsão confiável.
2. **Fonte única da verdade:** o PostgreSQL armazena o estado oficial do
   negócio.
3. **Regras no backend:** validações, cálculo de derivados, autorização e regras
   de preço pertencem ao FastAPI e aos seus serviços.
4. **Humano no controle:** o modelo sugere; o proprietário aceita ou altera.
5. **Aprendizado auditável:** toda previsão registra modelo, versão, entradas
   relevantes e decisão final.
6. **Automação desacoplada:** o n8n pode iniciar tarefas e integrações, mas não
   pode ser necessário para o fluxo principal.
7. **Privacidade por padrão:** enviar a serviços externos somente os dados
   necessários e anonimizados sempre que possível.
8. **Mudanças reversíveis:** modelos, workflows e alterações de banco devem ter
   versionamento, backup e rollback.

## 3. Componentes e responsabilidades

### 3.1 Frontend web

Responsável por:

- autenticação da pessoa usuária;
- cadastro e seleção de clientes;
- cadastro de produtos e características do projeto;
- criação e acompanhamento de orçamentos;
- apresentação da sugestão, faixa e indicadores explicáveis;
- registro da decisão final e do motivo opcional;
- dashboard, qualidade dos dados e monitoramento;
- confirmação humana em importações e, futuramente, OCR.

O frontend não calcula regras críticas de preço. Ele apresenta resultados
produzidos pela API e envia comandos validados pelo backend.

### 3.2 FastAPI

Responsável por:

- API HTTP;
- autenticação e autorização;
- perfis de administrador e funcionário;
- validação de entrada e saída;
- serviços de clientes, produtos, projetos e orçamentos;
- cálculo de características derivadas;
- orquestração da previsão;
- persistência transacional;
- auditoria, logs e tratamento de erros;
- endpoints protegidos para integrações;
- health checks e informações operacionais não sensíveis.

As rotas devem permanecer finas. A lógica de negócio deve ficar em serviços
testáveis e independentes da camada HTTP.

### 3.3 PostgreSQL

Responsável por armazenar:

- usuários e perfis;
- clientes;
- produtos, materiais e acabamentos;
- projetos e itens de orçamento;
- orçamentos e decisões;
- comentários originais e interpretações;
- versões de modelos e métricas;
- auditoria;
- registros de importação e origem dos dados.

Características derivadas, como faturamento acumulado e quantidade de pedidos,
devem ser calculadas a partir do histórico ou de projeções controladas. Caso
uma projeção seja criada por desempenho, ela deve ter estratégia de atualização
e origem documentadas.

### 3.4 Serviço de Machine Learning

Responsável por:

- preparação reproduzível dos dados;
- criação de features disponíveis no momento da decisão;
- treinamento e avaliação;
- geração da previsão;
- cálculo de faixa e indicadores de confiança explicáveis;
- registro da versão do modelo e das métricas;
- comparação com o modelo atualmente promovido.

Na primeira versão, a inferência deve ser leve e executada junto ao backend ou
como módulo Python do serviço de previsão. Não será criado um microserviço
adicional sem necessidade comprovada.

O treinamento não deve ocorrer a cada orçamento e não deve promover um modelo
automaticamente sem passar pelos critérios definidos.

### 3.5 Classificação de comentários

Responsável por transformar comentários livres em categorias estruturadas,
preservando sempre:

- texto original;
- resultado da interpretação;
- versão do interpretador;
- confiança;
- confirmação ou correção humana, quando existir.

Inicialmente, esse componente pode ser assistido por uma IA externa ou por um
classificador autorizado. A arquitetura deve permitir a substituição posterior
por um modelo local sem alterar o fluxo de orçamento.

### 3.6 n8n

Responsável somente por automação e orquestração, por exemplo:

- importação assistida de CSV ou planilhas;
- normalização e encaminhamento de dados;
- alertas e relatórios;
- acionamento controlado de tarefas de classificação;
- agendamento de treinamento ou coleta de métricas;
- futura orquestração de OCR.

O n8n não será responsável por:

- autenticação principal;
- cadastro de clientes;
- regras de preço;
- cálculo da previsão;
- treinamento ou avaliação do modelo;
- persistência principal;
- promoção automática de modelos;
- aprovação humana de dados.

As integrações do n8n devem preferir endpoints protegidos do FastAPI. Acesso
direto ao PostgreSQL será excepcional, com permissões mínimas e, para análise,
preferencialmente somente leitura.

## 4. Implantação na VPS de 1 GB / 1 vCPU

### Componentes que podem rodar na VPS

- frontend servido como arquivos estáticos;
- FastAPI;
- PostgreSQL;
- modelo já treinado para inferência;
- reverse proxy com HTTPS;
- rotinas pequenas de backup e monitoramento.

### Componentes que devem evitar uso contínuo da VPS

- treinamento pesado;
- experimentos com muitos modelos;
- processamento de grandes arquivos;
- modelos de linguagem grandes;
- OCR ou visão computacional intensiva;
- n8n antes de existir uma automação concreta que justifique o consumo.

### Estratégia de memória e CPU

1. Começar sem n8n no caminho crítico.
2. Usar consultas indexadas e paginação desde o início.
3. Carregar apenas o modelo promovido para inferência.
4. Executar treinamento fora da VPS quando o volume crescer.
5. Manter tarefas periódicas pequenas e controladas.
6. Medir consumo real antes e depois de instalar qualquer componente adicional.
7. Definir limites de tamanho e formato para importações.

Se o n8n for introduzido, ele deverá ser um componente independente, com
possibilidade de ser parado ou removido sem interromper o frontend, o FastAPI,
o PostgreSQL ou a previsão.

## 5. Fluxo principal do orçamento

```text
Usuário autenticado
        |
        v
Seleciona ou cadastra cliente
        |
        v
Informa dados específicos do projeto
        |
        v
FastAPI recupera histórico e calcula derivados
        |
        v
Serviço de previsão gera sugestão, faixa e explicações
        |
        v
Proprietário aceita ou altera o preço
        |
        v
FastAPI grava sugestão, preço final, diferença,
usuário, data, modelo e motivo opcional
        |
        v
Dados confirmados entram no próximo ciclo de avaliação
```

Nenhum passo desse fluxo depende do n8n ou de uma IA externa.

## 6. Fluxos auxiliares

### Importação de histórico

```text
Arquivo CSV/planilha
        |
        v
Validação e normalização
        |
        v
Relatório de duplicidades e inconsistências
        |
        v
Conferência humana
        |
        v
FastAPI grava somente dados confirmados
```

O n8n poderá participar da validação e do encaminhamento quando essa
automação for implementada, mas não poderá gravar dados suspeitos
automaticamente.

### Classificação de comentário

```text
Orçamento salvo com comentário
        |
        v
Processamento assíncrono opcional
        |
        v
Categorias, confiança e versão do interpretador
        |
        v
Resultado armazenado sem substituir o texto original
```

Se o processamento estiver indisponível, o orçamento continua válido e o
comentário permanece aguardando processamento.

### Treinamento e promoção

```text
Dados confirmados
        |
        v
Dataset versionado e validado
        |
        v
Treino e avaliação temporal
        |
        v
Comparação com modelo promovido
        |
        +--> não aprovado: manter modelo atual
        |
        +--> aprovado: registrar e promover nova versão
```

O n8n poderá iniciar esse processo no futuro, mas a decisão de promoção
continua pertencendo aos critérios implementados no projeto.

## 7. Segurança, auditoria e continuidade

- Configurações e segredos ficam em variáveis de ambiente.
- Credenciais nunca são gravadas no código ou em workflows.
- Usuários terão perfis com permissões mínimas.
- Endpoints de integração terão autenticação própria e escopo limitado.
- Ações relevantes registrarão usuário, data, origem e resultado.
- O comentário original nunca será substituído por uma interpretação.
- Backups do PostgreSQL serão independentes do n8n.
- Antes de mudanças em produção haverá backup e migração versionada.
- A aplicação tratará indisponibilidade do n8n como falha de uma automação
  secundária, não como falha do sistema principal.
- Dados enviados a serviços externos serão minimizados e anonimizados sempre
  que possível.

## 8. Estratégia de autenticação

O sistema precisa separar claramente:

- identidade da pessoa usuária;
- perfil e permissões dentro da empresa;
- auditoria de cada decisão.

A implementação deverá usar um provedor de autenticação gerenciado, em vez de
criar autenticação local com senhas armazenadas pela aplicação. Os perfis de
administrador e funcionário serão mantidos como autorização do domínio,
associados ao identificador do usuário autenticado.

A escolha e a implementação detalhada do provedor ficam para a Etapa 3,
quando os endpoints e as políticas de acesso forem definidos.

## 9. Ordem planejada de construção

| Etapa | Resultado principal | Pode depender do n8n? |
|---|---|---|
| 1 | Arquitetura e planejamento | Não |
| 2 | Modelo PostgreSQL | Não |
| 3 | FastAPI, autenticação e autorização | Não |
| 4 | Clientes e dados derivados | Não |
| 5 | Produtos e projetos | Não |
| 6 | Orçamentos e decisões | Não |
| 7 | Importação e qualidade dos dados | Opcional, como auxiliar |
| 8 | Primeiro pipeline de ML | Não |
| 9 | Serviço de previsão | Não |
| 10 | Comentários e interpretação | Opcional, como auxiliar |
| 11 | Independência da IA externa | Não |
| 12 | Retreinamento e versionamento | Opcional, como agendador |
| 13 | Dashboard e monitoramento | Não |
| 14 | OCR com conferência humana | Opcional, como orquestrador |
| 15 | Segurança, backup e VPS | Não |
| 16 | Validação final | Não |

Cada etapa terá objetivo, decisões técnicas, implementação, testes e critérios
de aceitação próprios.

## 10. Critérios para considerar a Etapa 1 concluída

A Etapa 1 está concluída quando:

- a responsabilidade de cada componente está documentada;
- o fluxo principal funciona conceitualmente sem n8n;
- o plano é compatível com a VPS limitada;
- os limites do n8n estão explícitos;
- a estratégia de dados, segurança, auditoria e rollback está definida;
- a ordem das próximas etapas está aprovada;
- nenhuma decisão futura depende de começar pelo Machine Learning.

## 11. Decisões que ficam para etapas posteriores

A Etapa 1 não fixa prematuramente:

- todas as tabelas e colunas do banco;
- os campos finais do orçamento;
- o algoritmo de ML;
- a definição estatística final da aderência de 85%;
- o fornecedor de IA para classificação;
- a instalação do n8n;
- o desenho visual definitivo;
- a estratégia de OCR.

Essas decisões serão tomadas quando houver dados, contratos e critérios
específicos para avaliá-las.
