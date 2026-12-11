package br.edu.ifs.sadpe.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.TransactionException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

@ControllerAdvice
public class ControllerExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ControllerExceptionHandler.class);
    @ExceptionHandler({DataAccessException.class, TransactionException.class})
    public ResponseEntity<ProblemDetail> tratarFalhaDeBanco(Exception ex) {
        log.error("Falha ao consultar o banco de dados", ex);
        ProblemDetail problema = ProblemDetail.forStatusAndDetail(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Não foi possível consultar os dados no momento. Tente novamente mais tarde.");
        problema.setTitle("Dados indisponíveis");
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(problema);
    }

    @ExceptionHandler(AlunoForaDaFilaException.class)
    public ResponseEntity<ProblemDetail> tratarAlunoForaDaFila(AlunoForaDaFilaException ex) {
        ProblemDetail problema = ProblemDetail.forStatusAndDetail(
                HttpStatus.NOT_FOUND, ex.getMessage());
        problema.setTitle("Estudante não encontrado");
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(problema);
    }
}
