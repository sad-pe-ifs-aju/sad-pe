-- =============================================================================
-- SAD-PE: esquema do banco `escola` (somente estrutura, SEM dados)
-- =============================================================================
-- Executado automaticamente pelo container MySQL na PRIMEIRA inicialização
-- (volume vazio). Ordem de carga em database/init/:
--   01-schema.sql          → tabelas, triggers e views (este arquivo)
--   02-dominio.sql         → tabelas de referência (cursos, critérios, pesos…)
--   03-dados-alunos.sql.gz → dados de alunos — NÃO vai para o git (LGPD)
--   04-usuario-app.sh      → cria o usuário da aplicação com privilégios mínimos
--
-- O banco é criado pelo docker-compose (MYSQL_DATABASE), por isso este arquivo
-- não tem CREATE DATABASE / USE.
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- -----------------------------------------------------------------------------
-- Tabelas
-- -----------------------------------------------------------------------------
CREATE TABLE `alunos` (
  `id_aluno` bigint NOT NULL,
  `id_curso` int NOT NULL,
  `ano_ingresso` smallint NOT NULL,
  `id_forma_ingresso` int NOT NULL,
  `codigo_cota` varchar(10) NOT NULL,
  `sexo` char(1) NOT NULL,
  `idade_ingresso` tinyint NOT NULL,
  `id_municipio` int NOT NULL,
  `escola_origem_publica` tinyint(1) NOT NULL,
  `distancia_campus_km` decimal(6,1) DEFAULT NULL,
  `nota_processo_seletivo` decimal(4,1) DEFAULT NULL,
  `recebe_auxilio_estudantil` tinyint(1) NOT NULL,
  `total_retencoes` tinyint NOT NULL,
  `id_situacao_vinculo` int NOT NULL,
  `ano_saida` smallint DEFAULT NULL,
  `id_motivo_saida` int DEFAULT NULL,
  PRIMARY KEY (`id_aluno`),
  KEY `id_curso` (`id_curso`),
  KEY `id_forma_ingresso` (`id_forma_ingresso`),
  KEY `codigo_cota` (`codigo_cota`),
  KEY `id_municipio` (`id_municipio`),
  KEY `id_situacao_vinculo` (`id_situacao_vinculo`),
  KEY `id_motivo_saida` (`id_motivo_saida`),
  CONSTRAINT `alunos_ibfk_1` FOREIGN KEY (`id_curso`) REFERENCES `cursos` (`id_curso`),
  CONSTRAINT `alunos_ibfk_2` FOREIGN KEY (`id_forma_ingresso`) REFERENCES `formas_ingresso` (`id_forma_ingresso`),
  CONSTRAINT `alunos_ibfk_3` FOREIGN KEY (`codigo_cota`) REFERENCES `modalidades_cota` (`codigo_cota`),
  CONSTRAINT `alunos_ibfk_4` FOREIGN KEY (`id_municipio`) REFERENCES `municipios` (`id_municipio`),
  CONSTRAINT `alunos_ibfk_5` FOREIGN KEY (`id_situacao_vinculo`) REFERENCES `situacoes_vinculo` (`id_situacao_vinculo`),
  CONSTRAINT `alunos_ibfk_6` FOREIGN KEY (`id_motivo_saida`) REFERENCES `motivos_saida` (`id_motivo_saida`),
  CONSTRAINT `alunos_chk_1` CHECK ((`sexo` in (_utf8mb4'M',_utf8mb4'F'))),
  CONSTRAINT `alunos_chk_2` CHECK ((`escola_origem_publica` in (0,1))),
  CONSTRAINT `alunos_chk_3` CHECK ((`recebe_auxilio_estudantil` in (0,1)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `atendimentos` (
  `id_atendimento` bigint NOT NULL AUTO_INCREMENT,
  `id_aluno` bigint NOT NULL,
  `id_intervencao` int NOT NULL,
  `id_situacao_atendimento` int NOT NULL,
  `id_resultado_atendimento` int NOT NULL,
  `data_inicio` date NOT NULL,
  `data_fim` date DEFAULT NULL,
  `id_execucao` int DEFAULT NULL,
  `observacao` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id_atendimento`),
  KEY `id_situacao_atendimento` (`id_situacao_atendimento`),
  KEY `id_resultado_atendimento` (`id_resultado_atendimento`),
  KEY `id_execucao` (`id_execucao`,`id_aluno`),
  KEY `idx_atend_aluno` (`id_aluno`),
  KEY `idx_atend_interv` (`id_intervencao`),
  CONSTRAINT `atendimentos_ibfk_1` FOREIGN KEY (`id_aluno`) REFERENCES `alunos` (`id_aluno`),
  CONSTRAINT `atendimentos_ibfk_2` FOREIGN KEY (`id_intervencao`) REFERENCES `intervencoes` (`id_intervencao`),
  CONSTRAINT `atendimentos_ibfk_3` FOREIGN KEY (`id_situacao_atendimento`) REFERENCES `situacoes_atendimento` (`id_situacao_atendimento`),
  CONSTRAINT `atendimentos_ibfk_4` FOREIGN KEY (`id_resultado_atendimento`) REFERENCES `resultados_atendimento` (`id_resultado_atendimento`),
  CONSTRAINT `atendimentos_ibfk_5` FOREIGN KEY (`id_execucao`, `id_aluno`) REFERENCES `priorizacao_aluno` (`id_execucao`, `id_aluno`),
  CONSTRAINT `atendimentos_chk_1` CHECK (((`data_fim` is null) or (`data_fim` >= `data_inicio`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `campi` (
  `id_campus` int NOT NULL,
  `nome` varchar(100) NOT NULL,
  PRIMARY KEY (`id_campus`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `componentes` (
  `id_componente` int NOT NULL,
  `nome` varchar(100) NOT NULL,
  `id_nucleo` int NOT NULL,
  `peso_exatas` decimal(4,2) NOT NULL,
  PRIMARY KEY (`id_componente`),
  UNIQUE KEY `nome` (`nome`),
  KEY `id_nucleo` (`id_nucleo`),
  CONSTRAINT `componentes_ibfk_1` FOREIGN KEY (`id_nucleo`) REFERENCES `nucleos` (`id_nucleo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `conjuntos_peso` (
  `id_conjunto_peso` int NOT NULL,
  `nome` varchar(60) NOT NULL,
  PRIMARY KEY (`id_conjunto_peso`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `criterios_priorizacao` (
  `id_criterio` int NOT NULL,
  `codigo` varchar(10) NOT NULL,
  `nome` varchar(60) NOT NULL,
  PRIMARY KEY (`id_criterio`),
  UNIQUE KEY `codigo` (`codigo`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `cursos` (
  `id_curso` int NOT NULL,
  `nome` varchar(100) NOT NULL,
  `id_eixo` int NOT NULL,
  `id_turno` int NOT NULL,
  `id_campus` int NOT NULL,
  `vagas_anuais` int NOT NULL,
  `duracao_anos` int NOT NULL,
  PRIMARY KEY (`id_curso`),
  KEY `id_eixo` (`id_eixo`),
  KEY `id_turno` (`id_turno`),
  KEY `id_campus` (`id_campus`),
  CONSTRAINT `cursos_ibfk_1` FOREIGN KEY (`id_eixo`) REFERENCES `eixos_tecnologicos` (`id_eixo`),
  CONSTRAINT `cursos_ibfk_2` FOREIGN KEY (`id_turno`) REFERENCES `turnos` (`id_turno`),
  CONSTRAINT `cursos_ibfk_3` FOREIGN KEY (`id_campus`) REFERENCES `campi` (`id_campus`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `dependencias` (
  `id_dependencia` int NOT NULL,
  `id_aluno` bigint NOT NULL,
  `id_disciplina` int NOT NULL,
  `ano_letivo` smallint NOT NULL,
  `nota_final` decimal(3,1) NOT NULL,
  PRIMARY KEY (`id_dependencia`),
  UNIQUE KEY `id_aluno` (`id_aluno`,`id_disciplina`),
  KEY `id_disciplina` (`id_disciplina`),
  CONSTRAINT `dependencias_ibfk_1` FOREIGN KEY (`id_aluno`) REFERENCES `alunos` (`id_aluno`),
  CONSTRAINT `dependencias_ibfk_2` FOREIGN KEY (`id_disciplina`) REFERENCES `disciplinas` (`id_disciplina`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `disciplinas` (
  `id_disciplina` int NOT NULL,
  `codigo` varchar(10) NOT NULL,
  `id_curso` int NOT NULL,
  `serie` tinyint NOT NULL,
  `id_componente` int NOT NULL,
  `carga_horaria` int NOT NULL,
  PRIMARY KEY (`id_disciplina`),
  UNIQUE KEY `codigo` (`codigo`),
  KEY `id_curso` (`id_curso`),
  KEY `id_componente` (`id_componente`),
  CONSTRAINT `disciplinas_ibfk_1` FOREIGN KEY (`id_curso`) REFERENCES `cursos` (`id_curso`),
  CONSTRAINT `disciplinas_ibfk_2` FOREIGN KEY (`id_componente`) REFERENCES `componentes` (`id_componente`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `eixos_tecnologicos` (
  `id_eixo` int NOT NULL,
  `nome` varchar(100) NOT NULL,
  PRIMARY KEY (`id_eixo`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `execucoes_priorizacao` (
  `id_execucao` int NOT NULL AUTO_INCREMENT,
  `ano_letivo` smallint NOT NULL,
  `bimestre` tinyint NOT NULL,
  `id_conjunto_peso` int NOT NULL,
  `executada_em` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_execucao`),
  KEY `id_conjunto_peso` (`id_conjunto_peso`),
  CONSTRAINT `execucoes_priorizacao_ibfk_1` FOREIGN KEY (`id_conjunto_peso`) REFERENCES `conjuntos_peso` (`id_conjunto_peso`),
  CONSTRAINT `execucoes_priorizacao_chk_1` CHECK ((`bimestre` between 1 and 4))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `executores` (
  `id_executor` int NOT NULL,
  `nome` varchar(100) NOT NULL,
  PRIMARY KEY (`id_executor`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `formas_ingresso` (
  `id_forma_ingresso` int NOT NULL,
  `nome` varchar(100) NOT NULL,
  PRIMARY KEY (`id_forma_ingresso`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `intervencoes` (
  `id_intervencao` int NOT NULL,
  `codigo` varchar(10) NOT NULL,
  `nome` varchar(120) NOT NULL,
  `id_tipo_intervencao` int NOT NULL,
  `id_executor` int NOT NULL,
  `descricao_gatilho` varchar(255) NOT NULL,
  `ativa` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id_intervencao`),
  UNIQUE KEY `codigo` (`codigo`),
  UNIQUE KEY `nome` (`nome`),
  KEY `id_tipo_intervencao` (`id_tipo_intervencao`),
  KEY `id_executor` (`id_executor`),
  CONSTRAINT `intervencoes_ibfk_1` FOREIGN KEY (`id_tipo_intervencao`) REFERENCES `tipos_intervencao` (`id_tipo_intervencao`),
  CONSTRAINT `intervencoes_ibfk_2` FOREIGN KEY (`id_executor`) REFERENCES `executores` (`id_executor`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `limites_urgencia` (
  `id_conjunto_peso` int NOT NULL,
  `bimestre` tinyint NOT NULL,
  `id_nivel_urgencia` int NOT NULL,
  `score_minimo` decimal(5,2) NOT NULL,
  PRIMARY KEY (`id_conjunto_peso`,`bimestre`,`id_nivel_urgencia`),
  KEY `id_nivel_urgencia` (`id_nivel_urgencia`),
  CONSTRAINT `limites_urgencia_ibfk_1` FOREIGN KEY (`id_conjunto_peso`) REFERENCES `conjuntos_peso` (`id_conjunto_peso`),
  CONSTRAINT `limites_urgencia_ibfk_2` FOREIGN KEY (`id_nivel_urgencia`) REFERENCES `niveis_urgencia` (`id_nivel_urgencia`),
  CONSTRAINT `limites_urgencia_chk_1` CHECK ((`bimestre` between 1 and 4))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `matriculas_serie` (
  `id_matricula_serie` int NOT NULL,
  `id_aluno` bigint NOT NULL,
  `ano_letivo` smallint NOT NULL,
  `serie` tinyint NOT NULL,
  `id_situacao_serie` int NOT NULL,
  PRIMARY KEY (`id_matricula_serie`),
  UNIQUE KEY `id_aluno` (`id_aluno`,`ano_letivo`),
  KEY `id_situacao_serie` (`id_situacao_serie`),
  CONSTRAINT `matriculas_serie_ibfk_1` FOREIGN KEY (`id_aluno`) REFERENCES `alunos` (`id_aluno`),
  CONSTRAINT `matriculas_serie_ibfk_2` FOREIGN KEY (`id_situacao_serie`) REFERENCES `situacoes_serie` (`id_situacao_serie`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `modalidades_cota` (
  `codigo_cota` varchar(10) NOT NULL,
  PRIMARY KEY (`codigo_cota`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `motivos_saida` (
  `id_motivo_saida` int NOT NULL,
  `nome` varchar(100) NOT NULL,
  PRIMARY KEY (`id_motivo_saida`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `municipios` (
  `id_municipio` int NOT NULL,
  `nome` varchar(100) NOT NULL,
  PRIMARY KEY (`id_municipio`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `niveis_urgencia` (
  `id_nivel_urgencia` int NOT NULL,
  `nome` varchar(30) NOT NULL,
  PRIMARY KEY (`id_nivel_urgencia`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `notas` (
  `id_nota` int NOT NULL,
  `id_matricula_serie` int NOT NULL,
  `id_disciplina` int NOT NULL,
  `media_anual` decimal(3,1) DEFAULT NULL,
  `prova_final` decimal(3,1) DEFAULT NULL,
  `media_final` decimal(3,1) DEFAULT NULL,
  `frequencia_pct` decimal(4,1) DEFAULT NULL,
  `id_situacao_nota` int NOT NULL,
  PRIMARY KEY (`id_nota`),
  UNIQUE KEY `id_matricula_serie` (`id_matricula_serie`,`id_disciplina`),
  KEY `id_disciplina` (`id_disciplina`),
  KEY `id_situacao_nota` (`id_situacao_nota`),
  CONSTRAINT `notas_ibfk_1` FOREIGN KEY (`id_matricula_serie`) REFERENCES `matriculas_serie` (`id_matricula_serie`),
  CONSTRAINT `notas_ibfk_2` FOREIGN KEY (`id_disciplina`) REFERENCES `disciplinas` (`id_disciplina`),
  CONSTRAINT `notas_ibfk_3` FOREIGN KEY (`id_situacao_nota`) REFERENCES `situacoes_nota` (`id_situacao_nota`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `notas_bimestre` (
  `id_nota` int NOT NULL,
  `bimestre` tinyint NOT NULL,
  `valor` decimal(3,1) NOT NULL,
  PRIMARY KEY (`id_nota`,`bimestre`),
  CONSTRAINT `notas_bimestre_ibfk_1` FOREIGN KEY (`id_nota`) REFERENCES `notas` (`id_nota`),
  CONSTRAINT `notas_bimestre_chk_1` CHECK ((`bimestre` between 1 and 4))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `nucleos` (
  `id_nucleo` int NOT NULL,
  `nome` varchar(50) NOT NULL,
  PRIMARY KEY (`id_nucleo`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `pesos_criterio` (
  `id_conjunto_peso` int NOT NULL,
  `id_criterio` int NOT NULL,
  `peso` decimal(5,4) NOT NULL,
  PRIMARY KEY (`id_conjunto_peso`,`id_criterio`),
  KEY `id_criterio` (`id_criterio`),
  CONSTRAINT `pesos_criterio_ibfk_1` FOREIGN KEY (`id_conjunto_peso`) REFERENCES `conjuntos_peso` (`id_conjunto_peso`),
  CONSTRAINT `pesos_criterio_ibfk_2` FOREIGN KEY (`id_criterio`) REFERENCES `criterios_priorizacao` (`id_criterio`),
  CONSTRAINT `pesos_criterio_chk_1` CHECK (((`peso` > 0) and (`peso` <= 1)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `priorizacao_aluno` (
  `id_execucao` int NOT NULL,
  `id_aluno` bigint NOT NULL,
  `posicao` int NOT NULL,
  PRIMARY KEY (`id_execucao`,`id_aluno`),
  UNIQUE KEY `id_execucao` (`id_execucao`,`posicao`),
  KEY `id_aluno` (`id_aluno`),
  CONSTRAINT `priorizacao_aluno_ibfk_1` FOREIGN KEY (`id_execucao`) REFERENCES `execucoes_priorizacao` (`id_execucao`),
  CONSTRAINT `priorizacao_aluno_ibfk_2` FOREIGN KEY (`id_aluno`) REFERENCES `alunos` (`id_aluno`),
  CONSTRAINT `chk_posicao` CHECK ((`posicao` >= 1))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `priorizacao_criterio` (
  `id_execucao` int NOT NULL,
  `id_aluno` bigint NOT NULL,
  `id_criterio` int NOT NULL,
  `nota` tinyint NOT NULL,
  PRIMARY KEY (`id_execucao`,`id_aluno`,`id_criterio`),
  KEY `id_criterio` (`id_criterio`),
  CONSTRAINT `priorizacao_criterio_ibfk_1` FOREIGN KEY (`id_execucao`, `id_aluno`) REFERENCES `priorizacao_aluno` (`id_execucao`, `id_aluno`),
  CONSTRAINT `priorizacao_criterio_ibfk_2` FOREIGN KEY (`id_criterio`) REFERENCES `criterios_priorizacao` (`id_criterio`),
  CONSTRAINT `priorizacao_criterio_chk_1` CHECK ((`nota` between 0 and 100))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `resultados_atendimento` (
  `id_resultado_atendimento` int NOT NULL,
  `nome` varchar(50) NOT NULL,
  PRIMARY KEY (`id_resultado_atendimento`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `situacoes_atendimento` (
  `id_situacao_atendimento` int NOT NULL,
  `nome` varchar(50) NOT NULL,
  PRIMARY KEY (`id_situacao_atendimento`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `situacoes_nota` (
  `id_situacao_nota` int NOT NULL,
  `nome` varchar(50) NOT NULL,
  PRIMARY KEY (`id_situacao_nota`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `situacoes_serie` (
  `id_situacao_serie` int NOT NULL,
  `nome` varchar(50) NOT NULL,
  PRIMARY KEY (`id_situacao_serie`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `situacoes_vinculo` (
  `id_situacao_vinculo` int NOT NULL,
  `nome` varchar(100) NOT NULL,
  PRIMARY KEY (`id_situacao_vinculo`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `tipos_intervencao` (
  `id_tipo_intervencao` int NOT NULL,
  `nome` varchar(50) NOT NULL,
  PRIMARY KEY (`id_tipo_intervencao`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `turnos` (
  `id_turno` int NOT NULL,
  `nome` varchar(50) NOT NULL,
  PRIMARY KEY (`id_turno`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------------------------------
-- Triggers: um conjunto de pesos já usado numa execução de priorização não pode
-- mais ser alterado (garante que resultados antigos continuem explicáveis).
-- -----------------------------------------------------------------------------
DELIMITER ;;
CREATE TRIGGER `trg_limites_bi` BEFORE INSERT ON `limites_urgencia` FOR EACH ROW
BEGIN
  IF EXISTS (SELECT 1 FROM execucoes_priorizacao WHERE id_conjunto_peso = NEW.id_conjunto_peso) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Conjunto ja usado em execucao; crie um novo conjunto';
  END IF;
END;;

CREATE TRIGGER `trg_limites_bu` BEFORE UPDATE ON `limites_urgencia` FOR EACH ROW
BEGIN
  IF EXISTS (SELECT 1 FROM execucoes_priorizacao WHERE id_conjunto_peso = OLD.id_conjunto_peso) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Conjunto ja usado em execucao; crie um novo conjunto';
  END IF;
END;;

CREATE TRIGGER `trg_limites_bd` BEFORE DELETE ON `limites_urgencia` FOR EACH ROW
BEGIN
  IF EXISTS (SELECT 1 FROM execucoes_priorizacao WHERE id_conjunto_peso = OLD.id_conjunto_peso) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Conjunto ja usado em execucao; crie um novo conjunto';
  END IF;
END;;

CREATE TRIGGER `trg_pesos_bi` BEFORE INSERT ON `pesos_criterio` FOR EACH ROW
BEGIN
  IF EXISTS (SELECT 1 FROM execucoes_priorizacao WHERE id_conjunto_peso = NEW.id_conjunto_peso) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Conjunto ja usado em execucao; crie um novo conjunto';
  END IF;
END;;

CREATE TRIGGER `trg_pesos_bu` BEFORE UPDATE ON `pesos_criterio` FOR EACH ROW
BEGIN
  IF EXISTS (SELECT 1 FROM execucoes_priorizacao WHERE id_conjunto_peso = OLD.id_conjunto_peso) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Conjunto ja usado em execucao; crie um novo conjunto';
  END IF;
END;;

CREATE TRIGGER `trg_pesos_bd` BEFORE DELETE ON `pesos_criterio` FOR EACH ROW
BEGIN
  IF EXISTS (SELECT 1 FROM execucoes_priorizacao WHERE id_conjunto_peso = OLD.id_conjunto_peso) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Conjunto ja usado em execucao; crie um novo conjunto';
  END IF;
END;;

DELIMITER ;

-- -----------------------------------------------------------------------------
-- Views
-- SQL SECURITY INVOKER: a view roda com as permissões de QUEM consulta, e não
-- de quem a criou (root). Assim o usuário da aplicação não ganha privilégios
-- extras através das views.
-- -----------------------------------------------------------------------------

-- Notas dos 4 bimestres lado a lado.
-- Usa LEFT JOIN pela chave primária em vez de GROUP BY: assim o MySQL consegue
-- aplicar o filtro (ex.: notas de UM aluno) direto na view, sem montar as
-- ~97 mil linhas a cada consulta (~0,23 s → ~0,0005 s por aluno).
CREATE SQL SECURITY INVOKER VIEW `vw_notas_pivot` AS
SELECT n.id_nota,
       b1.valor AS nota_b1,
       b2.valor AS nota_b2,
       b3.valor AS nota_b3,
       b4.valor AS nota_b4
FROM notas n
LEFT JOIN notas_bimestre b1 ON b1.id_nota = n.id_nota AND b1.bimestre = 1
LEFT JOIN notas_bimestre b2 ON b2.id_nota = n.id_nota AND b2.bimestre = 2
LEFT JOIN notas_bimestre b3 ON b3.id_nota = n.id_nota AND b3.bimestre = 3
LEFT JOIN notas_bimestre b4 ON b4.id_nota = n.id_nota AND b4.bimestre = 4;

-- Matrículas por série, com quantas vezes o aluno cursou a série e quantas
-- reprovações teve nela.
CREATE SQL SECURITY INVOKER VIEW `vw_matriculas_serie` AS
SELECT m.id_matricula_serie,
       m.id_aluno,
       m.ano_letivo,
       m.serie,
       ROW_NUMBER() OVER (PARTITION BY m.id_aluno, m.serie ORDER BY m.ano_letivo) AS vez_na_serie,
       m.id_situacao_serie,
       COALESCE(r.qtd, 0) AS qtd_reprovacoes
FROM matriculas_serie m
LEFT JOIN (
    SELECT n.id_matricula_serie, COUNT(*) AS qtd
    FROM notas n
    JOIN situacoes_nota s ON s.id_situacao_nota = n.id_situacao_nota
    WHERE s.nome LIKE 'Reprovado%'
    GROUP BY n.id_matricula_serie
) r ON r.id_matricula_serie = m.id_matricula_serie;

-- Série em que o aluno está matriculado atualmente.
CREATE SQL SECURITY INVOKER VIEW `vw_serie_atual` AS
SELECT m.id_aluno,
       m.serie AS serie_atual
FROM matriculas_serie m
JOIN situacoes_serie s ON s.id_situacao_serie = m.id_situacao_serie
WHERE s.nome = 'Em curso';

-- Dependências com a situação calculada pela nota final.
CREATE SQL SECURITY INVOKER VIEW `vw_dependencias` AS
SELECT d.id_dependencia,
       d.id_aluno,
       d.id_disciplina,
       d.ano_letivo,
       d.nota_final,
       CASE WHEN d.nota_final >= 6 THEN 'Aprovado' ELSE 'Reprovado' END AS situacao
FROM dependencias d;

-- Resumo dos atendimentos de cada aluno (ignora os cancelados: situação 3).
CREATE SQL SECURITY INVOKER VIEW `vw_aluno_intervencao` AS
SELECT id_aluno,
       COUNT(*) AS qtd_atendimentos,
       SUM(id_situacao_atendimento = 2) AS qtd_concluidos,
       MAX(data_inicio) AS ultimo_atendimento
FROM atendimentos
WHERE id_situacao_atendimento <> 3
GROUP BY id_aluno;

-- Alunos com atendimentos concluídos (2) que não tiveram melhora (resultado 3).
CREATE SQL SECURITY INVOKER VIEW `vw_intervencoes_sem_efeito` AS
SELECT id_aluno,
       COUNT(*) AS qtd_sem_melhora
FROM atendimentos
WHERE id_situacao_atendimento = 2
  AND id_resultado_atendimento = 3
GROUP BY id_aluno;

-- Quantidade de atendimentos por intervenção, tipo, executor, situação e resultado.
CREATE SQL SECURITY INVOKER VIEW `vw_atendimentos_por_intervencao` AS
SELECT i.codigo,
       i.nome  AS intervencao,
       t.nome  AS tipo,
       ex.nome AS executor,
       s.nome  AS situacao,
       r.nome  AS resultado,
       COUNT(*) AS qtd
FROM atendimentos a
JOIN intervencoes i            ON i.id_intervencao = a.id_intervencao
JOIN tipos_intervencao t       ON t.id_tipo_intervencao = i.id_tipo_intervencao
JOIN executores ex             ON ex.id_executor = i.id_executor
JOIN situacoes_atendimento s   ON s.id_situacao_atendimento = a.id_situacao_atendimento
JOIN resultados_atendimento r  ON r.id_resultado_atendimento = a.id_resultado_atendimento
GROUP BY i.codigo, i.nome, t.nome, ex.nome, s.nome, r.nome;

-- Contribuição de cada critério (nota × peso) para o score do aluno.
CREATE SQL SECURITY INVOKER VIEW `vw_explicacao_aluno` AS
SELECT pc.id_execucao,
       pc.id_aluno,
       cr.codigo AS criterio,
       cr.nome   AS nome_criterio,
       pc.nota,
       pe.peso,
       ROUND(pc.nota * pe.peso, 2) AS contribuicao
FROM priorizacao_criterio pc
JOIN execucoes_priorizacao ex ON ex.id_execucao = pc.id_execucao
JOIN pesos_criterio pe        ON pe.id_conjunto_peso = ex.id_conjunto_peso
                             AND pe.id_criterio = pc.id_criterio
JOIN criterios_priorizacao cr ON cr.id_criterio = pc.id_criterio;

-- Fila de priorização: score de cada aluno em cada execução e nível de urgência
-- (1 = abaixo do limite de Alta, 2 = Alta, 3 = Crítica).
CREATE SQL SECURITY INVOKER VIEW `vw_fila_priorizacao` AS
SELECT e.id_execucao,
       e.ano_letivo,
       e.bimestre,
       pa.id_aluno,
       pa.posicao,
       s.score,
       n.nome AS nivel_urgencia,
       (s.nota_freq = 100) AS faixa_topo
FROM execucoes_priorizacao e
JOIN priorizacao_aluno pa ON pa.id_execucao = e.id_execucao
JOIN (
    SELECT pc.id_execucao,
           pc.id_aluno,
           ROUND(SUM(pc.nota * pe.peso), 2) AS score,
           MAX(CASE WHEN pc.id_criterio = 1 THEN pc.nota END) AS nota_freq
    FROM priorizacao_criterio pc
    JOIN execucoes_priorizacao ex ON ex.id_execucao = pc.id_execucao
    JOIN pesos_criterio pe        ON pe.id_conjunto_peso = ex.id_conjunto_peso
                                 AND pe.id_criterio = pc.id_criterio
    GROUP BY pc.id_execucao, pc.id_aluno
) s ON s.id_execucao = pa.id_execucao AND s.id_aluno = pa.id_aluno
JOIN limites_urgencia la ON la.id_conjunto_peso = e.id_conjunto_peso
                        AND la.bimestre = e.bimestre
                        AND la.id_nivel_urgencia = 2
JOIN limites_urgencia lc ON lc.id_conjunto_peso = e.id_conjunto_peso
                        AND lc.bimestre = e.bimestre
                        AND lc.id_nivel_urgencia = 3
JOIN niveis_urgencia n ON n.id_nivel_urgencia = CASE
                              WHEN s.score >= lc.score_minimo THEN 3
                              WHEN s.score >= la.score_minimo THEN 2
                              ELSE 1
                          END;

-- Fila da execução mais recente, com curso, série atual e histórico de atendimentos.
CREATE SQL SECURITY INVOKER VIEW `vw_fila_atual` AS
SELECT f.id_execucao,
       f.ano_letivo,
       f.bimestre,
       f.posicao,
       f.id_aluno,
       c.nome AS curso,
       sa.serie_atual,
       f.score,
       f.nivel_urgencia,
       f.faixa_topo,
       COALESCE(ai.qtd_atendimentos, 0) AS qtd_atendimentos,
       (ai.id_aluno IS NOT NULL) AS ja_teve_intervencao,
       ai.ultimo_atendimento
FROM vw_fila_priorizacao f
JOIN alunos a                     ON a.id_aluno = f.id_aluno
JOIN cursos c                     ON c.id_curso = a.id_curso
LEFT JOIN vw_serie_atual sa       ON sa.id_aluno = f.id_aluno
LEFT JOIN vw_aluno_intervencao ai ON ai.id_aluno = f.id_aluno
WHERE f.id_execucao = (SELECT MAX(id_execucao) FROM execucoes_priorizacao);

-- Quantidade de alunos por nível de urgência em cada execução.
CREATE SQL SECURITY INVOKER VIEW `vw_urgencia_resumo` AS
SELECT id_execucao,
       ano_letivo,
       bimestre,
       nivel_urgencia,
       COUNT(*) AS qtd_estudantes,
       SUM(faixa_topo) AS qtd_faixa_topo
FROM vw_fila_priorizacao
GROUP BY id_execucao, ano_letivo, bimestre, nivel_urgencia;
