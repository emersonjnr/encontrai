# encontrAI: guia para colocar no ar

Site/app (PWA) com eventos e points da Baixada Santista: Santos, São Vicente, Praia Grande e Guarujá.

**Custo para começar: R$ 0** (planos gratuitos da Vercel e do Supabase, mapa do OpenStreetMap).

---

## 1. Banco de dados (Supabase), uns 10 minutos

1. Entre em https://supabase.com/dashboard → **New project**.
   - Nome: `encontrai`
   - Region: **South America (São Paulo)** (fica mais rápido pra quem está aqui)
   - Anote a senha do banco num lugar seguro.
2. No menu da esquerda: **SQL Editor** → **New query**.
   - Abra o arquivo `supabase/migrations/0001_init.sql`, copie **tudo**, cole e clique em **Run**. Tem que aparecer "Success".
   - Nova query: cole o conteúdo de `supabase/seed.sql` e clique em **Run**. Isso cadastra 29 praias e pontos turísticos.
3. **Project Settings → API Keys**. Você vai precisar de:
   - a **Project URL** (algo como `https://abcd.supabase.co`, que também aparece em Settings → Data API)
   - a **Publishable key** (`sb_publishable_...`)
   - a **Secret key** (`sb_secret_...`). ⚠️ Essa é secreta: nunca mande pra ninguém nem coloque no código.

## 2. Rodar no seu computador

1. Na pasta do projeto, crie um arquivo chamado `.env.local` (copie o `.env.example`) e preencha com as chaves do passo anterior.
2. No terminal:
   ```
   npm install
   npm run dev
   ```
3. Abra http://localhost:3000

## 3. Login

### Por e-mail (já funciona)
Em **Authentication → URL Configuration**:
- **Site URL**: `http://localhost:3000` (depois do deploy, troque pelo endereço da Vercel)
- **Redirect URLs**: adicione `http://localhost:3000/**` e, depois do deploy, `https://SEU-SITE.vercel.app/**`

> ⚠️ O e-mail padrão do Supabase só manda **poucos e-mails por hora**. Antes de divulgar, configure um SMTP
> próprio em **Authentication → Emails → SMTP Settings**. O [Resend](https://resend.com) tem plano gratuito
> (o envio sai de um domínio seu, então isso entra junto com a compra do domínio).

### Com Google (recomendado: é o que a maioria vai usar)
1. https://console.cloud.google.com → crie um projeto → **APIs e serviços → Tela de consentimento OAuth** (tipo Externo, preencha nome do app e e-mail).
2. **Credenciais → Criar credenciais → ID do cliente OAuth → Aplicativo da Web**.
   - **URIs de redirecionamento autorizados**: `https://SEU-PROJETO.supabase.co/auth/v1/callback`
3. Copie o **Client ID** e o **Client Secret**.
4. No Supabase: **Authentication → Sign In / Providers → Google** → ative e cole os dois.

## 4. Virar administrador (pra aprovar eventos)

1. Entre no app uma vez (com Google ou e-mail).
2. No Supabase, **SQL Editor**, rode (trocando o e-mail):
   ```sql
   update public.profiles set is_admin = true
   where id = (select id from auth.users where email = 'SEU_EMAIL_AQUI');
   ```
3. Saia e entre de novo no app. Vai aparecer **🛡️ Painel de moderação** na aba "Eu".

Como admin:
- Eventos e points que **você** cria já entram publicados.
- Os de outras pessoas caem na fila do `/admin` pra você aprovar ou recusar.
- Em cada point aparece **Editar**, onde dá pra arrastar o pino no mapa. **As coordenadas das praias que vieram no
  seed são aproximadas: vale passar o olho.**

## 5. Colocar no ar (Vercel)

**Opção A, via GitHub (recomendada):**
1. Crie um repositório no GitHub e suba esta pasta.
2. Em https://vercel.com/new importe o repositório.
3. Em **Environment Variables**, cadastre as mesmas variáveis do `.env.local`. Em `NEXT_PUBLIC_SITE_URL` coloque o
   endereço final (ex: `https://encontrai.vercel.app`).
4. **Deploy**.

**Opção B, direto do computador:** `npx vercel` no terminal e siga as perguntas. Depois cadastre as variáveis no
painel da Vercel e rode `npx vercel --prod`.

Depois do deploy, **volte no Supabase** (passo 3) e adicione o endereço da Vercel em Site URL e Redirect URLs.

### Domínio próprio (opcional, ~R$ 40/ano)
O endereço `algumacoisa.vercel.app` funciona de graça. Quando quiser um `.com.br`, compre no https://registro.br e
ligue na Vercel em **Settings → Domains**.

## 6. Antes de divulgar (checklist)

- [ ] Preencher o e-mail de contato: variável `NEXT_PUBLIC_CONTACT_EMAIL` (aparece em Privacidade e Termos)
- [ ] Revisar os textos de `/privacidade` e `/termos`
- [ ] SMTP próprio configurado (ou login só com Google)
- [ ] Cadastrar uns 80 a 150 points (bares, quiosques, baladas) e os eventos de Natal e Réveillon
- [ ] Testar no celular: abrir o site → menu do navegador → **"Adicionar à tela inicial"** (vira um app)

---

## Como funciona o "Como tá?"

- Em qualquer point (e em eventos, de 2h antes até 2h depois), quem está lá toca em 😌 Tranquilo, 🙂 Movimentado
  ou 🔥 Bombando. **Não precisa de conta.**
- O status mostrado é a média das últimas 2 horas, e votos recentes pesam mais.
- Cada aparelho conta 1 voto por lugar a cada 30 min (se votar de novo, atualiza). Também há limite por IP contra robôs.
- Depois de votar, aparece o botão **"Avisar no grupo do WhatsApp"**, que já manda a mensagem pronta com o link.
- Na página de cada evento/point, **"Pedir pra avisarem como tá"** manda no WhatsApp um link que abre direto nos
  botões de voto.

## Estrutura do código

| Pasta/arquivo | O que é |
|---|---|
| `supabase/migrations/0001_init.sql` | Tabelas, regras de segurança e funções do banco |
| `supabase/seed.sql` | Points iniciais |
| `src/app/` | Telas (cada pasta é uma página) |
| `src/app/actions.ts` | Ações do servidor: criar evento, votar, "eu vou", moderar |
| `src/components/` | Peças da interface (cards, mapa, formulários…) |
| `src/lib/constants.ts` | Cidades, categorias, perfis: **mude aqui** pra adicionar opções |
| `src/proxy.ts` | Mantém o login ativo |
