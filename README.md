# InBot - Sistema de Gerenciamento de Contatos

Sistema Fullstack para gerenciamento de contatos com integração à API pública ViaCEP para preenchimento automático de endereços a partir do CEP.

## Como Rodar o Projeto

### Pré-requisitos

- Docker instalado
- Porta 3000 (frontend), 3333 (backend) e 5432 (PostgreSQL) disponíveis

### Instruções

1. Clone o repositório e entre na pasta do projeto:

```bash
git clone https://github.com/gabrieltadeumoura/inbot.git
cd inbot
```

2. Configure as variáveis de ambiente:

```bash
# Copie o arquivo de exemplo (OBRIGATÓRIO)
cp .env.example .env
```

3. Suba todos os serviços com Docker Compose:

```bash
docker-compose up
```

4. Aguarde os containers iniciarem. A aplicação estará disponível em:
   - **Frontend**: http://localhost:3000
   - **Backend API**: http://localhost:3333
   - **Swagger Docs**: http://localhost:3333/docs
   - **PostgreSQL**: localhost:5432

5. O banco de dados será criado e as migrations aplicadas automaticamente.

### Comandos Úteis

```bash
# Rodar em segundo plano
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar os containers
docker-compose down

# Parar e remover volumes (limpar banco de dados)
docker-compose down -v

# Rodar testes (dentro do container ou localmente)
cd inbot-backend && npm test
```

---

## Desenvolvimento Local

### Rodando Apenas o Backend

Se você quiser desenvolver/testar apenas o backend sem subir o frontend:

```bash
cd inbot-backend

# Subir PostgreSQL localmente
docker-compose up -d

# Instalar dependências
npm install

# Configurar .env (se ainda não tiver)
cp .env.example .env

# Aplicar migrations
npm run db:migrate

# Rodar em modo desenvolvimento
npm run dev
```

O backend estará em http://localhost:3333

**Documentação completa:** Veja `inbot-backend/README.md` para mais comandos e detalhes.

### Rodando Apenas o Frontend

```bash
cd inbot-frontend

# Instalar dependências
npm install

# Configurar .env (se ainda não tiver)
cp .env.example .env

# Rodar em modo desenvolvimento
npm run dev
```

O frontend estará em http://localhost:3000

**Nota:** O frontend precisa que o backend esteja rodando (localmente ou via Docker).

---

## Testando a Aplicação

### Primeiro Acesso

1. Acesse o frontend em http://localhost:3000
2. Você será redirecionado para a tela de **Login**
3. Como ainda não tem conta, clique em **"Cadastre-se"**
4. Preencha o formulário de cadastro:
   - Email
   - Senha
   - Nome (opcional)
5. Após o cadastro, você será automaticamente autenticado e redirecionado para o **Dashboard**

### Testando o CRUD de Contatos

1. No dashboard, clique em **"Criar Contato"**
2. Preencha o formulário:
   - **Nome**: Nome completo do contato
   - **Email**: Email válido
   - **CPF**: 11 dígitos (validação automática)
   - **Telefone**: Número de telefone
   - **CEP**: Digite um CEP válido e **pressione Tab** ou clique fora do campo
     - A aplicação buscará automaticamente o endereço via ViaCEP
     - Exemplo de CEP válido: `01310100` (Av. Paulista, São Paulo)
   - Complete os campos restantes (número, complemento)
3. Clique em **"Salvar"**
4. O contato aparecerá na listagem
5. Teste as funcionalidades:
   - **Editar**: Clique no ícone de edição
   - **Excluir**: Clique no ícone de lixeira (com confirmação)

### Testando a API via Swagger

1. Acesse http://localhost:3333/docs
2. Você verá a documentação interativa da API
3. Para testar endpoints autenticados:
   - Faça login via `/auth/login`
   - Agora você pode testar todos os endpoints protegidos

---

## Respostas às Perguntas Teóricas

### 1. Idempotência: Como você garante que um usuário não cadastre o mesmo item duas vezes ao clicar rapidamente no botão "Enviar"?

