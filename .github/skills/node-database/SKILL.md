---
name: node-database
description: Implement and review database access, schemas, migrations, and persistence in Node.js backends, including Supabase and SQL databases.
---

# Banco de dados em Node.js

Usa esta skill ao implementar ou rever persistência, consultas, migrations ou integração com banco de dados num serviço, API ou job Node.js. Segue a arquitetura e as dependências já existentes; não introduzas uma stack nova sem necessidade.

## Antes de alterar

1. Inspeciona os manifests, a estrutura do backend, a configuração de execução, as variáveis de ambiente, o esquema, as migrations e os testes relevantes.
2. Identifica o banco usado, o cliente ou ORM, o mecanismo de migrations e os limites entre servidor e frontend.
3. Se o repositório só tiver uma aplicação executada no navegador, não coloques acesso privilegiado, credenciais ou operações exclusivas do servidor no cliente. Explica a lacuna e confirma requisitos antes de criar uma arquitetura de backend que não esteja definida.
4. Não inventes credenciais, tabelas, regras de negócio, configurações externas ou políticas de acesso. Pede esclarecimento quando uma decisão puder expor dados ou alterar dados existentes.

## Implementação segura e consistente

- Reutiliza a biblioteca, os tipos, as convenções e os padrões de injeção/configuração existentes. Não mistures clientes ou ORMs sem uma necessidade concreta.
- Usa parâmetros vinculados ou APIs seguras do ORM para todas as entradas; nunca concatena valores externos em SQL.
- Valida e normaliza dados no servidor. Autentica e autoriza cada operação no servidor, sem confiar em papéis, permissões ou IDs de proprietário fornecidos pelo cliente.
- Mantém credenciais e chaves privilegiadas apenas no servidor, em variáveis de ambiente. Não as incluas no bundle frontend, em exemplos com valores reais, respostas de API ou logs.
- Cria migrations versionadas conforme o padrão do projeto. Preserva dados, adiciona constraints e índices justificados pelos acessos reais e pede confirmação antes de operações destrutivas.
- Usa transações para operações com várias escritas que precisem de atomicidade. Considera concorrência e restrições da base de dados sem simular garantias que ela não oferece.
- Para Supabase, avalia RLS em todas as tabelas acessíveis pela API, com políticas explícitas e de menor privilégio. Mantém a chave `service_role` no servidor e não desativa RLS para contornar falhas.
- Trata erros de banco de forma explícita e útil, sem devolver detalhes internos, SQL, credenciais ou dados sensíveis ao cliente.

## Verificação

- Atualiza ou adiciona testes focados para o comportamento novo, incluindo autorização e falhas relevantes.
- Executa os testes, lint, verificação de tipos e build aplicáveis ao backend; valida migrations sem aplicar alterações destrutivas a ambientes compartilhados.
- Indica claramente o que foi verificado localmente e o que depende de credenciais, serviços ou configuração externa.
