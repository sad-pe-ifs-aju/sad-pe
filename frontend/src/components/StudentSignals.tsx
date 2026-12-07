import {
  CalendarDays,
  Gauge,
  GraduationCap,
  Mail,
  Scale,
  ShieldCheck,
} from "lucide-react";
import {
  calculatePartialAverage,
  MIN_FREQUENCY,
  PASSING_GRADE,
} from "../student-evidence";
import type { StudentEvidence } from "../student-evidence";

const formatGrade = (value: number | null) =>
  value === null
    ? "—"
    : value.toLocaleString("pt-BR", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      });

export function StudentSignals({
  evidence,
  signal,
  status,
  frequency,
  period,
}: {
  evidence: StudentEvidence;
  signal: string;
  status: string;
  frequency: number;
  period: string;
}) {
  return (
    <section className="panel signals-panel">
      <div className="panel-heading">
        <div>
          <h2>Evidências e composição do score</h2>
          <p>{period} · Registros consolidados do histórico escolar</p>
        </div>
        <span className="subtle-tag">
          Score: {evidence.score.toLocaleString("pt-BR", { minimumFractionDigits: 1 })} pts
        </span>
      </div>

      <div className="evidence-reason">
        <span className="evidence-label">SINAL PRINCIPAL IDENTIFICADO</span>
        <h3>{signal}</h3>
        <p>{evidence.explanation}</p>
      </div>

      {/* Tabela de Notas por Bimestre (vw_notas_pivot) */}
      <div className="grade-evidence">
        <div className="evidence-section-heading">
          <GraduationCap size={16} />
          <h3>Desempenho e frequência por disciplina</h3>
        </div>
        <p className="evidence-caption">
          Escala de 0 a 10 · Média parcial dos bimestres lançados · Referência:{" "}
          {formatGrade(PASSING_GRADE)}
        </p>
        <div className="table-scroll">
          <table className="evidence-table">
            <caption className="sr-only">
              Notas bimestrais (B1 a B4) e frequência por disciplina
            </caption>
            <thead>
              <tr>
                <th scope="col">Disciplina</th>
                <th scope="col">B1</th>
                <th scope="col">B2</th>
                <th scope="col">B3</th>
                <th scope="col">B4</th>
                <th scope="col">Média</th>
                <th scope="col">Freq.</th>
                <th scope="col">Situação</th>
              </tr>
            </thead>
            <tbody>
              {evidence.grades.map((grade) => {
                const average = calculatePartialAverage(grade);
                const lowGrade = average !== null && average < PASSING_GRADE;
                const lowFreq = grade.frequencyPct < MIN_FREQUENCY;
                return (
                  <tr
                    key={grade.disciplineCode}
                    className={lowGrade || lowFreq ? "low-grade-row" : ""}
                  >
                    <th scope="row">
                      <div>{grade.subject}</div>
                      <small className="font-normal text-[#687873]">
                        {grade.disciplineCode}
                      </small>
                    </th>
                    <td>{formatGrade(grade.b1)}</td>
                    <td>{formatGrade(grade.b2)}</td>
                    <td>{formatGrade(grade.b3)}</td>
                    <td>{formatGrade(grade.b4)}</td>
                    <td>
                      <strong className={lowGrade ? "red-text" : ""}>
                        {average === null ? "—" : formatGrade(average)}
                      </strong>
                    </td>
                    <td>
                      <span className={lowFreq ? "red-text font-semibold" : ""}>
                        {grade.frequencyPct}%
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          average === null
                            ? "blue"
                            : lowGrade || lowFreq
                              ? "red"
                              : "green"
                        }`}
                      >
                        {average === null
                          ? "A validar"
                          : lowGrade || lowFreq
                            ? "Atenção"
                            : "Regular"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="evidence-caption">
          Notas parciais registradas no período letivo.
        </p>
      </div>

      {/* Cards de Indicadores Consolidados */}
      <div className="signal-cards">
        <div className={frequency < MIN_FREQUENCY ? "red" : "green"}>
          <span>
            Frequência geral
            <CalendarDays size={15} />
          </span>
          <strong>{frequency}%</strong>
          <small>
            Referência mínima institucional: {MIN_FREQUENCY}%
          </small>
        </div>

        <div
          className={
            evidence.urgencyLevel === "Crítica"
              ? "red"
              : evidence.urgencyLevel === "Alta"
                ? "amber"
                : "blue"
          }
        >
          <span>
            Score de priorização
            <Gauge size={15} />
          </span>
          <strong>
            {evidence.score.toLocaleString("pt-BR", { minimumFractionDigits: 1 })}
          </strong>
          <small>Urgência {evidence.urgencyLevel}</small>
        </div>

        <div className="blue">
          <span>
            Último atendimento
            <Mail size={15} />
          </span>
          <strong>{evidence.lastContact.date}</strong>
          <small>{evidence.lastContact.outcome}</small>
        </div>
      </div>

      {/* Explicação dos Critérios (vw_explicacao_aluno) */}
      <div className="pending-evidence">
        <div className="evidence-section-heading mb-2">
          <Scale size={16} />
          <h3>Composição do score por critério</h3>
        </div>
        <ul>
          {evidence.criteria.map((c) => (
            <li key={c.code}>
              <span>
                <strong>{c.name}</strong> ({c.code}) · Nota {c.score}/100 × Peso{" "}
                {(c.weight * 100).toFixed(0)}%
              </span>
              <small>
                <strong>+{c.contribution.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} pts</strong>
              </small>
            </li>
          ))}
        </ul>
      </div>

      <div className="evidence-followup">
        <span className="evidence-label">ENCAMINHAMENTO E REGISTRO</span>
        <h3>{status}</h3>
        <p>{evidence.lastContact.summary}</p>
        <p>
          <strong>Próximo passo sugerido:</strong> {evidence.nextStep}
        </p>
      </div>

      <div className="signal-disclaimer">
        <ShieldCheck size={14} />
        O score apoia a priorização da equipe e não substitui a escuta e o acompanhamento pedagógico.
      </div>
    </section>
  );
}