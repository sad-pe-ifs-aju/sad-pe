package br.edu.ifs.sadpe.exception;

public class AlunoForaDaFilaException extends RuntimeException {

  public AlunoForaDaFilaException() {
    super("Estudante não encontrado na fila atual");
  }
}