**Implementação no projeto:**

**Frontend:**

- **Desabilitação de botões**: Durante o envio, o botão é desabilitado via estado `isSubmitting` do React Hook Form, impedindo múltiplos cliques
- **Feedback visual**: Indicador de loading enquanto a requisição está em andamento
- **Request deduplication**: O React Query cancela automaticamente requisições duplicadas da mesma mutation

**Backend:**

- **Unique constraints**: Constraint composto `[userId, cpf]` no modelo `Contact` do Prisma previne cadastros duplicados no banco de dados
- **Validação de dados**: CPF é validado antes da inserção, garantindo formato correto
- **Transações atômicas**: Operações de banco de dados utilizam transações do Prisma para garantir atomicidade

---

### 2. Segurança: Quais são as 3 principais medidas que você toma para proteger uma API Node.js?

**Implementadas neste projeto:**

#### 1. **Autenticação e Autorização robustas**

- JWT (JSON Web Tokens) para autenticação stateful com persistência em banco de dados
- Tokens armazenados na tabela `AccessToken` permitindo revogação
- Middleware de autenticação valida token e verifica existência do usuário
- Senhas hasheadas com bcryptjs (salt rounds adequados)
- Proteção de rotas sensíveis via `preHandler: authMiddleware`

#### 2. **Rate Limiting customizado**

- Implementação própria baseada em Prisma (não apenas em memória)
- Limites diferenciados por endpoint:
  - Login: 5 tentativas/15 minutos (previne brute force)
  - Signup: 3 cadastros/hora
  - CEP: 30 consultas/minuto
  - Global: 60 requisições/minuto
- Rate limit persistido no banco previne bypass com restart da aplicação

#### 3. **Validação rigorosa e Headers de segurança**

- **Zod schemas**: Validação em runtime de todos os inputs com `fastify-type-provider-zod`
- **Helmet**: Headers de segurança HTTP (CSP, XSS Protection, HSTS, etc.)
- **CORS configurado**: Apenas origens permitidas definidas via `CORS_ORIGIN`
- **Input sanitization**: CPF e CEP são sanitizados antes do processamento

**Menções honrosas:**

- Secrets em variáveis de ambiente (nunca em código)
- Logs não expõem dados sensíveis
- Tratamento adequado de erros sem vazamento de informações técnicas
- Timeout configurado em requisições externas (ViaCEP)

---

### 3. Estado no Front-end: Em que situações você prefere usar Context API em vez de apenas passar propriedades (props) entre componentes?

**Quando usar Context API:**

1. **Dados globais da aplicação**: Autenticação, tema, idioma, configurações do usuário
   - Exemplo: `AuthContext` armazena o usuário autenticado e token JWT acessíveis em qualquer parte da aplicação

2. **Prop drilling profundo**: Quando dados precisam atravessar 3+ níveis de componentes
   - Sem Context: `<App> → <Layout> → <Header> → <UserMenu> → <Avatar>`
   - Com Context: `<Avatar>` acessa diretamente via `useAuth()`

3. **Estado compartilhado entre componentes distantes**: Componentes sem relação hierárquica direta precisam do mesmo estado
   - Exemplo: Modal de logout pode ser acionado do Header ou do Menu Lateral

4. **Performance com composição**: Quando combinado com `useMemo`/`useCallback`, evita re-renders desnecessários

**Quando usar Props:**

1. **Componentes reutilizáveis**: Botões, inputs, cards que devem ser agnósticos
2. **Relação direta pai-filho**: Quando há apenas 1-2 níveis de hierarquia
3. **Props específicas do componente**: Dados que não fazem sentido globalmente
4. **Testing facilitado**: Props são mais fáceis de testar que Context

**Implementação neste projeto:**

- Context API seria ideal para o estado de autenticação global
- Props são usadas para componentes de formulário e listagens específicas
- React Query gerencia estado de servidor (cache de dados da API)

---

