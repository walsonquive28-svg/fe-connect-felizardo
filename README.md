# Fe Connect
## rotas para painels
http://localhost:5173/painel/aluno
http://localhost:5173/painel/admin
http://localhost:5173/painel/produtor

Página inicial em React, TypeScript, CSS puro e Vite.

## Como correr

Requer Node.js 20.19+ ou 22.12+.

```bash
npm install
npm run dev
```

Abra http://localhost:5173. Para gerar a versão final: `npm run build` (pasta `dist/`).

## Onde alterar

- `src/data.ts`: categorias, cursos e contacto (são exemplos)
- `src/App.tsx`: textos das secções
- `src/index.css`: cores e tipos de letra
- `src/components/Logotipo.tsx`: logotipo
- `src/components/PaginaCadastro.tsx`, `src/components/PaginaEntrar.tsx`, `src/components/PaginaRecuperarSenha.tsx` e `src/components/PaginaCallbackAuth.tsx`: cadastro/login com Google ou e-mail, confirmação e recuperação de senha
- `src/components/PaginaMarketplace.tsx`: marketplace lê produtos publicados do Supabase quando configurado; sem `.env.local`, usa exemplos demonstrativos.
- `src/components/painel/`: três painéis: `/painel/aluno`, `/painel/produtor` e `/painel/admin` (`/painel` valida o utilizador no Supabase, lê o perfil em `profiles` e encaminha para o painel correspondente). O papel de administrador vem apenas de `app_metadata.role`; RLS continua a proteger as operações. Sem `.env.local`, `npm run dev` abre-os em modo de demonstração.
- `src/lib/catalogo.ts`: acesso à API REST do Supabase para produtos, categorias e inscrições, sempre sujeito a RLS.
- `src/components/painel/CursosProdutor.tsx` e `src/components/painel/RevisaoProdutos.tsx`: gestão e revisão de produtos. Produtores submetem cursos/formações; administradores aprovam ou rejeitam produtos, não contas.
- O painel do produtor tem atalho para o marketplace, área de membros com inscrições ativas, alternância de tipo de conta nas Definições e fecho do formulário de produto. O progresso das aulas e as dúvidas ainda não são registados; a Carteira informa que saldo/extrato dependem da integração de pagamentos.
- Sem Supabase configurado, os painéis usam dados demonstrativos de `src/dadosPainel.ts`. O editor da página inicial (`src/conteudoSite.ts`) continua a guardar alterações apenas no navegador.

### Tornar uma conta administrador

