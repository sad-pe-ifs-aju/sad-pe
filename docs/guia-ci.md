# Guia de CI: como escrever um workflow

**CI (Integração Contínua)** é uma verificação automática: a cada Pull Request, o GitHub baixa o código
num computador dele, instala o projeto e roda os comandos que definimos (build, testes…).
Se algum comando falhar, o PR fica com ❌ e sabemos que algo quebrou **antes** de entrar na `main`.

No GitHub, isso se chama **GitHub Actions**. Cada verificação é descrita num arquivo `.yml` dentro de
`.github/workflows/`.

---

## 1. Entendendo o YAML

`.yml` (YAML) é um formato de configuração baseado em **indentação**, como o Python.

```yaml
chave: valor             # texto simples
lista:                   # uma lista: cada item começa com "-"
  - item 1
  - item 2
objeto:                  # um "bloco" dentro de outro
  chave_interna: valor
# linhas começando com # são comentários
```

⚠️ **Os três erros mais comuns:**
1. Usar **TAB** em vez de espaços. O YAML só aceita espaços (use 2).
2. Errar a indentação: um item com espaço a mais ou a menos muda o significado.
3. Esquecer o espaço depois dos dois-pontos: `chave:valor` está errado, `chave: valor` está certo.

---

## 2. Anatomia de um workflow

Este é o nosso [`frontend-ci.yml`](../.github/workflows/frontend-ci.yml), comentado linha por linha:

```yaml
name: Frontend CI                     # nome que aparece na aba "Actions" e no PR

on:                                   # QUANDO rodar
  pull_request:                       #   → quando um PR é aberto ou atualizado
  push:                               #   → quando algo entra na main
    branches: [main]

defaults:
  run:
    working-directory: frontend       # todos os comandos rodam DENTRO de frontend/

jobs:                                 # O QUE rodar
  frontend:                           # nome do job (você escolhe; aparece no PR)
    runs-on: ubuntu-latest            # sistema do computador do GitHub
    steps:                            # passos, executados em ordem
      - uses: actions/checkout@v4     # 1. baixa o código do repositório
      - uses: pnpm/action-setup@v4    # 2. instala o pnpm
        with:
          package_json_file: frontend/package.json
      - uses: actions/setup-node@v4   # 3. instala o Node.js
        with:
          node-version-file: frontend/.nvmrc
          cache: pnpm
          cache-dependency-path: frontend/pnpm-lock.yaml
      - run: pnpm install --frozen-lockfile   # 4. instala as dependências
      - run: pnpm typecheck                   # 5. checa os tipos
      - run: pnpm build                       # 6. compila o projeto
```

### As 3 partes que importam

| Parte | Pergunta que responde |
|---|---|
| `on:` | **Quando** rodar? (PR, push na main, manualmente…) |
| `jobs:` → `runs-on:` | **Onde** rodar? (quase sempre `ubuntu-latest`) |
| `steps:` | **O que** fazer, em ordem? |

### `uses:` x `run:`

- **`uses:`** usa uma **ação pronta**, feita por outra pessoa e publicada no
  [GitHub Marketplace](https://github.com/marketplace?type=actions). Exemplo: `actions/setup-node@v4`
  instala o Node. O `@v4` é a versão da ação.
- **`run:`** executa um **comando de terminal**, igual ao que você digitaria no seu computador.

> 💡 **Regra de ouro:** se um comando funciona no seu terminal, ele funciona num `run:`.
> A CI é basicamente "rodar no computador do GitHub o que você roda no seu".

### Por que as duas CIs rodam em todo PR?

As verificações `frontend` e `backend` são **obrigatórias** para fazer merge na `main`: com ❌, o botão
de merge fica bloqueado.

Existe a opção `paths:` (rodar só quando certa pasta muda), mas **não use**: com ela, um PR que só mexe
no frontend nunca roda a CI do backend, e o GitHub fica esperando uma verificação obrigatória que nunca
chega. O PR trava para sempre. Rodar as duas sempre custa pouco (cerca de 1 minuto).

> ⚠️ Se mudar o **nome do job** (`frontend:` ou `backend:`), avise quem administra o repositório:
> o nome precisa ser atualizado na regra de proteção da `main`, senão os PRs travam.

---

## 3. Escrevendo a CI do backend (quando a stack for definida)

Hoje o [`backend-ci.yml`](../.github/workflows/backend-ci.yml) é provisório e só imprime uma mensagem.
Quando a stack for escolhida, **mantenha o `on:` e o `defaults:`** e troque apenas os `steps:`.
Use o exemplo da sua stack:

### Node.js (Express, NestJS…)

```yaml
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci          # instala exatamente o que está no package-lock.json
      - run: npm test
      - run: npm run build
```

### Python (Django, FastAPI, Flask…)

```yaml
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install -r requirements.txt
      - run: pytest
```

### Java (Spring Boot com Maven)

```yaml
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "21"
      - run: ./mvnw -B verify   # compila e roda os testes
```

> Se a stack for outra, procure por **"GitHub Actions <nome da linguagem>"**. Quase toda linguagem
> tem uma ação `setup-...` oficial.

---

## 4. Testando e lendo o resultado

1. Crie uma branch, altere o `.yml` e abra um PR.
2. No PR, role até o fim: aparece a verificação com 🟡 (rodando), ✅ (passou) ou ❌ (falhou).
3. Se falhou, clique em **Details**. Você verá cada passo. Abra o que tem ❌ para ler o erro.
4. Corrija, faça um novo commit na mesma branch, e a CI roda de novo sozinha.

Todas as execuções também ficam na aba **Actions** do repositório.

### Erros comuns

| Mensagem | Causa provável |
|---|---|
| `Invalid workflow file` / `No event triggers defined in 'on'` | Erro de YAML (indentação, TAB) ou arquivo sem `on:`/`jobs:`. |
| `No such file or directory` | O comando rodou na pasta errada. Confira o `working-directory`. |
| Funciona no meu PC, mas falha na CI | Arquivo esquecido no commit, dependência fora do `package.json`/`requirements.txt` ou versão diferente da linguagem. |
| `lockfile ... is not up to date` | O `package.json` mudou e o lockfile não foi commitado. Rode `pnpm install` e commite o `pnpm-lock.yaml`. |

### Dica: validar antes de subir

A extensão **GitHub Actions** do VS Code sublinha erros nos arquivos `.yml` enquanto você escreve.

---

## Para saber mais

- [Documentação oficial do GitHub Actions (em português)](https://docs.github.com/pt/actions)
