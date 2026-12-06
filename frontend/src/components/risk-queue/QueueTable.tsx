import { ChevronLeft, ChevronRight } from "lucide-react";
import type { QueueItem } from "../../services/prioritization";

const pageSize = 25;
const scoreFormatter = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 });

export function QueueTable({
  items,
  page,
  onPageChange,
}: {
  items: QueueItem[];
  page: number;
  onPageChange: (page: number) => void;
}) {
  const offset = (page - 1) * pageSize;
  const end = Math.min(offset + pageSize, items.length);
  const pageCount = Math.ceil(items.length / pageSize);

  return (
    <>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Tabela de prioridades">
        <table className="students-table">
          <thead>
            <tr>
              <th scope="col" aria-sort="ascending">
                Posição
              </th>
              <th scope="col">Identificador do estudante</th>
              <th scope="col">Curso</th>
              <th scope="col">Série</th>
              <th scope="col">Pontuação</th>
              <th scope="col">Urgência</th>
            </tr>
          </thead>
          <tbody>
            {items.slice(offset, end).map((item) => (
              <tr key={item.idAluno}>
                <td>{item.posicao}</td>
                <td>{item.idAluno}</td>
                <td>{item.curso ?? "—"}</td>
                <td>{item.serieAtual == null ? "—" : `${item.serieAtual}ª`}</td>
                <td>{item.score == null ? "—" : scoreFormatter.format(item.score)}</td>
                <td>{item.nivelUrgencia ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-bottom">
        <span role="status">
          Mostrando {offset + 1}–{end} de {items.length} resultados
        </span>
        <nav className="sample-pagination" aria-label="Paginação da fila">
          <button
            type="button"
            disabled={page === 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Página anterior"
          >
            <ChevronLeft size={15} />
          </button>
          <span>
            Página {page} de {pageCount}
          </span>
          <button
            type="button"
            disabled={page === pageCount}
            onClick={() => onPageChange(page + 1)}
            aria-label="Próxima página"
          >
            <ChevronRight size={15} />
          </button>
        </nav>
      </div>
    </>
  );
}
