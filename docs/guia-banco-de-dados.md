# Guia do banco de dados

O banco do SAD-PE é um **MySQL 8.4** que roda em container, configurado no
[`docker-compose.yml`](../docker-compose.yml) da raiz do repositório.

> ⚠️ **O banco tem dados reais de alunos (LGPD).** Mesmo sem nomes, sexo, idade, município,
> cota, auxílio estudantil e notas são dados pessoais, e muitos são de menores de idade.
> **Esses dados nunca entram no git.** Leia a seção [Dados de alunos](#dados-de-alunos).

---

## 1. Rodando na sua máquina

Pré-requisito: **Docker** com o plugin `docker compose`.

### Primeira vez

1. **Crie as senhas.** Ficam na pasta `secrets/`, que o git ignora:

   ```bash
   mkdir -p secrets && chmod 700 secrets
   openssl rand -base64 33 | tr -d '/+=\n' > secrets/db_root_password.txt
   openssl rand -base64 33 | tr -d '/+=\n' > secrets/db_app_password.txt
   chmod 644 secrets/*.txt
   ```

   O `644` é necessário porque o MySQL dentro do container precisa ler o arquivo.
   A pasta com `700` impede que outros usuários da máquina cheguem até ele.

2. **(Opcional) Coloque o arquivo de dados de alunos** em
   `database/init/03-dados-alunos.sql.gz`. Peça o arquivo à `equipe-algoritmo`
   **por um canal privado**, nunca pelo GitHub nem por grupo aberto.
   Sem ele, o banco sobe só com a estrutura e as tabelas de domínio, o que basta
   para desenvolver.

3. **Suba o banco:**

   ```bash
   docker compose up -d
   ```

   Na primeira vez, ele carrega tudo sozinho (cerca de 10 segundos). Para acompanhar:
   `docker compose logs -f db`. Está pronto quando `docker compose ps` mostrar **healthy**.

### Dia a dia

| Quero… | Comando |
|---|---|
| Ligar o banco | `docker compose up -d` |
| Desligar (mantém os dados) | `docker compose down` |
| Ver se está saudável | `docker compose ps` |
| Ver os logs | `docker compose logs -f db` |
| Abrir o MySQL como root | `docker compose exec db sh -c 'mysql -uroot -p"$(cat /run/secrets/db_root_password)" escola'` |
| **Apagar tudo e recarregar do zero** | `docker compose down -v && docker compose up -d` |

> ⚠️ `down -v` **apaga o volume com todos os dados**. Use só para recomeçar do zero.

---

## 2. Conectando o backend

| Item | Valor |
|---|---|
| Host | `localhost` (backend rodando na sua máquina) ou `db` (backend em container, na rede `backend`) |
| Porta | `3306` (mude com `DB_PORT` num arquivo `.env`, se a porta estiver ocupada) |
| Banco | `escola` |
| Usuário | `sadpe_app` |
| Senha | conteúdo de `secrets/db_app_password.txt` |

Exemplo para o Spring Boot (`application.properties`), lendo a senha de variável de ambiente:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/escola
spring.datasource.username=sadpe_app
spring.datasource.password=${DB_PASSWORD}
# O usuário da aplicação NÃO pode alterar tabelas (de propósito).
# O Hibernate só confere se as entidades batem com o banco:
spring.jpa.hibernate.ddl-auto=validate
```

O driver do MySQL é a dependência `com.mysql:mysql-connector-j` no `pom.xml`.

---

## 3. Como os arquivos se organizam

```
database/
├── conf/my.cnf               → configuração do MySQL (charset, segurança, memória)
└── init/                     → carga inicial, executada em ordem alfabética
    ├── 01-schema.sql         → tabelas, triggers e views (sem dados)        ✅ no git
    ├── 02-dominio.sql        → cursos, critérios, pesos… (sem dado pessoal)  ✅ no git
    ├── 03-dados-alunos.sql.gz→ dados de alunos                               ❌ FORA do git
    └── 04-usuario-app.sh     → cria o usuário sadpe_app                      ✅ no git
```

A pasta `init/` **só roda quando o volume está vazio** (primeira vez ou depois de `down -v`).
Editar um desses arquivos não muda um banco que já existe.

### Mudando a estrutura (nova tabela, nova coluna…)

1. Altere `database/init/01-schema.sql` (e as entidades JPA correspondentes).
2. Teste com `docker compose down -v && docker compose up -d`.
3. Abra um PR. A CI do banco confere se o esquema carrega sem erros.
4. No servidor, aplique a mudança com um `ALTER TABLE` revisado, **sem** `down -v`.

---

## 4. Segurança: o que já está configurado

| Proteção | Por quê |
|---|---|
| Senhas em `secrets/` (arquivos), não em variáveis | Não aparecem no `docker inspect`, nos logs nem no git |
| Porta só em `127.0.0.1` | O banco não fica acessível pela internet, nem no servidor |
| `root` só entra de dentro do container | Uma senha root vazada não serve de fora |
| Aplicação usa `sadpe_app` com `SELECT/INSERT/UPDATE/DELETE` | Uma falha na API não consegue apagar tabelas, criar usuários nem ler outros bancos |
| Views com `SQL SECURITY INVOKER` | A view não dá à aplicação permissões de root |
| `local_infile=0`, `secure_file_priv=NULL` | Bloqueia ler e escrever arquivos do servidor via SQL |
| X Protocol (porta 33060) desligado | Menos portas abertas |
| Container somente leitura, sem capacidades extras, `no-new-privileges` | Se alguém invadir o MySQL, fica preso num container quase sem poderes |
| Limite de memória (1 GB) e de processos | O banco não derruba o servidor inteiro |
| Imagem com versão fixa (`mysql:8.4.13`) | Nenhuma atualização surpresa quebra o banco |

---

## 5. Subindo no servidor

1. Clone o repositório no servidor e crie as senhas (passo 1.1), **com valores novos**,
   diferentes dos de desenvolvimento.
2. Copie o arquivo de dados direto da sua máquina para o servidor, por SSH:

   ```bash
   scp database/init/03-dados-alunos.sql.gz usuario@servidor:caminho/sad-pe/database/init/
   ```

3. `docker compose up -d` e confira `docker compose ps`.
4. **Firewall:** libere só as portas da aplicação (ex.: 22, 80, 443). A 3306 já não
   está exposta, mas o firewall é uma segunda barreira.
5. Para acessar o banco do servidor pelo seu computador (DBeaver, Workbench…), use um
   **túnel SSH** em vez de abrir a porta:

   ```bash
   ssh -L 3307:127.0.0.1:3306 usuario@servidor
   ```

   Enquanto o túnel estiver aberto, conecte em `localhost:3307` com o usuário `sadpe_app`.

### Backup

```bash
docker compose exec db sh -c 'mysqldump -uroot -p"$(cat /run/secrets/db_root_password)" --single-transaction --routines --triggers escola' | gzip > backup-$(date +%F).sql.gz
```

O backup **contém dados pessoais**: guarde fora do repositório, em local com acesso restrito.

---

## Dados de alunos

- **Nunca** commite dumps de banco. O `.gitignore` já bloqueia `*.sql` e `*.sql.gz`
  (exceto o esquema e o domínio), e a CI do banco falha se dados de alunos aparecerem no repositório.
- Compartilhe o arquivo só com quem precisa, por canal privado.
- Não coloque dados reais em issues, PRs, prints ou mensagens de commit.
