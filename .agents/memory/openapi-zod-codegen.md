---
name: OpenAPI e Zod
description: Compatibilidade entre o contrato OpenAPI e o gerador Orval/Zod deste workspace.
---

O codegen atual do Orval gera `zod.int()` para schemas OpenAPI com `type: integer`,
mas a versão Zod usada pelo workspace não expõe esse método. Para contratos que
precisam de números inteiros, a validação de inteireza deve permanecer no FastAPI
e o schema OpenAPI deve usar `type: number` para manter o codegen compatível.

**Why:** A primeira regeneração após adicionar métricas e paginação falhou no
typecheck das bibliotecas geradas, embora o contrato e o backend estivessem
semanticamente corretos.

**How to apply:** Depois de qualquer alteração no OpenAPI, execute o codegen e o
typecheck completo; evite reintroduzir `type: integer` até a versão do Zod ou do
gerador ser atualizada e validada.