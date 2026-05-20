# 🪒 BarberFlow — Sistema de Agendamento para Barbearia



## 📋 Sobre o Projeto

O **BarberFlow** é um sistema web completo de agendamento para barbearias, desenvolvido como projeto acadêmico da disciplina de Programação Web. O sistema permite que clientes realizem agendamentos online e que o administrador gerencie serviços, clientes e horários de forma eficiente.

---

## 🎯 Objetivo

Desenvolver um sistema web fullstack moderno utilizando Vue.js, Node.js, Express e Supabase, aplicando conceitos de componentização, gerenciamento de estado, autenticação JWT, CRUD completo e integração com banco de dados.

---

## ✨ Funcionalidades

### 👤 Cliente
- Login e cadastro de conta
- Visualização de serviços disponíveis
- Criação de agendamentos
- Visualização dos próprios agendamentos
- Cancelamento de agendamentos
- Edição de perfil (nome, e-mail, telefone)

### ⚡ Administrador
- Dashboard com métricas e gráficos
- CRUD completo de serviços
- Gerenciamento de todos os agendamentos
- Listagem de clientes cadastrados
- Bloqueio de horários e dias (folgas, feriados)
- Controle de horários disponíveis

### 🔐 Sistema
- Autenticação JWT
- Proteção de rotas por perfil (admin/cliente)
- Persistência de sessão com Pinia
- Notificações toast
- Interface responsiva dark mode

---

## 🛠️ Tecnologias Utilizadas

### Front-end
| Tecnologia | Versão | Uso |
|---|---|---|
| Vue.js | 3 | Framework principal |
| Vue Router | 4 | Roteamento e proteção de rotas |
| Pinia | 2 | Gerenciamento de estado global |
| Axios | 1 | Requisições HTTP |
| Vite | 5 | Bundler e servidor de desenvolvimento |
| Vue Toastification | 2 | Notificações visuais |

### Back-end
| Tecnologia | Versão | Uso |
|---|---|---|
| Node.js | 18+ | Runtime JavaScript |
| Express | 4 | Framework HTTP |
| JWT | 9 | Autenticação |
| Bcrypt | 2 | Hash de senhas |
| Supabase JS | 2 | Cliente do banco de dados |
| Morgan | 1 | Log de requisições |

### Banco de Dados
| Tecnologia | Uso |
|---|---|
| Supabase | Banco PostgreSQL na nuvem |

---

## 🗄️ Estrutura do Banco de Dados

### Tabelas

**users**
| Campo | Tipo | Descrição |
|---|---|---|
| id | UUID | Chave primária |
| name | VARCHAR | Nome do usuário |
| email | VARCHAR | E-mail (único) |
| password | TEXT | Senha criptografada |
| role | VARCHAR | admin ou cliente |
| phone | VARCHAR | Telefone |
| created_at | TIMESTAMPTZ | Data de criação |

**services**
| Campo | Tipo | Descrição |
|---|---|---|
| id | UUID | Chave primária |
| name | VARCHAR | Nome do serviço |
| price | NUMERIC | Preço |
| duration | INTEGER | Duração em minutos |
| description | TEXT | Descrição |
| created_at | TIMESTAMPTZ | Data de criação |

**appointments**
| Campo | Tipo | Descrição |
|---|---|---|
| id | UUID | Chave primária |
| user_id | UUID | FK → users |
| service_id | UUID | FK → services |
| appointment_date | DATE | Data do agendamento |
| appointment_time | TIME | Horário |
| status | VARCHAR | pendente, confirmado, cancelado |
| created_at | TIMESTAMPTZ | Data de criação |

**blocked_slots**
| Campo | Tipo | Descrição |
|---|---|---|
| id | UUID | Chave primária |
| block_date | DATE | Data bloqueada |
| block_time | TIME | Horário bloqueado (null = dia inteiro) |
| reason | VARCHAR | Motivo do bloqueio |
| created_at | TIMESTAMPTZ | Data de criação |

---

## 📁 Estrutura do Projeto