### 4. Manutenibilidade: Como você organiza seus arquivos de CSS (puro ou modules) para que eles não fiquem confusos conforme o projeto cresce?

**Estratégia de organização adotada:**

#### **Estrutura de pastas CSS:**

```
src/styles/
├── base.css          # Reset, variáveis CSS, tipografia global
├── layout.css        # Grid, Flexbox, containers principais
└── components/       # CSS específico de componentes (se necessário)
    ├── button.css
    ├── form.css
    └── card.css

src/features/
└── contacts/
    └── components/
        └── ContactCard.module.css  # CSS Module específico
```

#### **Boas práticas implementadas:**

1. **CSS Modules para componentes:**
   - Escopo local automático previne conflitos de nomes
   - Naming: `ComponentName.module.css`
   - Classes descritivas: `.contactCard`, `.primaryButton`

2. **Variáveis CSS para consistência:**

```css
:root {
  --color-primary: #3b82f6;
  --color-danger: #ef4444;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --radius: 0.375rem;
}
```

3. **Nomenclatura BEM (Block Element Modifier) quando não usar Modules:**
   - `.contact-card` (block)
   - `.contact-card__title` (element)
   - `.contact-card--featured` (modifier)

4. **Separação de responsabilidades:**
   - `base.css`: Estilos globais, reset, tipografia
   - `layout.css`: Estrutura da página, grid system
   - Component CSS: Estilos específicos e isolados

5. **Mobile-first com media queries:**

```css
/* Estilo base (mobile) */
.card {
  padding: 1rem;
}

/* Desktop */
@media (min-width: 768px) {
  .card {
    padding: 2rem;
  }
}
```

6. **Evitar !important**: Priorizar especificidade correta
7. **Comentários descritivos**: Seções bem documentadas
8. **CSS ordenado logicamente**: Posicionamento → Box Model → Tipografia → Visual → Animações

**Alternativas consideradas:**

- **CSS-in-JS** (Styled Components): Optei por CSS puro/modules pela performance e simplicidade do projeto
- **Tailwind CSS**: Evitado para demonstrar conhecimento de CSS fundamentals
- **SASS/SCSS**: Não necessário para este escopo, mas seria útil em projetos maiores

---

## Decisões Técnicas

### Backend

**1. Fastify + Zod Type Provider**

- Validação automática em runtime com type safety
- Performance superior ao Express
- Schema inference automática para TypeScript

**2. Rate Limiting customizado com Prisma**

- Persistência em banco previne bypass com restart
- Configuração granular por endpoint
- Melhor controle que soluções em memória (@fastify/rate-limit)

**3. Autenticação JWT stateful**

- Tokens armazenados no banco permitem revogação
- Melhor que JWT puro (stateless) para casos de logout forçado
- Relacionamento User ↔ AccessToken permite múltiplos dispositivos

**4. Integração ViaCEP robusta**

- **Circuit Breaker** (Opossum): Protege contra falhas em cascata da API externa
- **Retry com Exponential Backoff** (axios-retry): 3 tentativas com delays crescentes
- **Cache em memória**: CEPs consultados ficam em cache por 24h (TTL 86400s)
- **Timeout configurado**: 5 segundos com fallback adequado

**5. Prisma v7 com PostgreSQL Adapter**

- Connection pooling via `pg.Pool`
- Migrations versionadas
- Type safety end-to-end

### Frontend

**1. React com TanStack Router**

- Type-safe routing
- Code splitting automático
- File-based routing moderno

**2. React Hook Form + Zod**

- Performance (uncontrolled components)
- Validação consistente com backend (mesmos schemas Zod)
- Menos re-renders

**3. TanStack Query (React Query)**

- Cache automático de requisições
- Retry e refetch inteligentes
- Mutation state management

**4. CSS Puro + Modules**

- Demonstra fundamentos de CSS
- Zero overhead de runtime
- Modules previnem colisões de classes

### DevOps

**1. Docker Compose multi-stage**

- Orquestração completa (frontend + backend + database)
- Healthchecks para garantir ordem de inicialização
- Volumes persistentes para dados do PostgreSQL

