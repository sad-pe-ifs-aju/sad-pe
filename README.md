# SAD-PE — Sistema de Apoio à Decisão para Permanência e Êxito

Sistema para monitorar riscos de evasão, acompanhar planos de cuidado e analisar indicadores de
permanência estudantil. Projeto da disciplina de SAD — IFS Campus Aracaju.

## Estrutura do repositório

```
.
├── frontend/   # React 19 + Vite + Tailwind CSS v4 (v1.0)
├── backend/    # Java 21 + Spring Boot
├── database/   # MySQL 8.4: esquema, dados de domínio e configuração
├── docs/       # guias e decisões técnicas (compartilhado)
└── .github/    # templates, CI e regras de revisão
```

| Pasta | Equipe responsável |
|---|---|
| `frontend/` | `equipe-ux` |
| `backend/` | `equipe-algoritmo` |
| `database/` | `equipe-dados` |
| `docs/` e demais arquivos | Ambas |

## Rodando o frontend

Pré-requisitos: **Node.js 22+** e **pnpm** (`corepack enable` instala o pnpm automaticamente).

```bash
cd frontend
pnpm install
pnpm dev
```

Acesse http://localhost:5173.

A tela **Riscos e prioridades** consulta `GET /api/priorizacao/fila-atual`.
Inicie o [backend](backend/README.md) com acesso ao MySQL antes de abrir a tela.
Em desenvolvimento, o Vite encaminha `/api` para `http://127.0.0.1:8080`.
Se a API estiver em outra porta, defina `SADPE_API_PROXY_TARGET` antes de executar `pnpm dev`.
No build de produção, sirva `/api` na mesma origem ou defina `VITE_API_BASE_URL` no build
e configure o backend para aceitar requisições da origem do frontend.

Outros comandos: `pnpm build` (build de produção), `pnpm typecheck` (checagem de tipos), `pnpm format` (formatação).

## Rodando o banco de dados

Pré-requisito: **Docker**. Crie as senhas e suba o MySQL:

```bash
mkdir -p secrets && chmod 700 secrets
openssl rand -base64 33 | tr -d '/+=\n' > secrets/db_root_password.txt
openssl rand -base64 33 | tr -d '/+=\n' > secrets/db_app_password.txt
chmod 644 secrets/*.txt
docker compose up -d
```

> ⚠️ O banco tem **dados reais de alunos**, que **nunca** entram no git (LGPD). Leia o
> [guia do banco de dados](docs/guia-banco-de-dados.md) antes de usar.

## Rodando o backend

🚧 Será documentado quando a stack for definida. Veja [`backend/README.md`](backend/README.md).

## Como contribuir

Leia o [CONTRIBUTING.md](CONTRIBUTING.md) antes de abrir sua primeira branch.

**Tarefas:** [board do projeto (GitHub Projects)](https://github.com/orgs/sad-pe-ifs-aju/projects/2). Pegue um card em **A fazer**.

Primeira vez com GitHub em equipe? Veja os guias:
- [O que é cada arquivo de configuração](docs/guia-arquivos-do-repositorio.md) (`.github`, `.gitignore`, `.editorconfig`…)
- [Como escrever um workflow de CI](docs/guia-ci.md)
- [Banco de dados: uso, segurança e servidor](docs/guia-banco-de-dados.md)
