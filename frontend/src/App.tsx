import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleHelp,
  Clock3,
  Download,
  Eye,
  FileJson,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  HeartHandshake,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sprout,
  TrendingUp,
  TriangleAlert,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { StudentSignals } from "./components/StudentSignals";
import { mockStudentEvidence } from "./student-evidence";
import type { StudentEvidence } from "./student-evidence";
import {
  COURSES_LIST,
  EXECUTOR_ROLES,
  FALLBACK_STUDENTS,
  INTERVENTION_CATALOG,
  createAtendimento,
  fetchFilaAtual,
  fetchStudentEvidence,
} from "./services/api";
import type {
  AttendanceRecord,
  StudentRow,
  UrgencyLevel,
} from "./services/api";

type Page = "welcome" | "login" | "overview" | "risks" | "student" | "reports";
type SortKey = "priority" | "id" | "course" | "urgency" | "frequency" | "executorRole";
type StudentSort = { key: SortKey; direction: "asc" | "desc" };

const sortOptions: { value: string; label: string; sort: StudentSort }[] = [
  {
    value: "priority-asc",
    label: "Urgência de cuidado (maior score)",
    sort: { key: "priority", direction: "asc" },
  },
  { value: "id-asc", label: "Matrícula / ID · Crescente", sort: { key: "id", direction: "asc" } },
  { value: "id-desc", label: "Matrícula / ID · Decrescente", sort: { key: "id", direction: "desc" } },
  {
    value: "course-asc",
    label: "Curso / série · A a Z",
    sort: { key: "course", direction: "asc" },
  },
  {
    value: "course-desc",
    label: "Curso / série · Z a A",
    sort: { key: "course", direction: "desc" },
  },
  {
    value: "urgency-asc",
    label: "Nível · Crítica primeiro",
    sort: { key: "urgency", direction: "asc" },
  },
  {
    value: "urgency-desc",
    label: "Nível · Atenção primeiro",
    sort: { key: "urgency", direction: "desc" },
  },
  {
    value: "frequency-desc",
    label: "Frequência · maior para menor",
    sort: { key: "frequency", direction: "desc" },
  },
  {
    value: "frequency-asc",
    label: "Frequência · menor para maior",
    sort: { key: "frequency", direction: "asc" },
  },
  {
    value: "executorRole-asc",
    label: "Setor executor · A a Z",
    sort: { key: "executorRole", direction: "asc" },
  },
];

const studentCollator = new Intl.Collator("pt-BR", { sensitivity: "base", numeric: true });
const urgencyPriority: Record<UrgencyLevel, number> = { Crítica: 0, Alta: 1, Atenção: 2 };

const urgencyInfo: Record<
  UrgencyLevel,
  { count: number; color: string; icon: LucideIcon; detail: string }
> = {
  Crítica: { count: 86, color: "red", icon: TriangleAlert, detail: "Contato e escuta prioritários" },
  Alta: { count: 174, color: "amber", icon: CircleAlert, detail: "Acompanhamento próximo" },
  Atenção: { count: 988, color: "blue", icon: Eye, detail: "Monitoramento e prevenção" },
};

const formatUrgency = (urgency: UrgencyLevel) => `Urgência ${urgency.toLowerCase()}`;

function Icon({
  icon: Component,
  size = 18,
  ...props
}: {
  icon: LucideIcon;
  size?: number;
  className?: string;
}) {
  return <Component size={size} strokeWidth={1.7} {...props} />;
}

function StudentAvatar({ large = false }: { large?: boolean }) {
  return (
    <span className={`avatar ${large ? "large" : ""}`} aria-hidden="true">
      <GraduationCap size={large ? 26 : 18} strokeWidth={1.8} />
    </span>
  );
}

function Badge({ urgency }: { urgency: UrgencyLevel }) {
  const info = urgencyInfo[urgency];
  return (
    <span className={`badge ${info.color}`}>
      <Icon icon={info.icon} size={13} />
      {formatUrgency(urgency)}
    </span>
  );
}

function SortableHeader({
  label,
  column,
  sort,
  onSort,
}: {
  label: string;
  column: Exclude<SortKey, "priority">;
  sort: StudentSort;
  onSort: (column: Exclude<SortKey, "priority">) => void;
}) {
  const active = sort.key === column;
  return (
    <th
      scope="col"
      aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
    >
      <button
        className={`table-sort-button ${active ? "active" : ""}`}
        onClick={() => onSort(column)}
        title={
          active
            ? `Inverter ordenação por ${label.toLowerCase()}`
            : `Ordenar por ${label.toLowerCase()}`
        }
      >
        {label}
        <Icon
          icon={active ? (sort.direction === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown}
          size={12}
        />
      </button>
    </th>
  );
}

function Logo({ compact = false, light = false }: { compact?: boolean; light?: boolean }) {
  return (
    <div className={`brand ${light ? "light" : ""} ${compact ? "compact" : ""}`}>
      <span className="brand-mark">
        <svg
          viewBox="0 0 42 57"
          width="30"
          height="41"
          role="img"
          aria-label="Símbolo inspirado no Instituto Federal de Sergipe"
        >
          <circle cx="6" cy="6" r="6" fill="#e76c60" />
          {[
            [15, 0],
            [30, 0],
            [0, 15],
            [15, 15],
            [0, 30],
            [15, 30],
            [30, 30],
            [0, 45],
            [15, 45],
          ].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="12" height="12" rx="2" fill="currentColor" />
          ))}
        </svg>
      </span>
      {!compact && (
        <div>
          <strong>SAD-PE</strong>
          <span>Sistema de Apoio à Decisão para Permanência e Êxito</span>
        </div>
      )}
    </div>
  );
}

