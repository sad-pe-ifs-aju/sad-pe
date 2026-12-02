# Decisões técnicas

Registre aqui as decisões importantes do projeto (da mais recente para a mais antiga).

## 2026-12-01 — Banco de dados em container (MySQL 8.4) e dados fora do git

**Decisão:** o banco roda em container MySQL 8.4 definido no `docker-compose.yml` da raiz. O script
do banco saiu de `backend/src/main/java/.../database/` e foi dividido em `database/init/`:
esquema (`01-schema.sql`) e dados de domínio (`02-dominio.sql`) ficam no git; os **dados de alunos**
(`03-dados-alunos.sql.gz`) ficam **fora do git** e são compartilhados por canal privado.
A aplicação acessa o banco com o usuário `sadpe_app`, que só lê e altera dados (não altera tabelas).
A view `vw_notas_pivot` foi reescrita sem `GROUP BY` para consultas por aluno ficarem ~480× mais rápidas.

**Motivo:** os dados de alunos são reais e pessoais (LGPD), e o repositório é público. O container
deixa o ambiente igual em todas as máquinas e no servidor. Detalhes em
[`guia-banco-de-dados.md`](guia-banco-de-dados.md).

## 2026-12-01 — Configuração do Swagger

**Decisão:** configurar a documentação da API REST com Springdoc OpenAPI e Swagger UI. A classe `SpringDocConfig`, no pacote `config`, define o título, a descrição e a versão da API.

**Motivo:** facilitar a consulta dos contratos da API e permitir que a equipe teste os endpoints conforme forem disponibilizados.

Com o backend em execução na porta padrão, a interface pode ser acessada em [Swagger UI](http://localhost:8080/swagger-ui/index.html).

## 2026-12-01 — Mapeamento das entidades com JPA Buddy

**Decisão:** usar o JPA Buddy para criar as entidades JPA a partir do esquema do banco de dados. As classes ficam no pacote `Model` e mapeiam tabelas, relacionamentos e chaves compostas quando aplicável.

**Motivo:** agilizar a criação dos mapeamentos iniciais e manter as entidades alinhadas ao esquema do banco.

## 2026-12-01 — Stack e organização do backend

**Decisão:** usar Java 21 com Spring Boot e Maven. A estrutura inicial agrupa o código por responsabilidade no pacote base `br.edu.ifs.sadpe`.

| Pasta em `backend/` | Responsabilidade |
| --- | --- |
| `src/main/java/br/edu/ifs/sadpe/` | Classe principal que inicializa a aplicação Spring Boot. |
| `src/main/java/br/edu/ifs/sadpe/config/` | Configurações da aplicação, incluindo a documentação OpenAPI. |
| `src/main/java/br/edu/ifs/sadpe/Model/` | Entidades JPA e classes de identificação de chaves compostas. |
| `src/main/java/br/edu/ifs/sadpe/rest/controller/` | Local reservado aos controladores da API REST. |
| `src/main/java/br/edu/ifs/sadpe/exception/` | Estrutura inicial para centralizar o tratamento de exceções da API. |
| `src/main/java/br/edu/ifs/sadpe/database/` | Script SQL com o esquema do banco de dados. |
| `src/main/resources/` | Recursos e propriedades da aplicação. |
| `src/test/java/` | Testes automatizados do backend. |

**Motivo:** aproveitar a integração do Spring Boot com Spring Web e Spring Data JPA e facilitar a localização do código à medida que a API evolui.

<!--
Modelo:

## AAAA-MM-DD — Título
**Decisão:** o que foi escolhido.
**Motivo:** por que essa opção e não as outras.
-->
