# encontrAI

**O que tá rolando na Baixada Santista agora, e se tá bombando ou vazio.**

App web (PWA) com a agenda de eventos e os *points* (praias, bares, quiosques, baladas) de Santos, São Vicente, Praia Grande e Guarujá. O diferencial é o **"Como tá?"**: quem está no lugar toca em 😌 Tranquilo, 🙂 Movimentado ou 🔥 Bombando, sem precisar de conta, e todo mundo vê o termômetro ao vivo antes de sair de casa.

🔗 **No ar:** [encontrai-omega.vercel.app](https://encontrai-omega.vercel.app) (MVP, ainda sem divulgação). O roteiro de publicação está em [LEIA-ME.md](LEIA-ME.md).

## Funcionalidades

- **Agenda e mapa**: eventos e points em lista e no mapa (Leaflet + OpenStreetMap), com filtro por cidade, categoria e perfil.
- **"Como tá?" ao vivo**: votação anônima por lugar. O status é a média das últimas 2 horas, com peso maior para os votos recentes. Cada aparelho vale 1 voto por lugar a cada 30 minutos, com limite por IP contra robôs.
- **Feito para o WhatsApp**: depois de votar, um botão manda a mensagem pronta para o grupo. "Pedir pra avisarem como tá" gera um link que abre direto nos botões de voto.
- **"Eu vou"**: confirmação de presença nos eventos, com contador.
- **Conteúdo da comunidade com moderação**: qualquer pessoa logada cria eventos e points. Os de usuários comuns entram numa fila de aprovação em `/admin`; os do admin já saem publicados. O admin também corrige a posição do pino no mapa arrastando.
- **Login** por e-mail (link mágico) ou Google.
- **PWA**: instalável na tela inicial, com ícones e imagem de compartilhamento (Open Graph) gerados por código.
- Páginas de **Privacidade** e **Termos**.

## Stack

| Camada | Tecnologia |
|---|---|
| Front + servidor | Next.js 16 (App Router, Server Actions), React 19, TypeScript |
| Estilo | Tailwind CSS 4 |
| Banco, login e arquivos | Supabase (Postgres, Auth, Storage) |
| Mapa | Leaflet + react-leaflet + OpenStreetMap (sem custo) |
| Hospedagem | Vercel (plano grátis) |

## Decisões técnicas que valem destacar

- **Segurança no banco, não só na tela.** Todas as tabelas têm Row Level Security. Regras como "só admin publica direto" e "o usuário só apaga o que criou" estão em políticas e *triggers* do Postgres ([`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql)), então valem mesmo se alguém chamar a API diretamente.
- **Voto calculado no banco.** As funções `cast_status_vote` e `live_status` aplicam a janela de 2 horas, o peso por recência e o limite por aparelho e por IP no próprio Postgres, numa única ida ao banco.
- **Contadores consistentes.** O número de "eu vou" é mantido por *trigger* (`sync_going_count`), sem contar linhas a cada página aberta.
- **Custo zero para começar.** Supabase grátis, Vercel grátis e mapa do OpenStreetMap, sem chave paga.

## Como rodar

Pré-requisitos: Node.js 20+ e um projeto gratuito no [Supabase](https://supabase.com).

```bash
npm install
cp .env.example .env.local   # preencha com as chaves do seu projeto Supabase
npm run dev                  # http://localhost:3000
```

No **SQL Editor** do Supabase, rode `supabase/migrations/0001_init.sql` e depois `supabase/seed.sql` (29 praias e pontos turísticos para começar).

O passo a passo completo (login com Google, virar administrador, deploy na Vercel e checklist antes de divulgar) está em **[LEIA-ME.md](LEIA-ME.md)**.

## Estrutura

| Caminho | O que é |
|---|---|
| `src/app/` | Telas, uma pasta por página (`mapa`, `evento/[id]`, `point/[id]`, `criar`, `admin`, `perfil`…) |
| `src/app/actions.ts` | Server Actions: criar evento ou point, votar, "eu vou", moderar |
| `src/components/` | Interface: cards, mapa, formulários, votação, compartilhamento |
| `src/lib/constants.ts` | Cidades, categorias e perfis. É aqui que se adicionam opções |
| `src/proxy.ts` | Mantém a sessão do Supabase ativa |
| `supabase/` | Esquema do banco, políticas de segurança, funções e dados iniciais |

## Próximos passos

- Configurar um SMTP próprio para os e-mails de login e um domínio.
- Cadastrar os primeiros 80 a 150 points e a agenda de fim de ano.
- Testes automatizados (o CI hoje roda lint, checagem de tipos e build).
