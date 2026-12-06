import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { ExportMenu } from "../components/ExportMenu";
import { QueueSummary } from "../components/risk-queue/QueueSummary";
import { QueueTable } from "../components/risk-queue/QueueTable";
import { fetchCurrentQueue, type QueueItem } from "../services/prioritization";

type QueueState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; items: QueueItem[] };

const collator = new Intl.Collator("pt-BR");

export function RiskQueuePage({ notify }: { notify: (message: string) => void }) {
  const [queue, setQueue] = useState<QueueState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState("");
  const [course, setCourse] = useState("");
  const [urgency, setUrgency] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    fetchCurrentQueue(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setQueue({ status: "ready", items });
      })
      .catch(() => {
        if (!controller.signal.aborted) setQueue({ status: "error" });
      });
    return () => controller.abort();
  }, [attempt]);

  const items = queue.status === "ready" ? queue.items : [];
  const current = items[0];
  const period = current ? `${current.anoLetivo} · B${current.bimestre}` : "";
  const courses = [
    ...new Set(items.map((item) => item.curso).filter((value) => value !== null)),
  ].sort(collator.compare);
  const urgencyCounts = new Map<string, number>();
  for (const item of items) {
    const label = item.nivelUrgencia ?? "Sem nível informado";
    urgencyCounts.set(label, (urgencyCounts.get(label) ?? 0) + 1);
  }

  const filtered = items.filter(
    (item) =>
      item.idAluno.includes(search.trim()) &&
      (!course || item.curso === course) &&
      (!urgency || (item.nivelUrgencia ?? "Sem nível informado") === urgency),
  );

  function selectUrgency(value: string) {
    setUrgency(value);
    setPage(1);
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Riscos e prioridades</h1>
          <p>Fila de priorização da execução atual{period && ` · ${period}`}</p>
        </div>
        {current && filtered.length > 0 && (
          <ExportMenu
            data={filtered.map((item) => ({
              Posição: item.posicao,
              "ID do estudante": item.idAluno,
              Curso: item.curso,
              Série: item.serieAtual,
              Pontuação: item.score,
              Urgência: item.nivelUrgencia,
            }))}
            fila={{
              periodo: period,
              arquivo: `sad-pe-fila-${current.anoLetivo}-b${current.bimestre}`,
            }}
            notify={notify}
          />
        )}
      </div>

      {current && (
        <QueueSummary groups={urgencyCounts} selected={urgency} onSelect={selectUrgency} />
      )}

      <section
        className="panel students-panel"
        aria-label="Fila atual"
        aria-busy={queue.status === "loading"}
      >
        {queue.status === "loading" && (
          <div className="empty-state" role="status">
            Carregando fila de priorização…
          </div>
        )}
        {queue.status === "error" && (
          <div className="empty-state">
            <p role="alert">Não foi possível carregar a fila de priorização.</p>
            <button
              className="button secondary"
              type="button"
              onClick={() => {
                setQueue({ status: "loading" });
                setAttempt((value) => value + 1);
              }}
            >
              Tentar novamente
            </button>
          </div>
        )}
        {queue.status === "ready" && !current && (
          <div className="empty-state" role="status">
            A fila atual está vazia.
          </div>
        )}
        {current && (
          <>
            <div className="filter-section">
              <div className="filters">
                <label className="search-input">
                  <Search size={17} />
                  <input
                    aria-label="Buscar por identificador do estudante"
                    placeholder="Buscar por ID do estudante"
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setPage(1);
                    }}
                  />
                </label>
                <select
                  aria-label="Filtrar por curso"
                  value={course}
                  onChange={(event) => {
                    setCourse(event.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">Todos os cursos</option>
                  {courses.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
                <select
                  aria-label="Filtrar por urgência"
                  value={urgency}
                  onChange={(event) => selectUrgency(event.target.value)}
                >
                  <option value="">Todas as urgências</option>
                  {[...urgencyCounts.keys()].map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
                <button
                  className="button secondary"
                  type="button"
                  disabled={!search && !course && !urgency}
                  onClick={() => {
                    setSearch("");
                    setCourse("");
                    selectUrgency("");
                  }}
                >
                  Limpar filtros
                </button>
              </div>
            </div>
            {filtered.length > 0 ? (
              <QueueTable items={filtered} page={page} onPageChange={setPage} />
            ) : (
              <div className="empty-state" role="status">
                Nenhum estudante corresponde aos filtros.
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
