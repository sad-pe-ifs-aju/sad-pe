#!/usr/bin/env bash
# Cria o usuário que a aplicação (backend) usa para acessar o banco.
#
# Privilégios MÍNIMOS: só ler e alterar dados (SELECT, INSERT, UPDATE, DELETE).
# A aplicação NÃO pode criar, alterar ou apagar tabelas. Mudanças de estrutura
# são feitas por script revisado em PR, nunca pelo Hibernate (use
# spring.jpa.hibernate.ddl-auto=validate ou none).
#
# Este arquivo é carregado (via source) pelo entrypoint do MySQL na primeira
# inicialização, depois dos arquivos .sql. A senha vem do secret db_app_password.
# Ele NÃO deve ser executável (chmod -x): só assim o entrypoint o carrega com
# `source` e as funções docker_process_sql e mysql_note ficam disponíveis.

APP_USER="sadpe_app"
SECRET_FILE="/run/secrets/db_app_password"

if [ ! -s "$SECRET_FILE" ]; then
  echo >&2 "ERRO: secret $SECRET_FILE ausente ou vazio. Veja docs/guia-banco-de-dados.md"
  exit 1
fi

# Lê a senha e escapa \ e ' para usar dentro de uma string SQL
APP_PASSWORD="$(tr -d '\r\n' < "$SECRET_FILE")"
APP_PASSWORD_SQL="${APP_PASSWORD//\\/\\\\}"
APP_PASSWORD_SQL="${APP_PASSWORD_SQL//\'/\\\'}"

mysql_note "Criando usuário '${APP_USER}' com privilégios mínimos em '${MYSQL_DATABASE}'"

docker_process_sql --database=mysql <<-EOSQL
	CREATE USER '${APP_USER}'@'%' IDENTIFIED BY '${APP_PASSWORD_SQL}';
	GRANT SELECT, INSERT, UPDATE, DELETE ON \`${MYSQL_DATABASE}\`.* TO '${APP_USER}'@'%';
EOSQL