```
barberflow/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── supabase.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── servicesController.js
│   │   │   ├── appointmentsController.js
│   │   │   ├── dashboardController.js
│   │   │   ├── usersController.js
│   │   │   └── blockedSlotsController.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── authorize.js
│   │   │   └── errorHandler.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── services.js
│   │   │   ├── appointments.js
│   │   │   ├── dashboard.js
│   │   │   ├── users.js
│   │   │   └── blockedSlots.js
│   │   └── server.js
│   ├── .env.example
│   ├── package.json
│   └── supabase_setup.sql
│
└── frontend/
    ├── src/
    │   ├── assets/
    │   │   └── styles/
    │   │       └── main.css
    │   ├── components/
    │   │   ├── AppLayout.vue
    │   │   ├── Navbar.vue
    │   │   └── Sidebar.vue
    │   ├── router/
    │   │   └── index.js
    │   ├── services/
    │   │   └── api.js
    │   ├── stores/
    │   │   └── authStore.js
    │   ├── views/
    │   │   ├── LoginView.vue
    │   │   ├── DashboardView.vue
    │   │   ├── ServicesView.vue
    │   │   ├── AppointmentsView.vue
    │   │   ├── ProfileView.vue
    │   │   ├── UsersView.vue
    │   │   ├── BlockedSlotsView.vue
    │   │   └── NotFoundView.vue
    │   ├── App.vue
    │   └── main.js
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## 🚀 Como Executar o Projeto

### Pré-requisitos
- Node.js 18+
- NPM
- Conta no [Supabase](https://supabase.com)

### 1. Clonar o repositório
```bash
git clone https://github.com/joaopedrolimabarbosa/barberflow.git
cd barberflow
```

### 2. Configurar o Supabase
1. Acesse [supabase.com](https://supabase.com) e crie um projeto
2. No **SQL Editor**, execute o arquivo `backend/supabase_setup.sql`
3. Em **Project Settings → API**, copie:
   - Project URL
   - anon public key
   - service_role key

### 3. Configurar o Backend
```bash
cd backend
cp .env.example .env
```

Edite o `.env`:
```env
PORT=3000
NODE_ENV=development
JWT_SECRET=sua_chave_secreta
JWT_EXPIRES_IN=7d
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
FRONTEND_URL=http://localhost:5173
```

```bash
npm install
npm run dev
```

### 4. Configurar o Frontend
```bash
cd ../frontend
cp .env.example .env
```

Edite o `.env`:
```env
VITE_API_URL=http://localhost:3000/api
```

```bash
npm install
npm run dev
```

### 5. Acessar o sistema
- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend: [http://localhost:3000/api/health](http://localhost:3000/api/health)

### Credenciais padrão
| Perfil | E-mail | Senha |
|---|---|---|
| Admin | admin@barberflow.com | 123456 |

---

## 🔗 Rotas da API

### Autenticação
| Método | Rota | Descrição |
|---|---|---|
| POST | /api/auth/register | Cadastrar usuário |
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/me | Usuário logado |
| PUT | /api/auth/profile | Atualizar perfil |

### Serviços
| Método | Rota | Descrição |
|---|---|---|
| GET | /api/services | Listar serviços |
| POST | /api/services | Criar serviço (admin) |
| PUT | /api/services/:id | Editar serviço (admin) |
| DELETE | /api/services/:id | Excluir serviço (admin) |

### Agendamentos
| Método | Rota | Descrição |
|---|---|---|
| GET | /api/appointments | Listar agendamentos |
| POST | /api/appointments | Criar agendamento |
| PUT | /api/appointments/:id | Editar agendamento |
| DELETE | /api/appointments/:id | Excluir/cancelar |

### Bloqueios
| Método | Rota | Descrição |
|---|---|---|
| GET | /api/blocked-slots | Listar bloqueios |
| POST | /api/blocked-slots | Criar bloqueio (admin) |
| DELETE | /api/blocked-slots/:id | Remover bloqueio (admin) |

---

## 👨‍💻 Integrante

| Nome | GitHub |
|---|---|
| João Pedro Lima Barbosa | [@JoaoPedroLimaBarbosa](https://github.com/JoaoPedroLimaBarbosa) |

## 🎓 Informações Acadêmicas

- **Disciplina:** Programação Web
- **Instituição:** —  Centro Universitario Santo Agostinho 
- **Professor:** — Anderson Soares Costa 
- **Período:** 2026-01

---

## 📄 Licença

Este projeto foi desenvolvido para fins acadêmicos.

---

<div align="center">
  <p>Desenvolvido por <strong>João Pedro Lima Barbosa</strong></p>
  <p>🪒 <strong>BarberFlow</strong> — Sistema Premium de Agendamento</p>
</div>



<img width="3360" height="2100" alt="Imagem 16-05-2026 às 20 44" src="https://github.com/user-attachments/assets/b671bdfe-4be0-44d7-816b-5be33674d362" />



