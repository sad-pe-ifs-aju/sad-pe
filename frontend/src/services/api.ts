import { mockStudentEvidence } from "../student-evidence";
import type { StudentEvidence } from "../student-evidence";

export type UrgencyLevel = "Crítica" | "Alta" | "Atenção";

export type StudentRow = {
  id: string; // id_aluno
  course: string; // nome do curso
  year: number; // serie_atual
  urgency: UrgencyLevel; // nivel_urgencia
  score: number; // score da vw_fila_atual
  frequency: number; // frequencia média (%)
  signal: string; // principal critério ou gatilho
  status: string; // situação do atendimento atual
  executorRole: string; // papel/setor (ex: Setor pedagógico)
  interventionsCount: number; // qtd_atendimentos
};

export type InterventionCatalogItem = {
  id: number;
  code: string;
  name: string;
  type: string;
  executorRole: string;
  triggerDescription: string;
};

export type AttendanceRecord = {
  id: number;
  interventionCode: string;
  interventionName: string;
  executorRole: string;
  status: "Em andamento" | "Concluído" | "Cancelado";
  result: "Não avaliado" | "Com melhora" | "Sem melhora";
  startDate: string;
  notes: string;
};

// URL base do backend Java (Spring Boot)
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

// Catálogo fiel ao SQL-DOMINIO.txt (tabela intervencoes + executores)
export const INTERVENTION_CATALOG: InterventionCatalogItem[] = [
  { id: 1, code: "INT-01", name: "Recuperação paralela", type: "Pedagógica", executorRole: "Professor da disciplina", triggerDescription: "Nota abaixo da média no bimestre" },
  { id: 2, code: "INT-02", name: "Monitoria da disciplina", type: "Pedagógica", executorRole: "Monitor, orientado pelo professor", triggerDescription: "Dificuldade em disciplina específica, sobretudo Matemática e Física" },
  { id: 3, code: "INT-03", name: "Atendimento ao estudante (plantão do professor)", type: "Pedagógica", executorRole: "Professor da disciplina", triggerDescription: "Dúvidas pontuais de conteúdo" },
  { id: 4, code: "INT-04", name: "Nivelamento em Matemática/Física", type: "Pedagógica", executorRole: "Docentes da área", triggerDescription: "Ingressantes com base fraca, detectada no início do ano" },
  { id: 5, code: "INT-05", name: "Plano de estudos orientado", type: "Pedagógica", executorRole: "Setor pedagógico", triggerDescription: "Várias disciplinas abaixo da média; dificuldade de organização" },
  { id: 6, code: "INT-06", name: "Acompanhamento pedagógico individual", type: "Pedagógica", executorRole: "Setor pedagógico", triggerDescription: "Casos recorrentes ou retenção anterior" },
  { id: 7, code: "INT-07", name: "Contato com a família", type: "Familiar", executorRole: "Pedagogia / coordenação", triggerDescription: "Faltas frequentes ou queda brusca de desempenho" },
  { id: 8, code: "INT-08", name: "Encaminhamento à assistência estudantil", type: "Socioassistencial", executorRole: "Assistência estudantil", triggerDescription: "Indícios de dificuldade financeira, transporte, alimentação" },
  { id: 9, code: "INT-09", name: "Atendimento psicológico ou social", type: "Psicossocial", executorRole: "Psicologia / serviço social", triggerDescription: "Indícios de sofrimento, conflitos, questões familiares" },
  { id: 10, code: "INT-10", name: "Encaminhamento ao núcleo de necessidades específicas", type: "Inclusão", executorRole: "Equipe do núcleo", triggerDescription: "Necessidade educacional específica identificada ou suspeita" },
  { id: 11, code: "INT-11", name: "Mentoria por pares", type: "Pedagógica", executorRole: "Estudantes veteranos", triggerDescription: "Ingressantes; estudantes repetentes" },
];

export const COURSES_LIST = [
  "Técnico Integrado em Eletrotécnica",
  "Técnico Integrado em Eletrônica",
  "Técnico Integrado em Edificações",
  "Técnico Integrado em Informática",
  "Técnico Integrado em Química",
  "Técnico Integrado em Alimentos",
];

export const EXECUTOR_ROLES = [
  "Professor da disciplina",
  "Monitor, orientado pelo professor",
  "Docentes da área",
  "Setor pedagógico",
  "Pedagogia / coordenação",
  "Assistência estudantil",
  "Psicologia / serviço social",
  "Equipe do núcleo",
  "Estudantes veteranos",
];

// Fallback local alinhado à vw_fila_atual
export const FALLBACK_STUDENTS: StudentRow[] = [
  {
    id: "202500241",
    course: "Técnico Integrado em Informática",
    year: 2,
    urgency: "Crítica",
    score: 78.5,
    frequency: 62,
    signal: "Frequência (33,7 pts)",
    status: "Em andamento",
    executorRole: "Pedagogia / coordenação",
    interventionsCount: 1,
  },
  {
    id: "202500318",
    course: "Técnico Integrado em Eletrotécnica",
    year: 1,
    urgency: "Alta",
    score: 68.0,
    frequency: 74,
    signal: "Gravidade acadêmica (21,2 pts)",
    status: "Em andamento",
    executorRole: "Setor pedagógico",
    interventionsCount: 2,
  },
  {
    id: "202500187",
    course: "Técnico Integrado em Química",
    year: 1,
    urgency: "Atenção",
    score: 41.5,
    frequency: 88,
    signal: "Gravidade acadêmica (17,2 pts)",
    status: "Concluído",
    executorRole: "Docentes da área",
    interventionsCount: 1,
  },
];

export async function fetchFilaAtual(): Promise<StudentRow[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/fila-atual`);
    if (!response.ok) throw new Error("Erro ao buscar fila");
    return await response.json();
  } catch {
    return FALLBACK_STUDENTS;
  }
}

export async function fetchStudentEvidence(studentId: string): Promise<StudentEvidence> {
  try {
    const response = await fetch(`${API_BASE_URL}/alunos/${studentId}/evidencias`);
    if (!response.ok) throw new Error("Erro ao buscar evidências");
    return await response.json();
  } catch {
    return mockStudentEvidence[studentId] || mockStudentEvidence["202500241"];
  }
}

export async function createAtendimento(payload: {
  idAluno: string;
  idIntervencao: number;
  observacao: string;
}): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/atendimentos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return response.ok;
  } catch {
    return false;
  }
}