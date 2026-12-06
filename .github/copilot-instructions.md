# Instruções do workspace

Segue os padrões existentes neste projeto React, TypeScript, CSS e Vite. Inspeciona o código relevante antes de editar, faz alterações cirúrgicas e executa `npm run build` para validar alterações de código quando apropriado.

## Supabase e autenticação

Ao trabalhar com banco de dados ou autenticação:

- Inspeciona o esquema, migrations, dependências e uso atual do Supabase antes de implementar.
- Prefere migrations versionadas e políticas RLS explícitas de menor privilégio; não abras acesso a dados privados nem desatives RLS para contornar erros.
- Mantém `service_role` e outras chaves secretas apenas no servidor; nunca as incluas no frontend, repositório ou logs.
- Trata Google como provedor OAuth e Resend como serviço de envio de e-mail; Supabase Auth continua responsável pela identidade e sessão.
- Revê callbacks, destinos de redirecionamento, sessões, recuperação segura de palavra-passe e tratamento de erros sem revelar se uma conta existe.
- Não inventes credenciais ou configurações externas. Identifica claramente o que exige configuração no painel do Supabase, Google ou Resend e o que não pode ser verificado apenas no código.
