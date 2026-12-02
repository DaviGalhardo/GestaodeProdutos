# StockControl

Sistema full stack para controle de produtos, níveis de estoque e movimentações de entrada e saída, com dados persistidos no MariaDB do XAMPP e isolamento por usuário autenticado.

## Objetivo e público-alvo

O projeto reduz erros de controle manual e permite que pequenos negócios, equipes e estudantes acompanhem seus produtos, quantidades e histórico de estoque em um único painel.

## Tecnologias

- Backend: Node.js, TypeScript, Express 5, arquitetura MVC, Prisma ORM **7.10.0**, `@prisma/client` **7.10.0**, MariaDB (XAMPP), JWT, bcryptjs, Zod, dotenv e CORS.
- Frontend: React 19, JavaScript, Vite 7, Tailwind CSS **4.3.0** com `@tailwindcss/vite` **4.3.0**, React Router DOM, Axios e Lucide React.
- O Prisma e o Tailwind estão fixados sem `^` ou `~`, conforme a especificação.

## Funcionalidades

- Cadastro e login, hash de senha, JWT, recuperação da sessão e logout.
- Produtos: cadastro, lista, pesquisa por nome/SKU, filtro por categoria e situação, edição e exclusão com confirmação.
- Movimentações: registro de entradas e saídas com data e observação, histórico por usuário.
- Regra de saída validada no backend dentro de transação: saída maior que o saldo retorna HTTP 400 e não altera saldo nem histórico.
- Dashboard com totais vindos da API: produtos, unidades, estoque baixo/zerado, entradas/saídas e movimentações recentes.
- Proteção das rotas e dos registros por proprietário.
- Layout responsivo, estados de carregamento/erro/vazio e configuração do perfil.

## Estrutura

```text
backend/
  prisma/                 schema e migrations
  src/
    config/               conexão MariaDB/Prisma
    controllers/          adaptadores HTTP
    middlewares/          autenticação e erros
    routes/               rotas Express
    services/             validação e regras de negócio
    utils/                erros HTTP
frontend/
  src/
    components/           layout e rotas protegidas
    context/              autenticação
    lib/                  cliente Axios
    pages/                páginas React
    index.css             estilos e integração Tailwind v4
postman/                  coleção de demonstração
```

## Pré-requisitos

- Node.js compatível com Vite 7 (Node 20.19+ ou 22.12+ recomendado).
- XAMPP instalado, com MySQL/MariaDB habilitado.

## Instalação e execução

### Inicialização rápida no Windows

No XAMPP Control Panel, clique em **Start** na linha **MySQL** (o serviço inicia MariaDB). Na raiz do projeto, execute `start-local.ps1` no PowerShell. O script verifica a porta 3306, tenta criar a base `stockcontrol`, gera o Prisma Client, aplica a migration e inicia API e frontend. Se a conta `root` do XAMPP tiver senha, ajuste `DATABASE_URL` em `backend/.env`. Depois acesse `http://localhost:5173/register` para criar sua conta.

### 1. Banco e backend

```bash
cd backend
npm install
```

Copie `backend/.env.example` para `backend/.env`. A URL padrão considera XAMPP com usuário `root`, sem senha, em `localhost:3306`. Se você definiu senha para o usuário, atualize-a na URL (caracteres especiais devem ser codificados para URL). O segredo JWT deve ter pelo menos 32 caracteres aleatórios. Não publique o arquivo `.env`.

No XAMPP Control Panel, inicie **MySQL**. Crie o banco `stockcontrol` pelo phpMyAdmin (`http://localhost/phpmyadmin`) ou execute o arquivo `backend/prisma/create-xampp-database.sql` na aba SQL. O script `start-local.ps1` tenta criar essa base automaticamente quando encontra o cliente MySQL em `C:\xampp`.

Depois, dentro da pasta `backend`, execute (o inicializador já faz esses passos):

```bash
npm run db:generate
npm run db:deploy
npm run dev
```

A API fica em `http://localhost:3000`; verifique `GET /api/health`. Para desenvolvimento de schema, use `npm run db:migrate` e informe um nome para a migration quando solicitado.

### 2. Frontend React

Em outro terminal:

```bash
cd frontend
npm install
```

Copie `frontend/.env.example` para `frontend/.env` (a URL padrão é `http://localhost:3000/api`) e inicie:

```bash
npm run dev
```

Acesse `http://localhost:5173`. O frontend envia automaticamente o JWT no cabeçalho `Authorization: Bearer <token>`.

## Variáveis de ambiente

Backend (`backend/.env`):

| Variável | Descrição |
|---|---|
| `DATABASE_URL` | URL MariaDB/MySQL, padrão `mysql://root:@localhost:3306/stockcontrol` |
| `JWT_SECRET` | Segredo aleatório com no mínimo 32 caracteres |
| `JWT_EXPIRES_IN` | Validade do token, por exemplo `8h` |
| `PORT` | Porta HTTP da API |
| `FRONTEND_URL` | Origem do frontend; múltiplas origens podem ser separadas por vírgula |
| `NODE_ENV` | Ambiente (`development` ou `production`) |

Frontend (`frontend/.env`): `VITE_API_URL`, base da API incluindo `/api`.

## Banco de dados

