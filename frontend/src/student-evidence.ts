export type Grade = {
  subject: "Matemática" | "Física";
  assessment1: number;
  assessment2: number | null;
};

export type StudentEvidence = {
  explanation: string;
  nextStep: string;
  grades: Grade[];
  attendance: { attended: number; scheduled: number; previousFrequency: number };
  pending: { subject: string; activity: string; due: string }[];
  contact: { date: string; outcome: string; summary: string };
  validationNote?: string;
};

// Critérios e registros exclusivamente ilustrativos, sem integração com o diário oficial.
export const DEMO_PASSING_GRADE = 6;
export const DEMO_MIN_FREQUENCY = 75;
export const averageGrade = (grade: Grade) =>
  grade.assessment2 === null ? null : (grade.assessment1 + grade.assessment2) / 2;

export const studentEvidence: Record<string, StudentEvidence> = {
  "0241": {
    explanation:
      "A frequência recente de 62% está abaixo da referência demonstrativa de 75%. Foram registradas 19 faltas em 50 aulas, além de três atividades não entregues.",
    nextStep:
      "Priorizar a escuta para compreender as faltas e combinar a retomada das atividades, sem presumir suas causas.",
    grades: [
      { subject: "Matemática", assessment1: 6.5, assessment2: 6 },
      { subject: "Física", assessment1: 7, assessment2: 6 },
    ],
    attendance: { attended: 31, scheduled: 50, previousFrequency: 80 },
    pending: [
      { subject: "Matemática", activity: "Lista de funções", due: "02 out." },
      { subject: "Matemática", activity: "Resolução de problemas", due: "05 out." },
      { subject: "Física", activity: "Relatório de movimento", due: "06 out." },
    ],
    contact: {
      date: "07 out.",
      outcome: "Sem retorno",
      summary: "Tentativa pelo canal institucional, ainda sem resposta. Primeira escuta pendente.",
    },
  },
  "0318": {
    explanation:
      "A média parcial de Matemática é 4,0, abaixo da referência demonstrativa de 6,0. Em Física, a média é 7,0. A frequência de 68% é um sinal adicional de atenção.",
    nextStep:
      "No acolhimento agendado, investigar as dificuldades em Matemática e pactuar apoio à aprendizagem e à frequência.",
    grades: [
      { subject: "Matemática", assessment1: 3.5, assessment2: 4.5 },
      { subject: "Física", assessment1: 6.5, assessment2: 7.5 },
    ],
    attendance: { attended: 34, scheduled: 50, previousFrequency: 76 },
    pending: [{ subject: "Matemática", activity: "Lista de equações", due: "05 out." }],
    contact: {
      date: "08 out.",
      outcome: "Acolhimento agendado",
      summary: "Estudante confirmou uma conversa de acolhimento para 12 out., às 09h00.",
    },
  },
  "0187": {
    explanation:
      "A média parcial de Física é 4,5, abaixo da referência demonstrativa de 6,0. A média de Matemática é 7,0; o sinal de baixo rendimento se refere especificamente à Física.",
    nextStep:
      "Revisar as avaliações de Física com a estudante e combinar participação na monitoria e recuperação das atividades.",
    grades: [
      { subject: "Matemática", assessment1: 7.5, assessment2: 6.5 },
      { subject: "Física", assessment1: 4, assessment2: 5 },
    ],
    attendance: { attended: 39, scheduled: 50, previousFrequency: 82 },
    pending: [
      { subject: "Física", activity: "Exercícios de dinâmica", due: "03 out." },
      { subject: "Física", activity: "Relatório de laboratório", due: "06 out." },
    ],
    contact: {
      date: "08 out.",
      outcome: "Em acompanhamento",
      summary:
        "Escuta inicial realizada; combinada uma revisão das dificuldades em Física com a equipe.",
    },
  },
  "0425": {
    explanation:
      "A frequência passou de 96% na janela anterior para 84% nos últimos 30 dias: queda de 12 pontos percentuais. As médias das disciplinas estão acima da referência demonstrativa de 6,0.",
    nextStep:
      "Validar a mudança de frequência com o estudante e revisar os registros em sete dias, antes de confirmar um risco.",
    grades: [
      { subject: "Matemática", assessment1: 7, assessment2: 7.5 },
      { subject: "Física", assessment1: 6.5, assessment2: 7 },
    ],
    attendance: { attended: 42, scheduled: 50, previousFrequency: 96 },
    pending: [],
    contact: {
      date: "08 out.",
      outcome: "Revisão programada",
      summary: "Enviado convite para escuta; revisão dos sinais prevista em sete dias.",
    },
    validationNote:
      "Mudança de frequência em observação. O registro não confirma evasão nem explica a causa das ausências.",
  },
  "0206": {
    explanation:
      "As médias parciais de Matemática e Física são 4,5, ambas abaixo da referência demonstrativa de 6,0. O sinal envolve as duas disciplinas críticas.",
    nextStep:
      "Construir um plano de apoio pedagógico em Matemática e Física e revisar as possibilidades de retomada com a estudante.",
    grades: [
      { subject: "Matemática", assessment1: 4, assessment2: 5 },
      { subject: "Física", assessment1: 5, assessment2: 4 },
    ],
    attendance: { attended: 38, scheduled: 50, previousFrequency: 80 },
    pending: [{ subject: "Física", activity: "Estudo orientado de energia", due: "06 out." }],
    contact: {
      date: "08 out.",
      outcome: "Apoio pedagógico",
      summary:
        "Encaminhamento combinado para apoio nas duas disciplinas; acompanhamento pela coordenação.",
    },
  },
  "0354": {
    explanation:
      "A segunda avaliação de Física ainda está sem lançamento. Não é possível calcular a média parcial dessa disciplina; a pendência é um sinal de dado a validar, não uma nota zero.",
    nextStep:
      "Confirmar com o docente se há atraso de lançamento ou atividade pendente antes de decidir qualquer encaminhamento.",
    grades: [
      { subject: "Matemática", assessment1: 7, assessment2: 7 },
      { subject: "Física", assessment1: 7, assessment2: null },
    ],
    attendance: { attended: 43, scheduled: 50, previousFrequency: 88 },
    pending: [],
    contact: {
      date: "08 out.",
      outcome: "Aguardando validação",
      summary:
        "Solicitada conferência do lançamento da avaliação de Física junto à equipe docente.",
    },
    validationNote:
      "Não há confirmação de baixo rendimento em Física. Ausência de lançamento não deve ser tratada como reprovação ou falta de entrega.",
  },
  "0162": {
    explanation:
      "A frequência é de 94%, as médias parciais de Matemática e Física estão acima de 6,0 e não há atividades pendentes. Não há alertas recentes na amostra.",
    nextStep:
      "Manter o monitoramento regular e os canais de acolhimento disponíveis, sem intervenção prioritária indicada pelos registros.",
    grades: [
      { subject: "Matemática", assessment1: 8, assessment2: 8.5 },
      { subject: "Física", assessment1: 7.5, assessment2: 8.5 },
    ],
    attendance: { attended: 47, scheduled: 50, previousFrequency: 94 },
    pending: [],
    contact: {
      date: "06 out.",
      outcome: "Monitoramento regular",
      summary: "Revisão de rotina concluída, sem necessidade de contato prioritário.",
    },
  },
  "0289": {
    explanation:
      "A frequência é de 96%, as médias parciais de Matemática e Física estão acima de 6,0 e não há atividades pendentes. Os registros sustentam o monitoramento regular.",
    nextStep:
      "Continuar o acompanhamento de rotina e reavaliar caso surjam novos sinais ou uma solicitação de apoio.",
    grades: [
      { subject: "Matemática", assessment1: 8.5, assessment2: 9 },
      { subject: "Física", assessment1: 8, assessment2: 9 },
    ],
    attendance: { attended: 48, scheduled: 50, previousFrequency: 96 },
    pending: [],
    contact: {
      date: "06 out.",
      outcome: "Monitoramento regular",
      summary: "Revisão de rotina sem alertas acadêmicos ou pendências de atividades.",
    },
  },
};
