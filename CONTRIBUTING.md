# Como contribuir

## Fluxo de trabalho

0. **Pegue uma tarefa no [board](https://github.com/orgs/sad-pe-ifs-aju/projects/2)**: escolha um card da coluna
   **A fazer**, abra e clique em **Assignees → Assign yourself**. Depois mova o card para **Em andamento**.
   Se a tarefa não existe ainda, crie uma issue no repositório: ela entra sozinha no board, em **Backlog**.
1. Crie uma branch a partir da `main` atualizada:

   | Prefixo  | Uso                            | Exemplo                |
   | -------- | ------------------------------ | ---------------------- |
   | `front/` | Frontend                       | `front/tela-login`     |
   | `back/`  | Backend                        | `back/endpoint-alunos` |
   | `docs/`  | Documentação / contrato da API | `docs/contrato-alunos` |
   | `fix/`   | Correção de bug                | `fix/filtro-turma`     |

2. Faça commits pequenos e descritivos, de preferência no padrão
   [Conventional Commits](https://www.conventionalcommits.org/pt-br/):
   - `feat(front): adiciona filtro por turma`
   - `fix(back): corrige cálculo de frequência`
   - `docs(api): descreve endpoint de alunos`
3. Abra um **Pull Request** para a `main` e preencha o template. Na descrição, escreva **`Closes #N`**
   (N = número da issue): o card vai sozinho para **Em revisão**, e a issue fecha quando o PR entrar.
4. Espere a **CI passar** e a **aprovação de outra pessoa da sua equipe** (veja abaixo).
5. Clique em **Merge pull request** e depois em **Delete branch**.

## Board de tarefas

As tarefas ficam no **[GitHub Project SAD-PE: Desenvolvimento](https://github.com/orgs/sad-pe-ifs-aju/projects/2)**.

| Coluna | Significa | Quem move |
| --- | --- | --- |
| **Backlog** | Depende de outra tarefa (veja "Depende de" na issue) | Automático: toda issue nova entra aqui |
| **A fazer** | Pronta para começar | Você, quando as dependências forem concluídas |
| **Em andamento** | Alguém está trabalhando (branch criada) | Você, ao pegar a tarefa |
| **Em revisão** | PR aberto, aguardando aprovação | Automático, quando o PR tem `Closes #N` |
| **Concluído** | PR aprovado e na `main` | Automático, no merge |

**Labels:** `equipe-ux`, `equipe-algoritmo` e `equipe-dados` mostram de quem é a tarefa;
`prioridade-alta` marca as que destravam outras: comece por elas.

Quando uma tarefa for concluída, confira se ela destrava alguma do **Backlog** e mova essa para **A fazer**.

## Revisão e merge

Todo PR precisa cumprir **duas regras, ao mesmo tempo**, para poder entrar na `main`:

1. **CI verde (✅):** o projeto precisa compilar. Com ❌, o botão de merge fica bloqueado.
2. **Aprovação de outra pessoa da equipe dona da pasta:** **ninguém aprova o próprio PR**, nem com a CI verde.
   O GitHub pede a revisão da equipe certa automaticamente (veja `.github/CODEOWNERS`):
   - `frontend/` → `equipe-ux`
   - `backend/` → `equipe-algoritmo`
   - `database/` → `equipe-dados`
   - demais arquivos → qualquer uma das duas

| CI | Aprovação de outra pessoa | Pode fazer merge? |
| --- | --- | --- |
| ❌ | não | ❌ não |
| ❌ | sim | ❌ não: a CI está vermelha |
| ✅ | não | ❌ não: falta aprovação |
| ✅ | sim | ✅ **sim** |

Uma regra não substitui a outra. As duas são obrigatórias, e o GitHub bloqueia o merge até as duas serem cumpridas.

### Como revisar o PR de um colega

1. Abra o PR e clique na aba **Files changed** para ver o que mudou.
2. Leia a seção **Como validar** da descrição e, se possível, teste localmente:
   ```bash
   git fetch
   git switch nome-da-branch
   ```
3. Para comentar uma linha, passe o mouse sobre ela e clique no **+**.
4. Clique em **Review changes** (canto superior direito) e escolha:
   - **Approve**: está tudo certo;
   - **Request changes**: precisa corrigir algo antes de entrar;
   - **Comment**: só um comentário, sem aprovar nem bloquear.

Se você pediu alterações, o autor corrige na mesma branch e a revisão é feita de novo.

## Regras

- Nada de push direto na `main`.
- Nunca commitar `.env`, senhas ou tokens. Use `.env.example` com valores fictícios.
- Decisões técnicas importantes ficam registradas em [`docs/decisoes.md`](docs/decisoes.md). Por exemplo, a escolha da stack de backend.
