Maria Bonita/
├── README.md
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── routes/          (auth, servicos, profissionais, agendamentos, clientes)
│   │   ├── controllers/
│   │   ├── middlewares/     (auth JWT, verificação de admin)
│   │   ├── lib/             (cliente do Prisma)
│   │   └── server.js
│   ├── .env                 (não vai para o GitHub)
│   └── package.json
└── frontend/
    ├── src/
    │   ├── pages/           (Home, Login, Cadastro, Agendar, MeusAgendamentos, Admin)
    │   ├── components/
    │   ├── services/        (api.js com Axios ou fetch)
    │   ├── contexts/        (AuthContext)
    │   └── main.jsx
    ├── .env
    └── package.json