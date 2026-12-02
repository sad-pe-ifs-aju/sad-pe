import {
  CalendarDays,
  CircleAlert,
  FileText,
  GraduationCap,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { averageGrade, DEMO_MIN_FREQUENCY, DEMO_PASSING_GRADE } from "../student-evidence";
import type { StudentEvidence } from "../student-evidence";

const formatGrade = (value: number) =>
  value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 });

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
  const change = frequency - evidence.attendance.previousFrequency;
  const subjectsWithPending = new Set(evidence.pending.map((item) => item.subject)).size;
  return (
    <section className="panel signals-panel">
      <div className="panel-heading">
        <div>
          <h2>Evidências do sinal identificado</h2>
          <p>{period} · Registros acadêmicos simulados</p>
        </div>
        <span className="subtle-tag">Dados fictícios</span>
      </div>
      <div className="evidence-reason">
        <span className="evidence-label">SINAL / ACOMPANHAMENTO</span>
        <h3>{signal}</h3>
        <p>{evidence.explanation}</p>
      </div>
      <div className="grade-evidence">
        <div className="evidence-section-heading">
          <GraduationCap size={16} />
          <h3>Notas por disciplina crítica</h3>
        </div>
        <p className="evidence-caption">
          Escala de 0 a 10 · Média parcial = (A1 + A2) ÷ 2 · Referência ilustrativa:{" "}
          {formatGrade(DEMO_PASSING_GRADE)}
        </p>
        <div className="table-scroll">
          <table className="evidence-table">
            <caption className="sr-only">
              Notas de Matemática e Física e motivo do sinal acadêmico
            </caption>
            <thead>
              <tr>
                <th scope="col">Disciplina</th>
                <th scope="col">A1</th>
                <th scope="col">A2</th>
                <th scope="col">Média parcial</th>
                <th scope="col">Situação</th>
              </tr>
            </thead>
            <tbody>
              {evidence.grades.map((grade) => {
                const average = averageGrade(grade);
                const low = average !== null && average < DEMO_PASSING_GRADE;
                return (
                  <tr key={grade.subject} className={low ? "low-grade-row" : ""}>
                    <th scope="row">{grade.subject}</th>
                    <td>{formatGrade(grade.assessment1)}</td>
                    <td>
                      {grade.assessment2 === null ? (
                        <span title="Avaliação sem lançamento">Não lançada</span>
                      ) : (
                        formatGrade(grade.assessment2)
                      )}
                    </td>
                    <td>
                      <strong className={low ? "red-text" : ""}>
                        {average === null ? "Não calculada" : formatGrade(average)}
                      </strong>
                    </td>
                    <td>
                      <span
                        className={`badge ${average === null ? "blue" : low ? "red" : "green"}`}
                      >
                        {average === null
                          ? "A validar"
                          : low
                            ? "Baixo rendimento"
                            : "Dentro da referência"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="evidence-caption">
          Notas parciais, sem conclusão sobre aprovação. Critérios demonstrativos, não uma regra
          oficial do IFS.
        </p>
      </div>
      <div className="signal-cards">
        <div className={frequency < DEMO_MIN_FREQUENCY ? "red" : change < 0 ? "amber" : "green"}>
          <span>
            Frequência recente
            <CalendarDays size={15} />
          </span>
          <strong>{frequency}%</strong>
          <small>
            {evidence.attendance.attended} presenças em {evidence.attendance.scheduled} aulas ·{" "}
            {evidence.attendance.scheduled - evidence.attendance.attended} faltas
          </small>
          <small>
            30 dias anteriores: {evidence.attendance.previousFrequency}% · {change > 0 ? "+" : ""}
            {change} p.p.
          </small>
        </div>
        <div className={evidence.pending.length ? "amber" : "green"}>
          <span>
            Entregas pendentes
            <FileText size={15} />
          </span>
          <strong>{evidence.pending.length}</strong>
          <small>
            {subjectsWithPending
              ? `Em ${subjectsWithPending} ${subjectsWithPending === 1 ? "disciplina" : "disciplinas"}`
              : "Nenhuma atividade pendente"}
          </small>
        </div>
        <div className="blue">
          <span>
            Último registro de contato
            <Mail size={15} />
          </span>
          <strong>{evidence.contact.date}</strong>
          <small>{evidence.contact.outcome}</small>
        </div>
      </div>
      <div className="evidence-attendance-note">
        Frequência: janela de 30 dias · Referência ilustrativa de atenção: abaixo de{" "}
        {DEMO_MIN_FREQUENCY}%.
      </div>
      {evidence.pending.length > 0 && (
        <div className="pending-evidence">
          <h3>Atividades que precisam de retomada</h3>
          <ul>
            {evidence.pending.map((item) => (
              <li key={`${item.subject}-${item.activity}`}>
                <span>
                  <strong>{item.subject}</strong> · {item.activity}
                </span>
                <small>Prazo: {item.due}</small>
              </li>
            ))}
          </ul>
        </div>
      )}
      {evidence.validationNote && (
        <div className="evidence-validation">
          <CircleAlert size={16} />
          <p>{evidence.validationNote}</p>
        </div>
      )}
      <div className="evidence-followup">
        <span className="evidence-label">ENCAMINHAMENTO ATUAL</span>
        <h3>{status}</h3>
        <p>{evidence.contact.summary}</p>
        <p>
          <strong>Próximo passo sugerido:</strong> {evidence.nextStep}
        </p>
      </div>
      <div className="signal-disclaimer">
        <ShieldCheck size={14} />
        As evidências explicam o alerta, não as causas das dificuldades. Confirme o contexto com o
        estudante.
      </div>
    </section>
  );
}