- `User`: nome, e-mail único, hash da senha e data de cadastro.
- `Product`: dados cadastrais, preços, SKU único dentro da conta, saldo e mínimo; pertence a um usuário.
- `StockMovement`: tipo, quantidade, data, observação e relações com produto e usuário.
- Índices por proprietário/categoria, proprietário/nome e data de movimentação; exclusão de usuário e produto propaga conforme as relações definidas.

A configuração do Prisma 7 utiliza `prisma.config.ts`, o provider `mysql` e o adaptador oficial `@prisma/adapter-mariadb` 7.10.0. MariaDB é conectado pelo driver `mariadb`; a migration MySQL inicial está em `backend/prisma/migrations/20261127000000_init/`.

## Rotas da API

Todas as respostas de sucesso usam `{ "data": ... }`, salvo `GET /api/health`.

| Método | Caminho | Acesso | Descrição |
|---|---|---|---|
| POST | `/api/auth/register` | Público | Cadastra usuário e retorna JWT |
| POST | `/api/auth/login` | Público | Autentica e retorna JWT |
| GET | `/api/auth/me` | JWT | Retorna usuário da sessão |
| GET | `/api/products` | JWT | Lista produtos; aceita `search`, `category`, `status=low|out` |
| GET | `/api/products/categories` | JWT | Lista categorias da conta |
| GET | `/api/products/:id` | JWT | Consulta produto pertencente ao usuário |
| POST | `/api/products` | JWT | Cria produto |
| PUT | `/api/products/:id` | JWT | Atualiza produto próprio |
| DELETE | `/api/products/:id` | JWT | Exclui produto próprio |
| GET | `/api/movements` | JWT | Lista movimentações próprias; aceita `productId` |
| GET | `/api/movements/:id` | JWT | Consulta movimentação própria |
| POST | `/api/movements` | JWT | Registra entrada ou saída |
| GET | `/api/dashboard` | JWT | Retorna métricas da conta |

## Teste demonstrativo com Postman

Importe `postman/StockControl.postman_collection.json`. A coleção usa `baseUrl` (`http://localhost:3000/api`), `token`, `productId` e `movementProductId` como variáveis. Fluxo sugerido:

1. Registre uma conta e faça login; o teste da requisição salva o JWT na variável `token`.
2. Tente a rota privada sem token (limpe a variável ou use uma sessão sem autenticação): deve retornar 401.
3. Crie um produto e registre a entrada inicial; use seu `productId` na movimentação.
4. Registre uma saída válida e consulte o produto para conferir o saldo.
5. Tente retirar uma quantidade maior que o saldo: deve retornar 400. Consulte novamente o produto e o histórico; ambos devem permanecer inalterados pela tentativa inválida.
6. Crie uma segunda conta e tente consultar o ID de produto da primeira: a API responde 404 para não revelar registros de outra conta.
7. A coleção também inclui exemplos de consulta, atualização e exclusão de produto. Execute a exclusão por último.

A coleção não inclui usuários nem credenciais reais; edite os dados de exemplo antes de executar.

## Testes e validação

- Backend: `cd backend && npm test` (testes automatizados Node.js) e `npm run build`.
- Frontend: `cd frontend && npm run build`.
- Regra de negócio: use as requisições Postman acima; o bloqueio ocorre na API e a transação garante consistência do saldo e do histórico.

## Deploy

O frontend estático pode ser publicado no Netlify; a API Node e o banco MySQL/MariaDB precisam ficar em serviços hospedados separados. O arquivo `netlify.toml` configura o build do frontend e o redirecionamento das rotas do React Router. O XAMPP local não deve ser exposto diretamente à internet.

- Netlify: conecte o repositório GitHub. A configuração está em `netlify.toml` (base `frontend`, comando `npm run build`, publicação `dist`). Em **Site configuration → Environment variables**, defina `VITE_API_URL` com a URL pública da API terminando em `/api`, por exemplo `https://sua-api.example.com/api`, e faça um novo deploy.
- Backend: publique o Node/Express em um serviço compatível e configure `DATABASE_URL` apontando para um banco MySQL/MariaDB hospedado, `JWT_SECRET` forte, `JWT_EXPIRES_IN`, `NODE_ENV=production`, `PORT` (fornecida pelo serviço) e `FRONTEND_URL` com o domínio Netlify. Build: `npm install && npm run db:generate && npm run build`; start: `npm start`; aplique migrations com `npm run db:deploy` durante a etapa de deploy.
- Atualize `FRONTEND_URL` no backend com a origem final do Netlify para permitir CORS. Não comite `.env`, dumps com dados reais nem exponha segredos no frontend.
- O arquivo `backend/prisma/create-xampp-database.sql` apenas cria um banco vazio; o esquema das tabelas é aplicado pela migration em `backend/prisma/migrations/`. Um dump exportado do XAMPP não configura o banco hospedado automaticamente.
- As contas de hospedagem, URLs públicas, credenciais e banco remoto precisam ser configurados pelo responsável pelo deploy; nenhum deploy foi realizado nesta implementação.

## Fontes externas

- React, Vite, Tailwind CSS, Prisma, Express, Axios, React Router e Lucide React: documentação oficial dos respectivos projetos.
- Ícones usados via Lucide React. Tipografia visual utiliza DM Sans e Manrope via Google Fonts; se o projeto precisar funcionar sem acesso externo, remova o `@import` de fontes em `frontend/src/index.css` para usar as alternativas do sistema.
