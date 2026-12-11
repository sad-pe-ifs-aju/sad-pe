package br.edu.ifs.sadpe.service;

import br.edu.ifs.sadpe.repository.AtendimentoRepository;
import br.edu.ifs.sadpe.rest.dto.response.AtendimentoHistoricoResponse;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AtendimentoService {

  private final AtendimentoRepository repository;

  public AtendimentoService(AtendimentoRepository repository) {
    this.repository = repository;
  }

  @Transactional(readOnly = true)
  public List<AtendimentoHistoricoResponse> buscarHistorico(String idAluno) {
    return repository.buscarHistorico(alunoExistente(idAluno));
  }

  @Transactional
  public AtendimentoHistoricoResponse registrar(
      String idAluno, Integer idIntervencao, String observacao) {
    if (idIntervencao == null || idIntervencao <= 0) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe uma intervenção válida.");
    }
    String texto = observacao == null ? "" : observacao.strip();
    if (texto.codePointCount(0, texto.length()) > 500) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
          "A observação deve ter até 500 caracteres.");
    }
    return repository.registrar(alunoExistente(idAluno), idIntervencao,
            texto.isEmpty() ? null : texto)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.CONFLICT,
            "A intervenção selecionada não está disponível no catálogo."));
  }

  private long alunoExistente(String idAluno) {
    long id;
    try {
      id = Long.parseLong(idAluno);
    } catch (NumberFormatException ex) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
          "Informe um identificador numérico válido.");
    }
    if (id <= 0) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
          "Informe um identificador numérico válido.");
    }
    if (!repository.existeAluno(id)) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Estudante não encontrado.");
    }
    return id;
  }
}
