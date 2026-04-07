# InBot Backend

API REST construída com Fastify, Prisma e PostgreSQL para gerenciamento de contatos.

## 🚀 Desenvolvimento Local

### Pré-requisitos

- Node.js 20+
- Docker e Docker Compose (para PostgreSQL)

### Setup Rápido

1. Instale as dependências:
```bash
npm install
```

2. Suba o PostgreSQL via Docker:
```bash
docker-compose up -d
```

3. Configure as variáveis de ambiente:
```bash
# Crie um arquivo .env na raiz do backend
cp .env.example .env
```

4. Execute as migrations:
```bash
npm run db:migrate
```

5. Rode o servidor em modo desenvolvimento:
```bash
npm run dev
```

O servidor estará disponível em http://localhost:3333

### Comandos Disponíveis

**Desenvolvimento:**
```bash
npm run dev              # Servidor com hot reload (tsx watch)
npm run build            # Build para produção (tsup)
npm start                # Iniciar servidor de produção
```

**Banco de Dados:**
```bash
npm run db:migrate       # Criar e aplicar nova migration (dev)
npm run db:migrate:deploy # Aplicar migrations (produção)
npm run db:generate      # Gerar Prisma Client após mudanças no schema
npm run db:studio        # Abrir Prisma Studio (GUI)
npm run db:push          # Sincronizar schema sem criar migration (dev)
```

**Testes:**
```bash
npm test                 # Todos os testes
npm run test:unit        # Apenas testes unitários
npm run test:integration # Apenas testes de integração
npm run test:coverage    # Cobertura de código
npm run test:watch       # Modo watch (desenvolvimento)
```

### Estrutura do Projeto

```
src/
├── controllers/     # Handlers de requisições
├── routes/          # Definições de rotas com schemas Zod
├── services/        # Lógica de negócio
├── middlewares/     # Auth e rate limiting
├── validators/      # Schemas Zod
├── contracts/       # Integrações com APIs externas
├── helpers/         # Funções auxiliares
├── utils/           # Utilitários (hash, JWT)
├── types/           # Definições TypeScript
├── lib/             # Infraestrutura (Prisma singleton)
└── server.ts        # Entry point
```

### Documentação da API

Acesse http://localhost:3333/docs para ver a documentação Swagger interativa.

### Testes

O projeto possui testes:
- **Unitários**: Funções isoladas (CPF, hash, JWT, ViaCEP mockado)
- **Integração**: Serviços + middlewares com banco de dados
- **E2E**: Fluxos completos da API

Veja `tests/README.md` para mais detalhes.

### Variáveis de Ambiente

Principais variáveis necessárias no `.env`:

```env
# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5454/inbot?schema=public

# JWT
JWT_SECRET=<seu-secret-seguro>
JWT_EXPIRES_IN=7d

# Server
NODE_ENV=development
PORT=3333
HOST=0.0.0.0

# CORS
CORS_ORIGIN=http://localhost:3000

# External APIs
VIACEP_BASE_URL=https://viacep.com.br/ws
```

### Stack Tecnológica

- **Fastify 5.x** - Framework web de alta performance
- **Prisma 7.x** - ORM com type safety
- **PostgreSQL 17** - Banco de dados
- **Zod 4.x** - Validação em runtime
- **JWT + bcryptjs** - Autenticação
- **Opossum** - Circuit breaker para APIs externas
- **axios-retry** - Retry com exponential backoff
- **Jest** - Framework de testes

### Features

- ✅ Autenticação JWT stateful (tokens em banco)
- ✅ Rate limiting customizado (persistido em PostgreSQL)
- ✅ Integração ViaCEP com circuit breaker, retry e cache
- ✅ Validação automática com Zod + TypeScript
- ✅ Documentação Swagger automática
- ✅ Testes unitários, integração e E2E
- ✅ CORS configurável
- ✅ Helmet para segurança HTTP

### Troubleshooting

**Erro de conexão com banco de dados:**
```bash
# Verifique se o PostgreSQL está rodando
docker-compose ps

# Se não estiver, suba o container
docker-compose up -d

# Verifique os logs
docker-compose logs postgres
```

**Porta 5454 já em uso:**
```bash
# Encontre o processo usando a porta
lsof -i :5454

# Ou mude a porta no docker-compose.yml
ports:
  - "5455:5432"  # Use 5455 no host
```

**Migrations não aplicadas:**
```bash
# Reset completo do banco (CUIDADO: apaga dados!)
npm run db:push

# Ou crie uma nova migration
npm run db:migrate
```