No SQL Editor do Supabase, com o seu e-mail; depois termine a sessão e entre de novo:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'seu-email@exemplo.com';
```

O perfil comprador/produtor é uma escolha da conta: produtores podem gerir os próprios produtos, que ficam em revisão antes de serem publicados. A permissão de administrador é separada e nunca deve vir de `user_metadata`.

## Copilot

- `.github/agents/supabase-engineer.agent.md`: agente para implementar e rever bancos de dados em Node.js e Supabase, políticas RLS e autenticação com Supabase Auth, Google OAuth e Resend.
- `.github/skills/node-database/SKILL.md`: skill para implementar e rever persistência e acesso a banco de dados em backends Node.js, incluindo migrations, autorização e segurança.
- `.github/skills/frontend-pages/SKILL.md`: skill para criar e rever páginas frontend acessíveis e responsivas, seguindo os padrões do projeto.
- `.github/copilot-instructions.md`: instruções de workspace para o Copilot.

## Configuração do Supabase Auth

1. [Crie um projeto Supabase](https://supabase.com/dashboard/projects).
2. No projeto, abra **Project Settings → API Keys** e copie a **Project URL** e a **Publishable key**. Nunca use a chave `service_role` no frontend.
3. Crie `.env.local` na raiz do projeto usando [.env.example](./.env.example) como modelo:

   ```env
   VITE_SUPABASE_URL=https://SEU_PROJECT_ID.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_PUBLICA
   ```

4. Em **Authentication → URL Configuration**, defina `http://localhost:5173` como **Site URL** e permita os redirecionamentos `http://localhost:5173/auth/callback` e `http://localhost:5173/auth/callback?flow=recovery`.
5. Em **Authentication → Sign In / Providers**, habilite **Email** e confirme os endereços de e-mail. Habilite também **Google** e configure o OAuth Client ID e Client Secret criados no Google Cloud. No Google Cloud, use `https://SEU_PROJECT_ID.supabase.co/auth/v1/callback` como URI de redirecionamento autorizada.
6. Para produção, configure a URL real do site. Para enviar confirmação de e-mail e recuperação de senha através do Resend, verifique um domínio no Resend e configure o SMTP em **Authentication → Settings → SMTP Settings** no Supabase:

   - Host: `smtp.resend.com`
   - Porta: `465` (TLS) ou `587` (STARTTLS)
   - Utilizador: `resend`
   - Senha: uma API key do Resend, inserida apenas no painel do Supabase
   - Remetente: um endereço do domínio verificado no Resend

   Não coloque a API key no `.env.local`, no código frontend ou nesta conversa. A recuperação de contas Google é feita pelo próprio [Google](https://accounts.google.com/signin/recovery); a página de recuperação da Fé Connect redefine senhas de contas por e-mail.
7. Reinicie o servidor de desenvolvimento após salvar `.env.local`.

Mesmo o login Google precisa da URL e da chave pública do Supabase: o Supabase gerencia a sessão e a troca segura com o Google. Nunca coloque o Google Client Secret ou a chave `service_role` no frontend.

Se o login apresentar `Unsupported provider: provider is not enabled`, o provedor Google ainda não está ativado no projeto Supabase. Ative-o em **Authentication → Sign In / Providers → Google**, configure as credenciais OAuth do Google Cloud e confirme que a URI de callback do Supabase está autorizada no Google Cloud. A aplicação não consegue ativar um provedor externo usando apenas a chave pública.

O código usa o provedor Google do Supabase e não precisa do Client ID/Client Secret no `.env.local`; essas credenciais pertencem à configuração do provedor no painel Supabase. A configuração externa e o teste real de OAuth não podem ser confirmados apenas pelo código.

Quando a confirmação de e-mail está ativa, o Supabase não cria uma sessão até o utilizador confirmar o link; por isso, o cadastro mostra a instrução para verificar o e-mail. Ao confirmar, o callback encaminha automaticamente para `/painel`, que redireciona para o painel correspondente ao perfil. Se o Supabase devolver uma sessão já no cadastro, a aplicação encaminha diretamente para `/painel`.

Links úteis: [criar projeto](https://supabase.com/dashboard/projects), [configurar chaves da API](https://supabase.com/docs/guides/getting-started/api-keys), [autenticação por senha e e-mail](https://supabase.com/docs/guides/auth/passwords), [login Google](https://supabase.com/docs/guides/auth/social-login/auth-google) e [URLs de redirecionamento](https://supabase.com/docs/guides/auth/redirect-urls).

## Banco de dados e API

- As migrations versionadas em `supabase/migrations/` definem perfis, categorias iniciais, cursos/formações, módulos, aulas e inscrições, com RLS e revisão de produtos por administrador.
- Cursos e formações usam MZN. A inscrição automática está disponível apenas para produtos gratuitos; pagamentos e reprodução de vídeo ainda não estão integrados. O painel administrativo já permite iniciar upload directo para o Mux e acompanhar o estado do processamento depois da configuração das Edge Functions.
- A API REST é fornecida pelo Supabase e pode ser consumida com `@supabase/supabase-js`. As políticas RLS continuam a ser a autorização efetiva; esconder uma página ou botão não protege os dados.
- A configuração CLI fica em `supabase/config.toml`. A URL e a chave `publishable` ficam em `.env.local`, ignorado pelo Git. Nunca coloque a senha do banco, a chave `service_role` ou segredos OAuth em variáveis `VITE_*`.
- Para ligar o CLI ao projeto (uma vez) e aplicar migrations pendentes, execute na raiz do projeto:

  ```bash
  npx supabase login
  npx supabase link --project-ref dbugaoxalsesnbiurzev
  npx supabase db push
  ```

  O projeto já foi ligado e, na última verificação comunicada, as três migrations anteriores estavam sincronizadas entre local e remoto. A migration `20261206000003_producer_members.sql` acrescenta uma listagem segura de membros; `20261206000004_reload_postgrest_schema.sql` solicita a atualização do cache da API. Execute `npx supabase db push` para aplicá-las. O comando `link` pode pedir a senha do banco no terminal; insira-a apenas no prompt seguro.
- Configure Email e Google em **Authentication → Sign In / Providers** e os URLs permitidos em **Authentication → URL Configuration**. A configuração externa deve ser validada no painel e num teste OAuth real.
- O Resend pode enviar os e-mails de autenticação do Supabase via SMTP, conforme a configuração acima; o Supabase continua a gerir identidade, tokens e sessões. E-mails de negócio (por exemplo, notificações de vendas) ainda não estão implementados: exigem uma função de servidor e a definição dos eventos que devem enviar mensagens. Nunca use uma API key Resend no frontend.
- Para tornar uma conta administradora, crie primeiro a conta normalmente e depois atribua `app_metadata.role = admin` por um meio confiável. Nunca use `user_metadata` para conceder privilégios; a sessão precisa ser renovada após a alteração.
- As tabelas de módulos e aulas já existiam; a migration `20261206000005_mux_video_assets.sql` acrescenta um registo único de vídeo por aula, visível apenas a administradores. O painel administrativo cria uploads directos para o Mux; o browser não recebe credenciais da API Mux.
- As palavras-passe são geridas pelo Supabase Auth; a aplicação não armazena hashes Argon2 nem deve duplicar o armazenamento de credenciais. A autenticação por e-mail/Google e a recuperação usam os fluxos do Supabase.
- As Edge Functions `mux-upload` e `mux-webhook` validam, respectivamente, o utilizador administrador no `app_metadata.role` e a assinatura do webhook. O upload cria assets com playback assinado; a reprodução protegida ainda exige uma futura função para emitir tokens de playback. Para o webhook, crie o endpoint no Mux para `https://<project-ref>.supabase.co/functions/v1/mux-webhook`, subscreva `video.upload.asset_created`, `video.asset.ready`, `video.asset.errored` e `video.upload.cancelled`, e guarde o segredo de assinatura como `MUX_WEBHOOK_SECRET` nos Secrets das Edge Functions. `MUX_TOKEN_ID` e `MUX_TOKEN_SECRET` também devem permanecer apenas nos Secrets do Supabase. Para notificações de negócio por Resend, primeiro é necessário definir os eventos e implementar a função de servidor correspondente.
- Para aplicar e publicar a integração Mux, execute `npx supabase db push`, `npx supabase functions deploy mux-upload` e `npx supabase functions deploy mux-webhook`. A criação de upload e o processamento só podem ser validados depois de aplicar a migration, publicar as funções e configurar o webhook e o respectivo secret.
- O saldo e o extrato do produtor ainda não podem ser apresentados como dados reais: não existem pagamentos nem uma tabela de transações. A conta pode mudar entre comprador e produtor nas Definições; produtos existentes permanecem associados ao produtor e voltam a ser geríveis quando a conta muda novamente para produtor.
