# Semijoias Manager

Catálogo público + painel administrativo para gestão de semijoias: produtos, estoque e vendas.

**Stack**: Next.js 16 · Supabase (Auth + Postgres + Storage) · Tailwind CSS · shadcn/ui

---

## Quick Start (desenvolvimento local)

### 1. Pré-requisitos

- Node.js ≥ 20.9 (recomendado: instalar via [nvm](https://github.com/nvm-sh/nvm))
- Conta no [Supabase](https://supabase.com) com projeto criado

### 2. Clonar e instalar

```bash
git clone <url-do-repo>
cd semijoias-manager
npm install
```

### 3. Configurar variáveis de ambiente

```bash
cp .env.local.example .env.local
```

Edite `.env.local` com as credenciais do seu projeto Supabase:
- `NEXT_PUBLIC_SUPABASE_URL` — Settings → API → Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Settings → API → anon/public key
- `NEXT_PUBLIC_WHATSAPP_NUMBER` — número da loja (ex: `5511999999999`)

### 4. Executar migrações no Supabase

Acesse **Supabase Dashboard → SQL Editor** e execute em ordem:

1. `supabase/migrations/001_initial_schema.sql` — tabelas, RLS e seed de categorias
2. `supabase/migrations/002_atomic_sale.sql` — função `register_sale()` para vendas atômicas
3. `supabase/migrations/003_storage_bucket.sql` — bucket `product-images` com políticas de acesso

### 5. Criar usuário admin

Supabase Dashboard → **Authentication → Users → Add User** (email + senha).

### 6. Rodar localmente

```bash
npm run dev
```

| URL | O que é |
|-----|---------|
| http://localhost:3000 | Catálogo público |
| http://localhost:3000/admin/login | Login do painel admin |
| http://localhost:3000/admin/dashboard | Dashboard (requer login) |

---

## Deploy (Vercel)

1. Crie um repositório no GitHub e faça push do código
2. Importe o repo no [Vercel](https://vercel.com)
3. Adicione as variáveis de ambiente no painel da Vercel (Settings → Environment Variables)
4. Deploy automático a cada push na branch `main`

---

## Scripts disponíveis

```bash
npm run dev        # Servidor de desenvolvimento (Turbopack)
npm run build      # Build de produção
npm run start      # Servidor de produção (após build)
npm run lint       # ESLint
npm run typecheck  # Verificação de tipos TypeScript
```

---

## Estrutura do projeto

Veja [ARCHITECTURE.md](ARCHITECTURE.md) para detalhes completos.