**2. Variáveis de ambiente centralizadas**

- `.env.example` documentado
- Configuração flexível entre ambientes
- Secrets nunca commitados

---

## Testes

O projeto possui uma suíte completa de testes automatizados:

### Estrutura de Testes

**Testes Unitários:**

- Validação de CPF
- Hashing de senhas (bcrypt)
- Geração e validação de JWT
- Integração ViaCEP (mockada)

**Testes de Integração:**

- Middleware de autenticação
- Serviços de contatos
- Operações com banco de dados

**Testes E2E:**

- Fluxo completo de autenticação (signup/login)
- CRUD de contatos
- Consulta de CEP

### Executando os Testes

```bash
cd inbot-backend

# Todos os testes
npm test

# Apenas testes unitários
npm run test:unit

# Apenas testes de integração
npm run test:integration

# Cobertura de código
npm run test:coverage

# Modo watch (desenvolvimento)
npm run test:watch
```

**Documentação completa:** Veja `inbot-backend/tests/README.md` para detalhes sobre a estrutura e boas práticas de testes.

---

## Auto-Crítica: O que melhoraria com mais tempo?

### Segurança

- [ ] **HTTPS em produção**: Adicionar certificados SSL/TLS (Let's Encrypt)
- [ ] **Refresh tokens**: Implementar rotação de tokens JWT
- [ ] **2FA (Two-Factor Authentication)**: Adicionar camada extra de segurança
- [ ] **Audit logs**: Registrar operações sensíveis (criação, edição, exclusão)
- [ ] **SQL Injection protection**: Embora Prisma proteja, adicionar testes específicos

### Performance

- [ ] **Pagination**: Implementar paginação no endpoint de listagem de contatos
- [ ] **Indexação do banco**: Adicionar índices em colunas frequentemente consultadas (cpf, userId)
- [ ] **Lazy loading**: Carregar componentes pesados sob demanda no frontend
- [ ] **Service Worker**: Cache offline para PWA

### Testes

- [ ] **Aumentar cobertura**: Atingir >90% de code coverage (atualmente implementado mas pode ser expandido)
- [ ] **Testes de mutação**: Usar Stryker para verificar qualidade dos testes
- [ ] **Testes de carga**: K6 ou Artillery para testar rate limiting sob estresse
- [ ] **Testes de contrato**: Pact para garantir compatibilidade frontend-backend
- [ ] **Visual regression testing**: Percy ou Chromatic para UI

### Monitoramento

- [ ] **Logging estruturado**: Winston/Pino com níveis adequados
- [ ] **Métricas**: Prometheus + Grafana para observabilidade
- [ ] **APM**: New Relic ou Datadog para rastreamento de performance
- [ ] **Health checks**: Endpoints `/health` e `/ready` para Kubernetes

### UX/UI

- [ ] **Design system**: Componentes reutilizáveis documentados (Storybook)
- [ ] **Internacionalização (i18n)**: Suporte a múltiplos idiomas
- [ ] **Dark mode**: Tema escuro com toggle
- [ ] **Loading skeletons**: Melhor feedback visual durante carregamentos

---

## Stack

### Backend

- **Runtime**: Node.js 22
- **Framework**: Fastify 5.x
- **ORM**: Prisma 7.x
- **Database**: PostgreSQL 17
- **Validation**: Zod 4.x
- **Authentication**: JWT (jsonwebtoken + bcryptjs)
- **External API**: ViaCEP (Circuit Breaker + Retry + Cache)

### Frontend

- **Library**: React 19
- **Router**: TanStack Router
- **State Management**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Styling**: CSS Modules + CSS Puro

### DevOps & Quality

- **Containerização**: Docker + Docker Compose
- **Banco de Dados**: PostgreSQL em container
- **Documentação**: Swagger UI (@fastify/swagger)
- **Testes**: Jest (unitários, integração, E2E)

---

## Autor

Gabriel Tadeu Moura

---