function Login({ onBack, onSuccess }: { onBack: () => void; onSuccess: () => void }) {
  const [error, setError] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
  }, []);
  return (
    <main className="min-h-dvh bg-[#eef3eb] px-4 py-8 text-sm text-[#163f36] sm:py-14">
      <div className="mx-auto max-w-md">
        <button
          type="button"
          className="mb-4 inline-flex min-h-11 items-center gap-2 font-semibold hover:underline"
          onClick={onBack}
        >
          <ArrowLeft size={17} aria-hidden="true" /> Voltar ao início
        </button>
        <section
          className="rounded-2xl border border-[#dce5d9] bg-white p-5 shadow-sm sm:p-8"
          aria-labelledby="login-title"
        >
          <Logo />
          <div className="mt-7 flex items-center gap-2 font-semibold text-[#226b55]">
            <LockKeyhole size={17} aria-hidden="true" /> Acesso institucional
          </div>
          <h1 ref={title} tabIndex={-1} id="login-title" className="mt-2 text-3xl">
            Entrar no painel
          </h1>
          <p className="mt-2 text-[#486257]">
            Equipe de acompanhamento · Campus Aracaju
            <br />
            2026 · 1º Bimestre
          </p>
          <form
            className="mt-6 grid gap-4"
            onChange={() => setError(false)}
            onSubmit={(event) => {
              event.preventDefault();
              const values = new FormData(event.currentTarget);
              if (values.get("username") === "admin" && values.get("password") === "admin")
                onSuccess();
              else setError(true);
            }}
          >
            <label className="grid gap-2 font-semibold">
              Usuário
              <input
                name="username"
                autoComplete="username"
                autoCapitalize="none"
                required
                aria-invalid={error}
                className="min-h-11 w-full rounded-lg border border-[#81978b] px-3 outline-offset-2 focus-visible:outline-2"
              />
            </label>
            <label className="grid gap-2 font-semibold">
              Senha
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                aria-invalid={error}
                className="min-h-11 w-full rounded-lg border border-[#81978b] px-3 outline-offset-2 focus-visible:outline-2"
              />
            </label>
            {error && (
              <p role="alert" className="text-[#a12c28]">
                Usuário ou senha incorretos. Tente novamente.
              </p>
            )}
            <button
              type="submit"
              className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#226b55] font-semibold text-white hover:bg-[#164e3d]"
            >
              Entrar <ArrowRight size={17} aria-hidden="true" />
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    const focusable = ref.current?.querySelector<HTMLElement>("input, select, textarea, button");
    focusable?.focus();
    const handle = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab") {
        const items = ref.current?.querySelectorAll<HTMLElement>(
          "button, input, select, textarea, [href]",
        );
        if (!items?.length) return;
        const first = items[0],
          last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handle);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handle);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-title">
          <h2>{title}</h2>
          <button className="icon-button" aria-label="Fechar" onClick={onClose}>
            <Icon icon={X} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function MonthlyChart({ month, onSelect }: { month: number; onSelect: (value: number) => void }) {
  const frequency = [82, 84, 83, 88, 90, 92];
  const interventions = [18, 25, 32, 42, 46, 50];
  const x = (i: number) => 45 + i * 113;
  const y = (value: number) => 140 - value * 1.15;
  const points = (values: number[], start: number, end: number) =>
    values
      .slice(start, end)
      .map((value, i) => `${x(i + start)},${y(value)}`)
      .join(" ");
  return (
    <div className="line-chart">
      <svg
        viewBox="0 0 650 180"
        role="group"
        aria-label="Evolução bimestral da frequência em percentual e do número de intervenções"
      >
        <defs>
          <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#4c9b80" stopOpacity=".14" />
            <stop offset="100%" stopColor="#4c9b80" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[100, 75, 50, 25, 0].map((value) => (
          <g key={value}>
            <line
              x1="35"
              y1={y(value)}
              x2="625"
              y2={y(value)}
              stroke="#eaf0ed"
              strokeDasharray="3 4"
            />
            <text x="2" y={y(value) + 4}>
              {value}
            </text>
          </g>
        ))}
        <polygon points={`${points(frequency, 0, 6)} 610,140 45,140`} fill="url(#chartFill)" />
        <polyline
          points={points(frequency, 0, 4)}
          fill="none"
          stroke="#35846d"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <polyline
          points={points(frequency, 3, 6)}
          fill="none"
          stroke="#35846d"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <polyline
          points={points(interventions, 0, 4)}
          fill="none"
          stroke="#daa34d"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <polyline
          points={points(interventions, 3, 6)}
          fill="none"
          stroke="#daa34d"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        {["Jul", "Ago", "Set", "Out", "Nov*", "Dez*"].map((m, i) => (
          <g
            key={m}
            role="button"
            tabIndex={0}
            aria-label={`${m}: frequência ${frequency[i]}%, ${interventions[i]} intervenções`}
            onClick={() => onSelect(i)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(i);
              }
            }}
            className="month-point"
          >
            <rect x={x(i) - 16} y="12" width="35" height="148" fill="transparent" />
            <circle
              cx={x(i)}
              cy={y(frequency[i])}
              r={month === i ? 6 : 3}
              fill="#fff"
              stroke="#35846d"
              strokeWidth="2.5"
            />
            <circle
              cx={x(i)}
              cy={y(interventions[i])}
              r={month === i ? 4 : 2}
              fill="#fff"
              stroke="#daa34d"
              strokeWidth="2"
            />
            <text
              x={x(i)}
              y="170"
              textAnchor="middle"
              className={month === i ? "selected-month" : ""}
            >
              {m}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function ExportMenu({
  data,
  report = false,
  notify,
}: {
  data: object[];
  report?: boolean;
  notify: (text: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  async function exportFile(type: string) {
    setOpen(false);
    if (type === "PDF" || type === "Completo") {
      const popup = window.open("", "_blank");
      if (!popup) {
        notify("Permita pop-ups para abrir o relatório de impressão.");
        return;
      }
      const escape = (value: unknown) =>
        String(value ?? "").replace(
          /[&<>"']/g,
          (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!,
        );
      popup.document.write(
        `<html lang="pt-BR"><head><title>SAD-PE — Relatório</title><style>body{font:12px Arial;padding:36px;color:#193e37}h1{font-size:24px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:9px;text-align:left}p{color:#687873}@media print{@page{size:landscape}}</style></head><body><h1>SAD-PE — Sistema de Apoio à Decisão para Permanência e Êxito</h1><h2>${type === "Completo" ? "Relatório gerencial completo" : "Relatório de priorização"}</h2><p>Campus Aracaju · 2026 · 1º Bimestre</p><table><thead><tr>${Object.keys(
          data[0] || {},
        )
          .map((k) => `<th>${escape(k)}</th>`)
          .join("")}</tr></thead><tbody>${data
          .map(
            (row) =>
              `<tr>${Object.values(row)
                .map((v) => `<td>${escape(v)}</td>`)
                .join("")}</tr>`,
          )
          .join(
            "",
          )}</tbody></table><p>A priorização orienta a avaliação humana, não substitui o diálogo com o estudante.</p><script>window.onload=()=>window.print()</script></body></html>`,
      );
      popup.document.close();
      return;
    }
    if (type === "XLSX" || type === "CSV") {
      try {
        const XLSX = await import("xlsx");
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(data), "Priorizacao");
        XLSX.writeFile(workbook, `sad-pe-2026-b1.${type.toLowerCase()}`, {
          bookType: type === "CSV" ? "csv" : "xlsx",
        });
      } catch {
        notify("Não foi possível exportar. Tente novamente.");
        return;
      }
    } else {
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = "sad-pe-2026-b1.json";
      a.click();
      URL.revokeObjectURL(url);
    }
    notify(`Arquivo ${type} exportado com sucesso.`);
  }
  return (
    <div className="dropdown-anchor" ref={ref}>
      <button className="button secondary" onClick={() => setOpen(!open)} aria-expanded={open}>
        <Icon icon={Download} />
        {report ? "Exportar resumo / dados" : "Exportar lista"}
        <Icon icon={ChevronDown} size={15} />
      </button>
      {open && (
        <div className="dropdown export-menu">
          <div className="dropdown-label">EXPORTAR DADOS DA FILA</div>
          {[
            {
              type: "CSV",
              title: "Exportar planilha",
              sub: ".CSV · Dados brutos",
              icon: FileSpreadsheet,
            },
            {
              type: "XLSX",
              title: "Exportar Excel",
              sub: ".XLSX · Com filtros aplicados",
              icon: FileSpreadsheet,
            },
            {
              type: "PDF",
              title: "Exportar relatório",
              sub: ".PDF · Salvar pela impressão",
              icon: FileText,
            },
            {
              type: report ? "Completo" : "JSON",
              title: report ? "Relatório gerencial completo" : "Exportar JSON",
              sub: report ? "Indicadores e panorama geral" : ".JSON · Integração",
              icon: report ? BookOpen : FileJson,
            },
          ].map((item) => (
            <button key={item.type} onClick={() => exportFile(item.type)}>
              <Icon icon={item.icon} />
              <span>
                {item.title}
                <small>{item.sub}</small>
              </span>
              <Icon icon={ArrowUpRight} size={15} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("welcome");
  const [collapsed, setCollapsed] = useState(false);
  const [menu, setMenu] = useState<"profile" | "notifications" | null>(null);
  const [modal, setModal] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [period, setPeriod] = useState("2026 · 1º Bimestre");
  const [urgencyFilter, setUrgencyFilter] = useState<string>("all");
  const [course, setCourse] = useState("all");
  const [executorRole, setExecutorRole] = useState("all");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [showResults, setShowResults] = useState(false);
  const [sort, setSort] = useState<StudentSort>({ key: "priority", direction: "asc" });

  // Estado conectado à API (com fallback inicial)
  const [students, setStudents] = useState<StudentRow[]>(FALLBACK_STUDENTS);
  const [student, setStudent] = useState<StudentRow>(FALLBACK_STUDENTS[0]);
  const [evidence, setEvidence] = useState<StudentEvidence>(
    mockStudentEvidence[FALLBACK_STUDENTS[0].id],
  );

  useEffect(() => {
    fetchFilaAtual().then((data) => {
      if (data && data.length > 0) {
        setStudents(data);
        setStudent(data[0]);
      }
    });
  }, []);

  useEffect(() => {
    fetchStudentEvidence(student.id).then((ev) => {
      if (ev) setEvidence(ev);
    });
  }, [student.id]);

  function sortByColumn(column: Exclude<SortKey, "priority">) {
    setSort((previous) => ({
      key: column,
      direction:
        previous.key === column
          ? previous.direction === "asc"
            ? "desc"
            : "asc"
          : column === "frequency"
            ? "desc"
            : "asc",
    }));
  }

  const [cases, setCases] = useState<
    Record<
      string,
      {
        attendances: AttendanceRecord[];
        records: { title: string; text: string; date: string }[];
      }
    >
  >({});
  const [recordText, setRecordText] = useState("");
  const [chartUrgency, setChartUrgency] = useState<UrgencyLevel | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [month, setMonth] = useState(3);
  const [notificationRead, setNotificationRead] = useState(false);

  // Estado do modal de nova intervenção (vinculado à tabela intervencoes)
  const [selectedInterventionId, setSelectedInterventionId] = useState<number>(1);
  const [newNotes, setNewNotes] = useState("");

  const toastTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  function notify(text: string) {
    setToast(text);
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    toastTimeout.current = setTimeout(() => setToast(""), 4500);
  }
  function navigate(next: Page) {
    setPage(next);
    setMenu(null);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function openStudent(item: StudentRow) {
    setStudent(item);
    setRecordText("");
    navigate("student");
  }
  function filterUrgency(value: string) {
    setUrgencyFilter(value);
    setTab("all");
    setShowResults(true);
    navigate("risks");
  }

  const currentCase = cases[student.id] || {
    attendances: [
      {
        id: 101,
        interventionCode: "INT-07",
        interventionName: "Contato com a família",
        executorRole: student.executorRole,
        status: "Em andamento",
        result: "Não avaliado",
        startDate: "08 out. 2026",
        notes: evidence.lastContact.summary,
      },
      {
        id: 102,
        interventionCode: "INT-06",
        interventionName: "Acompanhamento pedagógico individual",
        executorRole: "Setor pedagógico",
        status: "Em andamento",
        result: "Não avaliado",
        startDate: "09 out. 2026",
        notes: "Escuta inicial agendada com a equipe técnica.",
      },
    ],
    records: [
      {
        title: "Atendimento registrado",
        text: evidence.lastContact.summary,
        date: evidence.lastContact.date,
      },
      {
        title: "Priorização calculada",
        text: evidence.explanation,
        date: "06 out. 2026",
      },
    ],
  };

  function updateCase(value: typeof currentCase) {
    setCases((prev) => ({ ...prev, [student.id]: value }));
  }

  const filtered = students
    .filter(
      (s) =>
        (urgencyFilter === "all" || s.urgency === urgencyFilter) &&
        (course === "all" || s.course === course) &&
        (executorRole === "all" || s.executorRole === executorRole) &&
        (s.id.toLowerCase().includes(search.toLowerCase()) ||
          s.course.toLowerCase().includes(search.toLowerCase())) &&
        (tab === "all" ||
          (tab === "priority" && s.urgency !== "Atenção") ||
          (tab === "contact" && s.urgency === "Crítica")),
    )
    .sort((a, b) => {
      let comparison = 0;
      switch (sort.key) {
        case "id":
          comparison = studentCollator.compare(a.id, b.id);
          break;
        case "course":
          comparison = studentCollator.compare(a.course, b.course) || a.year - b.year;
          break;
        case "urgency":
          comparison = urgencyPriority[a.urgency] - urgencyPriority[b.urgency];
          break;
        case "executorRole":
          comparison = studentCollator.compare(a.executorRole, b.executorRole);
          break;
        case "frequency":
          comparison = a.frequency - b.frequency;
          break;
        case "priority":
          comparison = b.score - a.score;
          break;
      }
      return (
        comparison * (sort.direction === "asc" ? 1 : -1) ||
        studentCollator.compare(a.id, b.id)
      );
    });

  const exportData = (items: StudentRow[]) =>
    items.map((s) => ({
      Identificador: `Estudante #${s.id}`,
      Curso: s.course,
      Série: `${s.year}º ano`,
      Score: s.score,
      Urgência: formatUrgency(s.urgency),
      Frequência: `${s.frequency}%`,
      SetorExecutor: s.executorRole,
    }));

  async function saveAttendance(e: FormEvent) {
    e.preventDefault();
    const catalogItem =
      INTERVENTION_CATALOG.find((item) => item.id === selectedInterventionId) ||
      INTERVENTION_CATALOG[0];

    await createAtendimento({
      idAluno: student.id,
      idIntervencao: catalogItem.id,
      observacao: newNotes,
    });

    updateCase({
      ...currentCase,
      attendances: [
        ...currentCase.attendances,
        {
          id: Date.now(),
          interventionCode: catalogItem.code,
          interventionName: catalogItem.name,
          executorRole: catalogItem.executorRole,
          status: "Em andamento",
          result: "Não avaliado",
          startDate: new Date().toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          notes: newNotes || catalogItem.triggerDescription,
        },
      ],
    });
    setNewNotes("");
    setModal(null);
    notify(`Intervenção ${catalogItem.code} vinculada ao estudante #${student.id}.`);
  }

  function saveRecord(e: FormEvent) {
    e.preventDefault();
    if (!recordText.trim()) return;
    updateCase({
      ...currentCase,
      records: [
        {
          title: "Registro de acompanhamento",
          text: recordText.trim(),
          date: "Agora · Equipe técnica",
        },
        ...currentCase.records,
      ],
    });
    setRecordText("");
    notify("Observação registrada no histórico do estudante.");
  }

  const isAnalysis = page === "overview" || page === "reports";
  const priorityStudents = students.filter((s) => s.urgency === "Crítica" || s.urgency === "Alta");

  function openPriorities() {
    setTab("contact");
    setUrgencyFilter("all");
    setCourse("all");
    setExecutorRole("all");
    setSearch("");
    setShowResults(true);
    navigate("risks");
  }

  const selectedCatalogItem =
    INTERVENTION_CATALOG.find((item) => item.id === selectedInterventionId) ||
    INTERVENTION_CATALOG[0];

  return (
    <>
      {page === "welcome" ? (
        <div className="welcome">
          <header className="welcome-header">
            <Logo />
            <nav>
              <button onClick={() => setModal("about")}>Sobre o SAD-PE</button>
              <button onClick={() => setModal("methodology")}>
                Nossa metodologia
                <Icon icon={ArrowUpRight} size={15} />
              </button>
              <button className="button secondary" onClick={() => navigate("login")}>
                Entrar no painel
                <Icon icon={ArrowRight} size={16} />
              </button>
            </nav>
          </header>
          <main className="welcome-main">
            <div className="welcome-copy">
              <div className="eyebrow">
                <span className="live-dot" />
                EDUCAÇÃO QUE ACOLHE. CUIDADO QUE TRANSFORMA.
              </div>
              <h1>
                Cada trajetória importa.
                <span className="block">Permanecer é um direito.</span>
              </h1>
              <p>
                Um olhar atento para os sinais. Uma rede de apoio para cada estudante. Juntos,
                transformamos dados em cuidado e oportunidades de seguir em frente.
              </p>
              <button className="button primary big" onClick={() => navigate("login")}>
                Acessar Painel de Acompanhamento
                <Icon icon={ArrowRight} size={19} />
              </button>
              <button
                className="text-button methodology-link"
                onClick={() => setModal("methodology")}
              >
                <Icon icon={BookOpen} size={16} />
                Conheça a metodologia
                <Icon icon={ArrowUpRight} size={14} />
              </button>
            </div>
            <div className="welcome-art">
              <div className="orb orb-one" />
              <div className="orb orb-two" />
              <div className="care-card">
                <div className="care-card-top">
                  <span className="art-icon">
                    <HeartHandshake size={24} />
                  </span>
                  <span>UM OLHAR QUE FAZ A DIFERENÇA</span>
                </div>
                <h2>
                  Por trás de cada dado,
                  <br />
                  existe uma história.
                </h2>
                <div className="care-path">
                  <span>
                    <Check size={17} />
                  </span>
                  <div>
                    <strong>Identificar para acolher</strong>
                    <small>Sinais de atenção, não rótulos.</small>
                  </div>
                </div>
                <div className="care-path">
                  <span>
                    <Users size={17} />
                  </span>
                  <div>
                    <strong>Escutar para compreender</strong>
                    <small>O contexto de cada estudante importa.</small>
                  </div>
                </div>
                <div className="care-path">
                  <span>
                    <Sprout size={17} />
                  </span>
                  <div>
                    <strong>Agir para transformar</strong>
                    <small>Planos construídos em conjunto.</small>
                  </div>
                </div>
              </div>
            </div>
          </main>
          <footer className="welcome-footer">
            <span>
              SAD-PE{" "}
              <span className="muted">· Sistema de Apoio à Decisão para Permanência e Êxito</span>
            </span>
            <span>Campus Aracaju · Rede Federal</span>
            <span>2026 · IFS</span>
          </footer>
        </div>
      ) : page === "login" ? (
        <Login onBack={() => navigate("welcome")} onSuccess={() => navigate("overview")} />
      ) : (
        <div className={`app-shell ${collapsed ? "collapsed" : ""}`}>
          <aside className="sidebar">
            <button
              className="logo-home"
              onClick={() => navigate("welcome")}
              title="Página inicial"
            >
              <Logo compact={collapsed} light />
            </button>
            <button
              className="collapse-button"
              aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
              onClick={() => setCollapsed(!collapsed)}
            >
              <Icon icon={collapsed ? Menu : ChevronLeft} size={15} />
            </button>
            <div className="sidebar-label">ACOMPANHAMENTO</div>
            <nav className="side-nav">
              {[
                { id: "overview", label: "Visão Geral", icon: LayoutDashboard },
                { id: "risks", label: "Riscos e Prioridades", icon: Users },
                { id: "student", label: "Intervenções", icon: HeartHandshake },
                { id: "reports", label: "Relatórios e Dados", icon: ChartNoAxesCombined },
              ].map((item) => (
                <button
                  key={item.id}
                  className={page === item.id ? "active" : ""}
                  title={collapsed ? item.label : undefined}
                  onClick={() => {
                    if (item.id === "risks" && page !== "risks") setShowResults(false);
                    navigate(item.id as Page);
                  }}
                >
                  <Icon icon={item.icon} size={20} />
                  <span>{item.label}</span>
                  {item.id === "risks" && <b>{urgencyInfo.Crítica.count}</b>}
                </button>
              ))}
            </nav>
            <div className="sidebar-mission">
              <span className="mission-icon">
                <Sprout size={23} />
              </span>
              <strong>Presença que transforma.</strong>
              <p>
                O cuidado começa com
                <br />
                um olhar atento.
              </p>
              <div className="mission-line" />
            </div>
            <div className="sidebar-bottom">
              <button onClick={() => setModal("guide")} title="Guia de Acompanhamento">
                <Icon icon={BookOpen} />
                <span>
                  Guia de Acompanhamento
                  <ArrowUpRight size={14} />
                </span>
              </button>
              <div className="sidebar-reference">
                <span>REDE FEDERAL DE EDUCAÇÃO</span>
                <p>Instituto Federal de Sergipe</p>
                <small>Proteção de dados (LGPD) ativa.</small>
              </div>
            </div>
          </aside>
          <header className="topbar">
            <div className="topbar-breadcrumb">
              <span>Acompanhamento</span>
              <ChevronRight size={13} />
              <strong>
                {page === "risks"
                  ? "Riscos e Prioridades"
                  : page === "student"
                    ? "Intervenções"
                    : page === "reports"
                      ? "Relatórios e Dados"
                      : "Visão Geral"}
              </strong>
            </div>
            <div className="topbar-right">
              <span className="campus-select">
                <Building2 size={16} />
                <select aria-label="Campus">
                  <option>Campus Aracaju</option>
                </select>
              </span>
              <div className="topbar-divider" />
              <span className="semester-select">
                <CalendarDays size={15} />
                <select
                  aria-label="Período"
                  value={period}
                  onChange={(e) => {
                    setPeriod(e.target.value);
                    notify(`Recorte alterado para ${e.target.value}.`);
                  }}
                >
                  <option value="2026 · 1º Bimestre">2026 · 1º Bimestre</option>
                  <option value="2026 · 2º Bimestre">2026 · 2º Bimestre</option>
                </select>
                <ChevronDown size={12} />
              </span>
              <div className="topbar-divider" />
              <div className="dropdown-anchor">
                <button
                  className="icon-button notification-button"
                  aria-label="Notificações"
                  onClick={() => setMenu(menu === "notifications" ? null : "notifications")}
                >
                  <Bell size={19} />
                  {!notificationRead && <i />}
                </button>
                {menu === "notifications" && (
                  <div className="dropdown notifications">
                    <div className="dropdown-title">
                      <strong>Notificações</strong>
                      <button
                        onClick={() => {
                          setNotificationRead(true);
                          notify("Notificações marcadas como lidas.");
                        }}
                        title="Marcar como lidas"
                      >
                        <CheckCheck size={17} />
                      </button>
                    </div>
                    <button onClick={() => openStudent(students[0])}>
                      <span className="notice-icon red">
                        <TriangleAlert size={17} />
                      </span>
                      <span>
                        <strong>Estudante #{students[0].id} em urgência crítica</strong>
                        <small>{students[0].course} · Score {students[0].score}</small>
                      </span>
                    </button>
                  </div>
                )}
              </div>
              <div className="dropdown-anchor">
                <button
                  className="user-button"
                  onClick={() => setMenu(menu === "profile" ? null : "profile")}
                  aria-expanded={menu === "profile"}
                >
                  <StudentAvatar />
                  <span>
                    <strong>Equipe</strong>
                    <small>Setor Pedagógico</small>
                  </span>
                  <ChevronDown size={14} />
                </button>
                {menu === "profile" && (
                  <div className="dropdown profile-menu">
                    <div className="dropdown-label">ACESSO INSTITUCIONAL</div>
                    <button
                      onClick={() => {
                        setMenu(null);
                        setModal("settings");
                      }}
                    >
                      <Settings size={17} />
                      Configurações
                    </button>
                    <button
                      onClick={() => {
                        setMenu(null);
                        setModal("guide");
                      }}
                    >
                      <BookOpen size={17} />
                      Guia de Acompanhamento
                    </button>
                    <button onClick={() => navigate("welcome")}>
                      <LogOut size={17} />
                      Sair do painel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>
          <main className="main-content">
            {isAnalysis && (
              <>
                <div className="page-heading">
                  <div>
                    <div className="section-eyebrow">
                      {page === "reports" ? "ANÁLISE DO PERÍODO" : "ACOMPANHAMENTO OPERACIONAL"}
                    </div>
                    <h1>
                      {page === "reports" ? (
                        "Relatórios e Dados"
                      ) : (
                        <>
                          Visão Geral <span>do acompanhamento</span>
                        </>
                      )}
                    </h1>
                    <p>
                      {page === "reports"
                        ? "Compare indicadores consolidados do campus e exporte os dados da fila de priorização."
                        : "Revise os casos prioritários da execução atual e abra os prontuários para planejar intervenções."}
                    </p>
                  </div>
                  {page === "reports" && (
                    <ExportMenu data={exportData(students)} report notify={notify} />
                  )}
                </div>
                <div className="overview-context">
                  <div>
                    <span className="context-icon">
                      <Building2 size={17} />
                    </span>
                    <strong>Campus Aracaju</strong>
                    <span className="context-dot">·</span>
                    <span>Técnico Integrado</span>
                    <span className="context-dot">·</span>
                    <span>Período: {period}</span>
                  </div>
                  <span>
                    <Clock3 size={13} />
                    Identificação anonimizada (LGPD)
                  </span>
                </div>
                {page === "reports" ? (
                  <>
                    <div className="kpi-grid">
                      <button className="kpi-card" onClick={() => filterUrgency("all")}>
                        <div className="kpi-top">
                          <span>Total de estudantes</span>
                          <span className="kpi-icon neutral">
                            <Users size={19} />
                          </span>
                        </div>
                        <strong>
                          1.248<span>alunos</span>
                        </strong>
                        <div className="kpi-bottom">
                          <span className="trend green">
                            <TrendingUp size={13} />
                            6 cursos
                          </span>
                          <span>Técnico Integrado</span>
                        </div>
                      </button>
                      <button className="kpi-card" onClick={() => filterUrgency("Crítica")}>
                        <div className="kpi-top">
                          <span>Urgência Crítica</span>
                          <span className="kpi-icon red">
                            <TriangleAlert size={19} />
                          </span>
                        </div>
                        <strong>
                          {urgencyInfo.Crítica.count}
                          <span className="kpi-note red-text">6,9% do total</span>
                        </strong>
                        <div className="kpi-bottom">
                          <span className="mini-dot red-bg" />
                          <span>Contato e escuta prioritários</span>
                          <ArrowUpRight size={14} />
                        </div>
                      </button>
                      <button className="kpi-card" onClick={() => filterUrgency("Alta")}>
                        <div className="kpi-top">
                          <span>Urgência Alta</span>
                          <span className="kpi-icon amber">
                            <CircleAlert size={19} />
                          </span>
                        </div>
                        <strong>
                          {urgencyInfo.Alta.count}
                          <span>alunos</span>
                        </strong>
                        <div className="kpi-bottom">
                          <span className="mini-dot amber-bg" />
                          <span>Acompanhamento próximo</span>
                        </div>
                      </button>
                      <button className="kpi-card" onClick={() => filterUrgency("Atenção")}>
                        <div className="kpi-top">
                          <span>Em Atenção</span>
                          <span className="kpi-icon blue">
                            <Eye size={19} />
                          </span>
                        </div>
                        <strong>
                          {urgencyInfo.Atenção.count}
                          <span>alunos</span>
                        </strong>
                        <div className="kpi-bottom">
                          <span className="mini-dot blue-bg" />
                          <span>Monitoramento preventivo</span>
                        </div>
                      </button>
                      <button className="kpi-card success-kpi" onClick={() => setModal("success")}>
                        <div className="kpi-top">
                          <span>Atendimentos com melhora</span>
                          <span className="kpi-icon">
                            <Sprout size={19} />
                          </span>
                        </div>
                        <strong>
                          84<span>%</span>
                          <TrendingUp size={26} />
                        </strong>
                        <div className="kpi-bottom">
                          <span>Resultado avaliado</span>
                          <ArrowUpRight size={14} />
                        </div>
                      </button>
                    </div>
                    <div className="chart-grid">
                      <section className="panel risk-panel">
                        <div className="panel-heading">
                          <div>
                            <h2>Distribuição por nível de urgência</h2>
                            <p>Classificação da execução mais recente</p>
                          </div>
                          <button
                            className="icon-button"
                            title="Entender os critérios"
                            onClick={() => setModal("methodology")}
                          >
                            <CircleHelp size={17} />
                          </button>
                        </div>
                        <div className="risk-chart-content">
                          <div className="donut-wrapper">
                            <svg
                              viewBox="0 0 210 210"
                              className="donut"
                              role="group"
                              aria-label="Distribuição de urgência"
                            >
                              <circle
                                cx="105"
                                cy="105"
                                r="80"
                                fill="none"
                                stroke="#eff4f1"
                                strokeWidth="24"
                              />
                              {(() => {
                                let start = 0;
                                return (["Atenção", "Alta", "Crítica"] as UrgencyLevel[]).map(
                                  (u) => {
                                    const circumference = 2 * Math.PI * 80;
                                    const length = (urgencyInfo[u].count / 1248) * circumference;
                                    const offset = start;
                                    start += length;
                                    return (
                                      <circle
                                        key={u}
                                        cx="105"
                                        cy="105"
                                        r="80"
                                        fill="none"
                                        stroke={
                                          {
                                            Atenção: "#79a2cf",
                                            Alta: "#edb859",
                                            Crítica: "#d96e6a",
                                          }[u]
                                        }
                                        strokeWidth={chartUrgency === u ? 30 : 24}
                                        strokeDasharray={`${length - 4} ${circumference - length + 4}`}
                                        strokeDashoffset={-offset}
                                        transform="rotate(-90 105 105)"
                                        tabIndex={0}
                                        role="button"
                                        aria-label={`${formatUrgency(u)}: ${urgencyInfo[u].count}`}
                                        onClick={() =>
                                          setChartUrgency(chartUrgency === u ? null : u)
                                        }
                                        onKeyDown={(e) => {
                                          if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            setChartUrgency(u);
                                          }
                                        }}
                                        className="donut-segment"
                                      />
                                    );
                                  },
                                );
                              })()}
                              <text x="105" y="103" textAnchor="middle" className="donut-number">
                                {chartUrgency ? urgencyInfo[chartUrgency].count : "1.248"}
                              </text>
                              <text x="105" y="126" textAnchor="middle" className="donut-caption">
                                {chartUrgency ? formatUrgency(chartUrgency) : "estudantes"}
                              </text>
                            </svg>
                          </div>
                          <div className="risk-legend">
                            {(["Crítica", "Alta", "Atenção"] as UrgencyLevel[]).map((u) => (
                              <button
                                className={chartUrgency === u ? "selected" : ""}
                                key={u}
                                onClick={() => setChartUrgency(chartUrgency === u ? null : u)}
                              >
                                <span className={`mini-dot ${urgencyInfo[u].color}-bg`} />
                                <span>{formatUrgency(u)}</span>
                                <strong>{urgencyInfo[u].count}</strong>
                                <small>
                                  {((urgencyInfo[u].count / 1248) * 100)
                                    .toFixed(1)
                                    .replace(".", ",")}
                                  %
                                </small>
                              </button>
                            ))}
                          </div>
                        </div>
                        {chartUrgency ? (
                          <div className={`chart-detail ${urgencyInfo[chartUrgency].color}`}>
                            <span>
                              <strong>{urgencyInfo[chartUrgency].count} estudantes</strong> ·{" "}
                              {((urgencyInfo[chartUrgency].count / 1248) * 100)
                                .toFixed(1)
                                .replace(".", ",")}
                              % do total
                            </span>
                            <button onClick={() => filterUrgency(chartUrgency)}>
                              Filtrar alunos nesta faixa
                              <ArrowRight size={13} />
                            </button>
                          </div>
                        ) : (
                          <div className="panel-footnote">
                            <Icon icon={Eye} size={14} />
                            Clique no gráfico para explorar cada faixa de urgência.
                          </div>
                        )}
                      </section>
                      <section className="panel course-panel">
                        <div className="panel-heading">
                          <div>
                            <h2>Intervenções por curso técnico</h2>
                            <p>Campus Aracaju · Técnico Integrado</p>
                          </div>
                          <span className="subtle-tag">{period}</span>
                        </div>
                        <div className="chart-legend">
                          <span>
                            <i className="green-bg" />
                            Concluídos
                          </span>
                          <span>
                            <i className="light-green-bg" />
                            Em andamento
                          </span>
                        </div>
                        <div className="bar-chart">
                          {[
                            { name: "Técnico Integrado em Informática", label: "Informática", complete: 24, active: 14 },
                            { name: "Técnico Integrado em Eletrotécnica", label: "Eletrotécnica", complete: 19, active: 12 },
                            { name: "Técnico Integrado em Eletrônica", label: "Eletrônica", complete: 15, active: 10 },
                            { name: "Técnico Integrado em Edificações", label: "Edificações", complete: 16, active: 9 },
                            { name: "Técnico Integrado em Química", label: "Química", complete: 14, active: 8 },
                            { name: "Técnico Integrado em Alimentos", label: "Alimentos", complete: 12, active: 7 },
                          ].map((item) => (
                            <button
                              key={item.name}
                              className={`bar-row ${selectedCourse === item.name ? "selected" : ""}`}
                              onClick={() =>
                                setSelectedCourse(selectedCourse === item.name ? null : item.name)
                              }
                              aria-label={`${item.label}: ${item.complete} concluídos e ${item.active} em andamento`}
                            >
                              <span className="bar-label">{item.label}</span>
                              <span className="bar-track">
                                <span
                                  style={{ width: `${(item.complete / 40) * 100}%` }}
                                  className="bar-complete"
                                >
                                  {item.complete}
                                </span>
                                <span
                                  style={{ width: `${(item.active / 40) * 100}%` }}
                                  className="bar-active"
                                >
                                  {item.active}
                                </span>
                              </span>
                              <strong>{item.active + item.complete}</strong>
                            </button>
                          ))}
                          <div className="bar-axis">
                            <span>0</span>
                            <span>10</span>
                            <span>20</span>
                            <span>30</span>
                            <span>40</span>
                          </div>
                        </div>
                        <div className="panel-footnote">
                          {selectedCourse ? (
                            <>
                              <Check size={14} />
                              <strong>{selectedCourse}</strong>
                              <span>·</span>
                              <button
                                className="text-button"
                                onClick={() => {
                                  setCourse(selectedCourse);
                                  filterUrgency("all");
                                }}
                              >
                                Ver estudantes deste curso
                                <ArrowRight size={13} />
                              </button>
                            </>
                          ) : (
                            <>
                              <Icon icon={HeartHandshake} size={14} />
                              Cada intervenção é uma oportunidade de reconexão.
                            </>
                          )}
                        </div>
                      </section>
                    </div>
                    <div className="mt-5">
                      <section className="panel evolution-panel">
                        <div className="panel-heading">
                          <div>
                            <h2>Trajetórias ao longo do ano letivo</h2>
                            <p>Evolução da frequência média e das intervenções realizadas</p>
                          </div>
                          <span className="subtle-tag">2026</span>
                        </div>
                        <div className="chart-legend">
                          <span>
                            <i className="green-bg" />
                            Frequência média (%)
                          </span>
                          <span>
                            <i className="amber-bg" />
                            Intervenções realizadas
                          </span>
                          <strong>
                            {
                              ["Julho", "Agosto", "Setembro", "Outubro", "Novembro*", "Dezembro*"][
                                month
                              ]
                            }
                            : {[82, 84, 83, 88, 90, 92][month]}% · {[18, 25, 32, 42, 46, 50][month]}{" "}
                            ações
                          </strong>
                        </div>
                        <MonthlyChart month={month} onSelect={setMonth} />
                      </section>
                    </div>
                  </>
                ) : (
                  <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                    <section className="panel priorities-panel">
                      <div className="panel-heading">
                        <div>
                          <h2>Casos prioritários na fila</h2>
                          <p>Estudantes com maior score de urgência na execução atual.</p>
                        </div>
                        <span className="count-badge red">{priorityStudents.length}</span>
                      </div>
                      {priorityStudents.map((s) => (
                        <button
                          className="priority-student"
                          key={s.id}
                          onClick={() => openStudent(s)}
                        >
                          <StudentAvatar />
                          <span>
                            <strong>
                              Estudante #{s.id} · {s.course.replace("Técnico Integrado em ", "")}
                            </strong>
                            <small>
                              Score {s.score.toLocaleString("pt-BR")} · {s.frequency}% de frequência
                            </small>
                            <small>
                              {s.status} · {s.executorRole}
                            </small>
                          </span>
                          <span className={`mini-dot ${urgencyInfo[s.urgency].color}-bg`} />
                          <ChevronRight size={16} />
                        </button>
                      ))}
                      <button className="panel-link" onClick={openPriorities}>
                        Ver todas as prioridades
                        <ArrowRight size={15} />
                      </button>
                    </section>
                    <section className="panel p-5">
                      <h2>Próximos passos</h2>
                      <p className="mt-2 text-sm text-[#486257]">
                        Selecione um estudante pelo identificador para conferir as notas bimestrais,
                        os pesos dos critérios e registrar intervenções.
                      </p>
                      <button
                        className="mt-4 flex min-h-11 items-center gap-2 text-left text-sm font-semibold text-[#226b55] hover:underline"
                        onClick={() => navigate("reports")}
                      >
                        Explorar indicadores do campus <ArrowRight size={16} aria-hidden="true" />
                      </button>
                    </section>
                  </div>
                )}
                <div className="human-note">
                  <HeartHandshake size={19} />
                  <div>
                    <strong>Os dados apontam sinais. A escuta revela caminhos.</strong>
                    <p>
                      A priorização apoia a avaliação humana e nunca substitui o diálogo com o
                      estudante.
                    </p>
                  </div>
                  <button onClick={() => setModal("methodology")}>
                    Entender os critérios
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </>
            )}
            {page === "risks" && (
              <>
                <div className="page-heading">
                  <div>
                    <div className="section-eyebrow">CADA ESTUDANTE, UMA TRAJETÓRIA</div>
                    <h1>Riscos e prioridades</h1>
                    <p>Identifique sinais, compreenda contextos e transforme atenção em cuidado.</p>
                  </div>
                  {showResults && filtered.length > 0 && (
                    <ExportMenu data={exportData(filtered)} notify={notify} />
                  )}
                </div>
                <div className="risk-summary-grid">
                  {(Object.keys(urgencyInfo) as UrgencyLevel[]).map((u) => {
                    const info = urgencyInfo[u];
                    return (
                      <button
                        key={u}
                        className={`risk-summary ${urgencyFilter === u ? "selected" : ""}`}
                        aria-pressed={showResults && urgencyFilter === u}
                        onClick={() => {
                          filterUrgency(showResults && urgencyFilter === u ? "all" : u);
                        }}
                      >
                        <span className={`summary-icon ${info.color}`}>
                          <Icon icon={info.icon} size={21} />
                        </span>
                        <div>
                          <div>
                            <strong className={`${info.color}-text`}>{info.count}</strong>
                            <span>{formatUrgency(u)}</span>
                          </div>
                          <small>{info.detail}</small>
                        </div>
                        <ArrowUpRight size={15} />
                      </button>
                    );
                  })}
                </div>
                <section className="panel students-panel">
                  <div className="list-tabs">
                    {[
                      { id: "all", name: "Todos os alunos", count: "1.248" },
                      { id: "priority", name: "Urgência Crítica e Alta", count: "260" },
                      { id: "contact", name: "Urgência Crítica", count: "86" },
                    ].map((t) => (
                      <button
                        className={tab === t.id ? "active" : ""}
                        key={t.id}
                        onClick={() => {
                          setTab(t.id);
                          setShowResults(false);
                        }}
                      >
                        {t.name}
                        <span>{t.count}</span>
                      </button>
                    ))}
                    <span className="table-sample-label">ANONIMIZADO (LGPD)</span>
                  </div>
                  <form
                    className="filter-section"
                    onChange={() => setShowResults(false)}
                    onSubmit={(e) => {
                      e.preventDefault();
                      setShowResults(true);
                    }}
                  >
                    <div className="filters">
                      <label className="search-input">
                        <Search size={17} />
                        <input
                          aria-label="Buscar por ID ou curso"
                          placeholder="Buscar por ID (ex: 202500241) ou curso"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                        {search && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearch("");
                              setShowResults(false);
                            }}
                            aria-label="Limpar busca"
                          >
                            <X size={15} />
                          </button>
                        )}
                      </label>
                      <select
                        aria-label="Filtrar por curso"
                        value={course}
                        onChange={(e) => setCourse(e.target.value)}
                      >
                        <option value="all">Todos os cursos</option>
                        {COURSES_LIST.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Filtrar por urgência"
                        value={urgencyFilter}
                        onChange={(e) => setUrgencyFilter(e.target.value)}
                      >
                        <option value="all">Todos os níveis</option>
                        {(Object.keys(urgencyInfo) as UrgencyLevel[]).map((u) => (
                          <option key={u} value={u}>
                            {formatUrgency(u)}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Filtrar por setor executor"
                        value={executorRole}
                        onChange={(e) => setExecutorRole(e.target.value)}
                      >
                        <option value="all">Todos os setores</option>
                        {EXECUTOR_ROLES.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="filter-meta">
                      <span>
                        Recorte: <span className="subtle-tag">{period}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setSearch("");
                            setUrgencyFilter("all");
                            setCourse("all");
                            setExecutorRole("all");
                            setTab("all");
                            setShowResults(false);
                          }}
                        >
                          Limpar filtros
                        </button>
                      </span>
                      <label onChange={(e) => e.stopPropagation()}>
                        <SlidersHorizontal size={14} />
                        <select
                          aria-label="Ordenar alunos"
                          value={`${sort.key}-${sort.direction}`}
                          onChange={(e) => {
                            const option = sortOptions.find(
                              (item) => item.value === e.target.value,
                            );
                            if (option) setSort(option.sort);
                          }}
                        >
                          {sortOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="mt-4 flex justify-end">
                      <button
                        type="submit"
                        className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#246c56] px-4 text-sm font-semibold text-white hover:bg-[#18533f]"
                      >
                        <Search size={16} aria-hidden="true" /> Buscar alunos
                      </button>
                    </div>
                  </form>
                  {!showResults ? (
                    <p
                      role="status"
                      className="border-t border-[#e3e9e6] px-5 py-8 text-center text-sm text-[#486257]"
                    >
                      Selecione os filtros e clique em <strong>Buscar alunos</strong> para exibir os
                      resultados.
                    </p>
                  ) : (
                    <>
                      <div className="table-scroll">
                        <table className="students-table">
                          <thead>
                            <tr>
                              <SortableHeader
                                label="ESTUDANTE / ID"
                                column="id"
                                sort={sort}
                                onSort={sortByColumn}
                              />
                              <SortableHeader
                                label="CURSO / SÉRIE"
                                column="course"
                                sort={sort}
                                onSort={sortByColumn}
                              />
                              <SortableHeader
                                label="URGÊNCIA"
                                column="urgency"
                                sort={sort}
                                onSort={sortByColumn}
                              />
                              <SortableHeader
                                label="FREQUÊNCIA"
                                column="frequency"
                                sort={sort}
                                onSort={sortByColumn}
                              />
                              <th scope="col">CRITÉRIO / SITUAÇÃO</th>
                              <SortableHeader
                                label="SETOR EXECUTOR"
                                column="executorRole"
                                sort={sort}
                                onSort={sortByColumn}
                              />
                              <th>
                                <span className="sr-only">Ver prontuário</span>
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {filtered.map((s) => (
                              <tr
                                key={s.id}
                                onClick={() => openStudent(s)}
                                className={s.urgency === "Crítica" ? "highlight-row" : ""}
                              >
                                <td>
                                  <div className="student-name">
                                    <StudentAvatar />
                                    <div>
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          openStudent(s);
                                        }}
                                      >
                                        Estudante #{s.id}
                                      </button>
                                      <small>Score: {s.score.toLocaleString("pt-BR")} pts</small>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  {s.course}
                                  <small>{s.year}ª série</small>
                                </td>
                                <td>
                                  <Badge urgency={s.urgency} />
                                </td>
                                <td>
                                  <div className={`frequency ${urgencyInfo[s.urgency].color}-text`}>
                                    <strong>{s.frequency}%</strong>
                                    <span>
                                      <i
                                        style={{ width: `${s.frequency}%` }}
                                        className={`${urgencyInfo[s.urgency].color}-bg`}
                                      />
                                    </span>
                                  </div>
                                </td>
                                <td>
                                  <span className="signal-label">
                                    {s.urgency === "Crítica" && <TriangleAlert size={12} />}
                                    {s.signal}
                                  </span>
                                  <small className={s.urgency === "Crítica" ? "red-text" : ""}>
                                    {s.status} ({s.interventionsCount}{" "}
                                    {s.interventionsCount === 1 ? "atendimento" : "atendimentos"})
                                  </small>
                                </td>
                                <td>
                                  <span className="owner-name">{s.executorRole}</span>
                                </td>
                                <td>
                                  <ArrowUpRight size={16} />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {filtered.length === 0 && (
                          <div className="empty-state">
                            <Search size={30} />
                            <h3>Nenhum estudante encontrado</h3>
                            <p>Experimente outros termos ou ajuste os filtros.</p>
                            <button
                              className="text-button"
                              onClick={() => {
                                setSearch("");
                                setUrgencyFilter("all");
                                setCourse("all");
                                setExecutorRole("all");
                                setTab("all");
                                setShowResults(false);
                              }}
                            >
                              Limpar todos os filtros
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="table-bottom">
                        <span role="status">
                          Exibindo <strong>{filtered.length}</strong> registros da fila
                        </span>
                        <span className="sample-pagination">
                          <button disabled aria-label="Página anterior">
                            <ChevronLeft size={15} />
                          </button>
                          <button className="active" aria-current="page">
                            1
                          </button>
                          <button disabled aria-label="Próxima página">
                            <ChevronRight size={15} />
                          </button>
                        </span>
                      </div>
                    </>
                  )}
                </section>
              </>
            )}
            {page === "student" && (
              <>
                <button className="back-link" onClick={() => navigate("risks")}>
                  <ArrowLeft size={15} />
                  Voltar para Riscos e Prioridades
                </button>
                <div className="page-heading student-page-heading">
                  <div>
                    <div className="section-eyebrow">ESCUTA, ACOLHIMENTO E INTERVENÇÕES</div>
                    <h1>Um plano para seguir em frente</h1>
                    <p>Analise os critérios do score e vincule intervenções do catálogo institucional.</p>
                  </div>
                  <span className="subtle-tag">
                    <LockKeyhole size={12} />
                    Identificação protegida (LGPD)
                  </span>
                </div>
                <section className="panel student-profile">
                  <StudentAvatar large />
                  <div className="student-bio">
                    <h2>
                      Estudante #{student.id}
                      <span className="subtle-tag">
                        Score {student.score.toLocaleString("pt-BR")}
                      </span>
                    </h2>
                    <p>
                      {student.course} · {student.year}ª série
                    </p>
                    <small>Campus Aracaju · Rede Federal</small>
                  </div>
                  <div className="student-risk">
                    <Badge urgency={student.urgency} />
                    <strong className={`${urgencyInfo[student.urgency].color}-text`}>
                      {student.status}
                    </strong>
                    <small>{period}</small>
                  </div>
                  <div className="student-profile-footer">
                    <span>
                      <Users size={15} />
                      Setor principal: {student.executorRole}
                    </span>
                    <span>
                      <Clock3 size={15} />
                      {evidence.lastContact.outcome}
                    </span>
                    <span>
                      <CalendarDays size={15} />
                      Último registro: {evidence.lastContact.date}
                    </span>
                  </div>
                </section>
                <div className="student-columns">
                  <div className="student-main">
                    <StudentSignals
                      evidence={evidence}
                      signal={student.signal}
                      status={student.status}
                      frequency={student.frequency}
                      period={period}
                    />
                    <section className="panel plan-panel">
                      <div className="panel-heading">
                        <div>
                          <h2>Intervenções vinculadas</h2>
                          <p>
                            {
                              currentCase.attendances.filter((a) => a.status === "Concluído")
                                .length
                            }{" "}
                            de {currentCase.attendances.length} concluídas · Catálogo padronizado
                          </p>
                        </div>
                        <button
                          className="button secondary small"
                          onClick={() => setModal("action")}
                        >
                          <Plus size={16} />
                          Nova intervenção
                        </button>
                      </div>
                      <div className="plan-progress">
                        <span
                          style={{
                            width: `${
                              currentCase.attendances.length
                                ? (currentCase.attendances.filter((a) => a.status === "Concluído")
                                    .length /
                                    currentCase.attendances.length) *
                                  100
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                      <div className="action-list">
                        {currentCase.attendances.map((a) => (
                          <div
                            key={a.id}
                            className={`action-item ${
                              a.status === "Concluído" ? "done" : "urgent"
                            }`}
                          >
                            <input
                              type="checkbox"
                              aria-label={`Marcar ${a.interventionName} como concluída`}
                              checked={a.status === "Concluído"}
                              onChange={() =>
                                updateCase({
                                  ...currentCase,
                                  attendances: currentCase.attendances.map((item) =>
                                    item.id === a.id
                                      ? {
                                          ...item,
                                          status:
                                            item.status === "Concluído"
                                              ? "Em andamento"
                                              : "Concluído",
                                          result:
                                            item.status === "Concluído"
                                              ? "Não avaliado"
                                              : "Com melhora",
                                        }
                                      : item,
                                  ),
                                })
                              }
                            />
                            <div>
                              <div className="action-title">
                                <strong>
                                  {a.interventionCode} · {a.interventionName}
                                </strong>
                                <span
                                  className={`badge ${
                                    a.status === "Concluído" ? "green" : "amber"
                                  }`}
                                >
                                  {a.status} ({a.result})
                                </span>
                              </div>
                              <p>{a.notes}</p>
                              <small>
                                <CalendarDays size={12} />
                                Início: {a.startDate}
                                <span>{a.executorRole}</span>
                              </small>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                    <section className="panel history-panel">
                      <div className="panel-heading">
                        <h2>Histórico do cuidado</h2>
                        <span className="subtle-tag">{currentCase.records.length} registros</span>
                      </div>
                      <div className="timeline">
                        {currentCase.records.map((r, i) => (
                          <div className="timeline-item" key={`${r.title}-${i}`}>
                            <span className="timeline-icon">
                              <FileText size={15} />
                            </span>
                            <div>
                              <div>
                                <strong>{r.title}</strong>
                                <small>{r.date}</small>
                              </div>
                              <p>{r.text}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                  <div className="student-aside">
                    <section className="panel network-panel">
                      <div className="panel-heading">
                        <h2>Rede de apoio</h2>
                        <Users size={18} />
                      </div>
                      {[
                        { role: student.executorRole, job: "Executor principal vinculado" },
                        { role: "Setor pedagógico", job: "Acompanhamento acadêmico" },
                        { role: "Assistência estudantil", job: "Apoio socioassistencial" },
                        { role: "Psicologia / serviço social", job: "Escuta psicossocial" },
                      ].map((sector, i) => (
                        <div className="network-person" key={i}>
                          <StudentAvatar />
                          <div>
                            <strong>{sector.role}</strong>
                            <small>{sector.job}</small>
                          </div>
                        </div>
                      ))}
                    </section>
                    <form className="panel record-panel" onSubmit={saveRecord}>
                      <h2>Registrar acompanhamento</h2>
                      <label htmlFor="record">Síntese do acolhimento ou encaminhamento</label>
                      <textarea
                        id="record"
                        required
                        value={recordText}
                        onChange={(e) => setRecordText(e.target.value)}
                        placeholder="Descreva os encaminhamentos acordados sem expor dados sensíveis desnecessários..."
                      />
                      <small>
                        <LockKeyhole size={12} />
                        Acesso restrito à equipe institucional
                      </small>
                      <button className="button primary" type="submit">
                        <Plus size={16} />
                        Salvar registro
                      </button>
                    </form>
                    <div className="privacy-note">
                      <HeartHandshake size={19} />
                      <p>
                        Preserve a privacidade. Escute sem julgamentos e registre apenas o
                        necessário para o cuidado.
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}
            <footer className="app-footer">
              <span>
                <ShieldCheck size={14} />
                SAD-PE · O score é um apoio à priorização humana, não um diagnóstico automático.
              </span>
              <span>
                Campus Aracaju <Sprout size={14} />
              </span>
            </footer>
          </main>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          <span>
            <Check size={17} />
          </span>
          {toast}
          <button onClick={() => setToast("")} aria-label="Fechar aviso">
            <X size={15} />
          </button>
        </div>
      )}
      {modal && (
        <Modal
          title={
            modal === "action"
              ? "Registrar nova intervenção"
              : modal === "settings"
                ? "Configurações de visualização"
                : modal === "guide"
                  ? "Guia de Acompanhamento"
                  : modal === "success"
                    ? "Sucesso das intervenções"
                    : modal === "about"
                      ? "Sobre o SAD-PE"
                      : "Critérios de Priorização"
          }
          onClose={() => setModal(null)}
        >
          {modal === "action" ? (
            <form className="modal-form" onSubmit={saveAttendance}>
              <p>Selecione uma intervenção padronizada do catálogo institucional.</p>
              <label>
                Intervenção (Catálogo SAD-PE)
                <select
                  value={selectedInterventionId}
                  onChange={(e) => setSelectedInterventionId(Number(e.target.value))}
                >
                  {INTERVENTION_CATALOG.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.code} — {item.name} ({item.type})
                    </option>
                  ))}
                </select>
              </label>
              <div className="rounded-lg bg-[#eef3eb] p-3 text-xs text-[#163f36]">
                <strong>Setor executor:</strong> {selectedCatalogItem.executorRole}
                <br />
                <strong>Gatilho indicado:</strong> {selectedCatalogItem.triggerDescription}
              </div>
              <label>
                Observação inicial (até 500 caracteres)
                <textarea
                  maxLength={500}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Detalhe o encaminhamento ou agendamento..."
                />
              </label>
              <div className="modal-actions">
                <button type="button" className="button secondary" onClick={() => setModal(null)}>
                  Cancelar
                </button>
                <button className="button primary" type="submit">
                  <Plus size={16} />
                  Registrar intervenção
                </button>
              </div>
            </form>
          ) : modal === "settings" ? (
            <div className="modal-form">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={collapsed}
                  onChange={(e) => setCollapsed(e.target.checked)}
                />
                Manter menu lateral recolhido
              </label>
              <button
                className="button primary"
                onClick={() => {
                  setModal(null);
                  notify("Preferências atualizadas.");
                }}
              >
                Concluir
                <Check size={16} />
              </button>
            </div>
          ) : modal === "success" ? (
            <div className="modal-copy">
              <span className="modal-highlight">84%</span>
              <h3>Evolução nas intervenções concluídas</h3>
              <p>
                Percentual de atendimentos encerrados com avaliação positiva de melhora na
                frequência ou no desempenho acadêmico.
              </p>
            </div>
          ) : modal === "guide" ? (
            <div className="modal-copy">
              <p>Roteiro de atuação da equipe multidisciplinar.</p>
              {[
                {
                  title: "1. Analise a composição do score",
                  text: "Observe quais critérios (frequência, gravidade acadêmica, vulnerabilidade) elevaram a urgência.",
                },
                {
                  title: "2. Acolha antes de encaminhar",
                  text: "Realize a escuta pelo setor pedagógico ou coordenação sem julgamentos.",
                },
                {
                  title: "3. Vincule uma intervenção do catálogo",
                  text: "Registre o atendimento (INT-01 a INT-11) indicando o setor executor responsável.",
                },
                {
                  title: "4. Avalie o resultado",
                  text: "Ao concluir a intervenção, registre se houve melhora para retroalimentar os indicadores.",
                },
              ].map((s) => (
                <div className="guide-step" key={s.title}>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          ) : modal === "about" ? (
            <div className="modal-copy">
              <span className="about-icon">
                <Sprout size={35} />
              </span>
              <h3>SAD-PE — Sistema de Apoio à Decisão para Permanência e Êxito</h3>
              <p>
                Ferramenta de acompanhamento preventivo da evasão escolar desenvolvida para o
                Instituto Federal de Sergipe — Campus Aracaju.
              </p>
              <p className="info-box">
                Em conformidade com a LGPD, os estudantes são identificados exclusivamente por código
                de matrícula, sem exposição de nomes na interface.
              </p>
            </div>
          ) : (
            <div className="modal-copy">
              <p>
                O score de priorização pondera cinco critérios institucionais definidos na base de
                domínio:
              </p>
              <div className="methodology-rows">
                {(Object.keys(urgencyInfo) as UrgencyLevel[]).map((u) => (
                  <div key={u}>
                    <Badge urgency={u} />
                    <span>{urgencyInfo[u].detail}</span>
                  </div>
                ))}
              </div>
              <p className="info-box">
                Critérios ponderados: Frequência (FREQ), Gravidade Acadêmica (GRAV), Intervenções
                Anteriores sem Efeito (INTANT), Vulnerabilidade (VULN) e Histórico (HIST).
              </p>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}