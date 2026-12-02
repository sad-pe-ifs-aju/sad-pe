# Guia dos arquivos do repositório

Além do código, o repositório tem alguns arquivos de **configuração**. Este guia explica o que cada um faz.

> **Resumo:** quase ninguém precisa editar esses arquivos no dia a dia. Eles funcionam sozinhos.
> Se for mexer em algum, avise o grupo antes.

## Visão geral

```
.
├── .github/                       → configurações lidas pelo GitHub
│   ├── CODEOWNERS                 → quem revisa cada pasta
│   ├── pull_request_template.md   → texto padrão dos Pull Requests
│   └── workflows/                 → CI (verificações automáticas)
│       ├── frontend-ci.yml
│       └── backend-ci.yml
├── .editorconfig                  → regras de formatação para o editor
├── .gitattributes                 → regras de arquivos para o git
├── .gitignore                     → o que o git NÃO deve salvar
├── README.md                      → apresentação do projeto e como rodar
└── CONTRIBUTING.md                → como trabalhar no repositório
```

Os arquivos que começam com ponto (`.github`, `.gitignore`…) ficam **ocultos** no Linux e no macOS.
No terminal, use `ls -a` para vê-los. No VS Code, eles aparecem normalmente.

---

## `.github/`: configurações do GitHub

Essa pasta **não faz parte do sistema**. O GitHub lê o que está nela e muda o comportamento do repositório no site.

### `CODEOWNERS`: quem revisa cada pasta

Define **qual equipe é dona de cada pasta**. Quando alguém abre um Pull Request que mexe em `frontend/`,
o GitHub pede automaticamente a revisão da `equipe-ux`. Em `backend/`, da `equipe-algoritmo`. Em `database/`, da `equipe-dados`.

```
/frontend/   @sad-pe-ifs-aju/equipe-ux
/backend/    @sad-pe-ifs-aju/equipe-algoritmo
/database/   @sad-pe-ifs-aju/equipe-dados
```

Cada linha segue o formato `caminho   @dono`.

### `pull_request_template.md`: modelo de Pull Request

Quando alguém abre um Pull Request, esse texto **já aparece preenchido** na descrição. A pessoa só
completa as lacunas. Assim todo PR chega a quem vai revisar com as mesmas informações: o que foi feito,
como testar e o checklist.

### `workflows/`: CI (Integração Contínua)

Cada arquivo `.yml` dessa pasta é uma **receita que o GitHub executa sozinho**, num computador dele,
sempre que algo acontece no repositório (por exemplo, quando alguém abre um PR).

No nosso caso, a receita instala o projeto e verifica se ele **compila sem erros**. O resultado aparece no PR:

- ✅ **verde**: passou, pode seguir para revisão;
- ❌ **vermelho**: algo quebrou. Clique em _Details_ para ver o erro e corrija. **Com ❌, o GitHub não deixa fazer merge.**

Para aprender a escrever ou alterar esses arquivos, veja o [guia de CI](guia-ci.md).

---

## `.gitignore`: o que o git deve ignorar

Lista arquivos e pastas que **nunca devem ir para o repositório**:

| Ignorado               | Por quê                                                                            |
| ---------------------- | ---------------------------------------------------------------------------------- |
| `node_modules/`        | Dependências baixadas. São enormes e qualquer pessoa as recria com `pnpm install`. |
| `dist/`, `build/`      | Resultado do build. É gerado a partir do código.                                   |
| `.env`                 | Senhas e chaves. **Nunca** devem ser publicadas.                                   |
| `.idea/`, `.DS_Store`… | Arquivos do seu editor ou sistema, que não interessam ao grupo.                    |

Se `git status` mostrar um arquivo que não deveria subir, provavelmente ele precisa entrar no `.gitignore`.

---

## `.editorconfig`: formatação igual para todos

Diz ao **editor de cada pessoa** como formatar os arquivos:

- codificação **UTF-8** (acentos funcionam em qualquer computador);
- indentação com **2 espaços**;
- quebra de linha no padrão Linux (**LF**);
- uma linha em branco no fim de cada arquivo;
- remove espaços sobrando no fim das linhas.

**Por que importa:** sem isso, quem usa 4 espaços e quem usa 2 geram PRs cheios de mudanças "fantasma"
que só alteram espaços, o que atrapalha a revisão.

**O que você precisa fazer:** no VS Code, instale a extensão **EditorConfig for VS Code**.
A maioria dos outros editores (JetBrains, por exemplo) já entende o arquivo sem nada extra.

---

## `.gitattributes`: regras de arquivos para o git

Diz ao **git** como tratar cada tipo de arquivo:

- `* text=auto eol=lf`: arquivos de texto são salvos com quebra de linha **LF**. O Windows usa
  **CRLF**, e misturar os dois faz o git achar que o arquivo inteiro mudou.
- `*.png binary` (e jpg, pdf, xlsx…): avisa que são arquivos **binários**. Assim o git não tenta
  compará-los linha a linha nem alterá-los, o que poderia corromper uma imagem.

**O que você precisa fazer:** nada. Funciona sozinho.

---

## `README.md` e `CONTRIBUTING.md`

- **`README.md`**: a "capa" do projeto, exibida na página inicial do repositório no GitHub. Diz o que é
  o sistema e como rodá-lo.
- **`CONTRIBUTING.md`**: as **regras do jogo**: como nomear branches, escrever commits e abrir PRs.
  Leia antes do seu primeiro PR.
