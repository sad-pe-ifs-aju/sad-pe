package br.edu.ifs.sadpe.service;

import br.edu.ifs.sadpe.exception.AlunoForaDaFilaException;
import br.edu.ifs.sadpe.repository.DossieAlunoRepository;
import br.edu.ifs.sadpe.repository.DossieAlunoRepository.ItemFilaComExecucao;
import br.edu.ifs.sadpe.rest.dto.ItemFilaPriorizacaoResponse;
import br.edu.ifs.sadpe.rest.dto.response.DossieAlunoFilaResponse;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DossieAlunoService {

  private static final Pattern IDENTIFICADOR = Pattern.compile("\\d{1,19}");

  private final DossieAlunoRepository repository;

  public DossieAlunoService(DossieAlunoRepository repository) {
    this.repository = repository;
  }

  @Transactional(readOnly = true)
  public DossieAlunoFilaResponse buscar(String idAluno) {
    if (idAluno == null || !IDENTIFICADOR.matcher(idAluno).matches()) {
      throw new AlunoForaDaFilaException();
    }
    ItemFilaComExecucao atual = repository.buscarItemDaFilaAtual(idAluno)
        .orElseThrow(AlunoForaDaFilaException::new);
    ItemFilaPriorizacaoResponse item = atual.item();

    return new DossieAlunoFilaResponse(
        item.idAluno(),
        item.curso(),
        item.serieAtual(),
        item.score(),
        item.nivelUrgencia(),
        item.posicao(),
        item.anoLetivo(),
        item.bimestre(),
        repository.buscarCriterios(atual.idExecucao(), item.idAluno()),
        repository.buscarDisciplinas(item.idAluno(), item.anoLetivo()));
  }
}
