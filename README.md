# Studio Maria Bonita — Sistema de Agendamento

Sistema web para agendamento de serviços de estética e beleza, gerenciamento de clientes e controle administrativo do **Studio Maria Bonita**.

## Arquitetura e Tecnologias

A solução foi planejada com separação entre interface, API e banco de dados:

* **Frontend:** Aplicação web em React / Vite (interface de acesso, vitrine, agendamento, consulta de horários e painel administrativo)
* **Backend:** API em Node.js / Express com autenticação baseada em JWT e persistência via ORM (Prisma)
* **Banco de Dados:** PostgreSQL (planejado para ambiente gerenciado na Neon)
* **Deploy:**
  * **Frontend:** Vercel
  * **Backend:** Render
  * **Banco de Dados:** Neon

## Funcionalidades Principais

* **Autenticação e Acesso (`Auth`):** Cadastro e login de usuários com controle de sessão/token (`JWT_SECRET`).
* **Vitrine e Serviços (`Home`):** Apresentação do estúdio, serviços disponíveis e navegação para agendamento.
* **Agendamento de Horários (`AgendarHorario`):** Seleção de serviço, data e horário disponível para realização do atendimento.
* **Meus Agendamentos (`MeusAgendamentos`):** Visualização dos agendamentos realizados pelo usuário e possibilidade de cancelamento.
* **Painel Administrativo (`PainelAdmin`):** Gestão operacional do estúdio, serviços e agendamentos.

## Variáveis de Ambiente

### Backend (`backend/.env`)

* `DATABASE_URL`: String de conexão do banco PostgreSQL (ex.: Neon com `?sslmode=require`)
* `JWT_SECRET`: Chave secreta utilizada para assinatura dos tokens JWT
* `FRONTEND_URL`: URL autorizada para CORS (ex.: URL da aplicação na Vercel e/ou ambiente local)
* `PORT`: Porta de execução do servidor (opcional em ambientes como o Render, que injeta a porta automaticamente)

### Frontend (`frontend/.env`)

* `VITE_API_URL`: URL base da API do backend (ex.: URL pública do serviço no Render)

## Como Executar o Projeto

### 1. Banco de Dados

1. Crie um banco PostgreSQL (ex.: no Neon) e copie a string de conexão para `DATABASE_URL`.
2. Aplique o schema/migrações e, se aplicável, execute o script de seed para popular os dados iniciais.

### 2. Backend

1. Acesse a pasta do backend e instale as dependências:
   ```bash
   npm install
