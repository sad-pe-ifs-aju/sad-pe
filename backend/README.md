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

O teste de inicialização existente pode ser executado com `.\mvnw.cmd test` usando a mesma configuração de banco.
