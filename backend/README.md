# Backend — SAD-PE

API Spring Boot com Java 21 e MySQL. Esta pasta é de responsabilidade da **`equipe-algoritmo`**.

## Executar localmente

O backend usa o banco existente `escola`, com a view `vw_fila_atual`. A URL padrão é `jdbc:mysql://127.0.0.1:3306/escola`. Para outra instância, defina `SPRING_DATASOURCE_URL`.

No PowerShell, configure uma conta que tenha acesso de leitura à view e execute o Maven Wrapper. Quando solicitado, informe a senha da conta MySQL.

```powershell
$env:SPRING_DATASOURCE_USERNAME = Read-Host 'Usuário do MySQL'
$senha = Read-Host 'Senha do MySQL' -AsSecureString
$env:SPRING_DATASOURCE_PASSWORD = [System.Net.NetworkCredential]::new('', $senha).Password
$env:SERVER_ADDRESS = '127.0.0.1'
.\mvnw.cmd spring-boot:run
```

A interface do Swagger abre em `http://localhost:8080/swagger-ui/index.html`.

Para usar a mesma configuração no terminal e no IntelliJ, você também pode criar
`backend/application-mysql-local.properties` com as propriedades
`spring.datasource.username` e `spring.datasource.password`. O arquivo é ignorado
pelo Git e é carregado ao executar o projeto a partir da raiz ou da pasta `backend`.

## Fila atual de priorização

`GET /api/priorizacao/fila-atual` devolve a lista ordenada por posição na execução atual. Uma fila vazia retorna `[]`. O campo `idAluno` é uma string para preservar a precisão do identificador MySQL `BIGINT` no JavaScript.

`GET /api/priorizacao/fila-atual/{idAluno}` devolve o dossiê de um estudante da execução mais recente: os campos da fila, `criterios[]` (`vw_explicacao_aluno`) e `disciplinas[]` (notas B1–B4 nulas quando ausentes, frequência e situação, da matrícula do ano letivo da execução). Retorna `404` se o identificador não estiver na fila atual e `503` em falha de consulta. Não há médias, faixas nem dados de atendimento.

O teste de inicialização existente pode ser executado com `.\mvnw.cmd test` usando a mesma configuração de banco.

## Indicadores complementares

`GET /api/indicadores/complementares` (somente leitura, sem autenticação) devolve dois blocos agregados, sem dados pessoais:

**`frequenciaFilaAtual`** — usa a execução mais recente (`vw_fila_atual`) e as notas da matrícula do mesmo `ano_letivo`.
- Por estudante: `SUM(frequencia_pct * carga_horaria) / SUM(carga_horaria)`, só com frequência não nula e carga horária positiva.
- Indicador geral (`frequenciaPonderadaMediaPct`): média aritmética dos estudantes, todos com o mesmo peso.
- É a frequência do **ano letivo** da execução, não do bimestre. Não há limite de 75%: ele não é regra institucional no banco.
- `estudantesNaFila`, `estudantesComDados` e `coberturaPct` mostram a base do cálculo. Fila vazia: ano, bimestre, média e cobertura `null`. Fila sem nenhuma frequência: média `null`, cobertura `0.00`.

**`atendimentos`** — todos os registros de `atendimentos` (sem recorte de execução/período).
- `porSituacao` (Em andamento, Concluído, Cancelado) e `porResultado` (Não avaliado, Com melhora, Sem melhora), sempre com as categorias listadas, mesmo com zero.
- `taxaMelhora`: `Com melhora / (Com melhora + Sem melhora)`, só atendimentos Concluídos com resultado avaliado. O `denominador` vai junto. Sem denominador, `taxaPct` é `null`, nunca `0`.

Falha de banco devolve `503` com corpo de erro (`ProblemDetail`), nunca zeros como se fosse sucesso.

Os testes (`mvnw test`) usam dados sintéticos e não precisam de banco: `IndicadoresComplementaresServiceTest` e `IndicadoresComplementaresControllerTest`.

## Intervenções e atendimentos

| Método e rota | Resposta |
| --- | --- |
| `GET /api/intervencoes` | Catálogo ativo com código, nome, executor e indicação de uso. |
| `GET /api/alunos/{idAluno}/atendimentos` | Histórico em ordem decrescente de data e ID. Um estudante existente sem registros recebe `[]`. |
| `POST /api/atendimentos` | Cria um atendimento e devolve `201` com o registro salvo. |

O POST recebe `idAluno` como string, `idIntervencao` como número e uma `observacao`
opcional de até 500 caracteres. O banco registra a data atual, a situação **Em andamento**
e o resultado **Não avaliado**. O registro fica vinculado ao estudante e à intervenção do catálogo.
Estudante inexistente retorna `404`, dados inválidos retornam `400` e intervenção indisponível retorna `409`.

A conta MySQL precisa de leitura no schema e permissão de `INSERT` em `atendimentos`.
O usuário de aplicação inicializado pelo Compose já tem essas permissões. Execute o fluxo
em ambiente local ou de demonstração com dados sintéticos. O login do frontend é demonstrativo.
