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
  Ellipsis,
  Eye,
  FileJson,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  HeartHandshake,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Mail,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  TrendingUp,
  TriangleAlert,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { StudentSignals } from "./components/StudentSignals";
import { studentEvidence } from "./student-evidence";

type Page = "welcome" | "overview" | "risks" | "student" | "reports";
type Risk = "Alto" | "Médio" | "Baixo" | "Observação";
type SortKey = "priority" | "name" | "course" | "risk" | "frequency" | "owner";
type StudentSort = { key: SortKey; direction: "asc" | "desc" };
const sortOptions: { value: string; label: string; sort: StudentSort }[] = [
  {
    value: "priority-asc",
    label: "Urgência de cuidado",
    sort: { key: "priority", direction: "asc" },
  },
  { value: "name-asc", label: "Aluno · A a Z", sort: { key: "name", direction: "asc" } },
  { value: "name-desc", label: "Aluno · Z a A", sort: { key: "name", direction: "desc" } },
  {
    value: "course-asc",
    label: "Curso / etapa · A a Z",
    sort: { key: "course", direction: "asc" },
  },
  {
    value: "course-desc",
    label: "Curso / etapa · Z a A",
    sort: { key: "course", direction: "desc" },
  },
  {
    value: "risk-asc",
    label: "Risco · maior prioridade primeiro",
    sort: { key: "risk", direction: "asc" },
  },
  {
    value: "risk-desc",
    label: "Risco · menor prioridade primeiro",
    sort: { key: "risk", direction: "desc" },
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
  { value: "owner-asc", label: "Responsável · A a Z", sort: { key: "owner", direction: "asc" } },
  { value: "owner-desc", label: "Responsável · Z a A", sort: { key: "owner", direction: "desc" } },
];
const studentCollator = new Intl.Collator("pt-BR", { sensitivity: "base", numeric: true });
const riskPriority: Record<Risk, number> = { Alto: 0, Médio: 1, Observação: 2, Baixo: 3 };
type Student = {
  name: string;
  id: string;
  course: string;
  year: number;
  risk: Risk;
  frequency: number;
  signal: string;
  status: string;
  owner: string;
};
type Action = { title: string; description: string; date: string; owner: string; done: boolean };
const students: Student[] = [
  {
    name: "Ana Clara Souza",
    id: "0241",
    course: "Informática",
    year: 2,
    risk: "Alto",
    frequency: 62,
    signal: "Faltas recorrentes",
    status: "Contato prioritário",
    owner: "Mariana Lima",
  },
  {
    name: "Bruno Henrique Santos",
    id: "0318",
    course: "Mecânica",
    year: 1,
    risk: "Alto",
    frequency: 68,
    signal: "Baixo rendimento (Mat)",
    status: "Acolhimento agendado",
    owner: "Rafael Costa",
  },
  {
    name: "Camila Oliveira",
    id: "0187",
    course: "Informática",
    year: 3,
    risk: "Médio",
    frequency: 78,
    signal: "Baixo rendimento (Fís)",
    status: "Em acompanhamento",
    owner: "Mariana Lima",
  },
  {
    name: "Diego Alves",
    id: "0425",
    course: "Edificações",
    year: 1,
    risk: "Observação",
    frequency: 84,
    signal: "Mudança de frequência",
    status: "Revisar em 7 dias",
    owner: "Juliana Rocha",
  },
  {
    name: "Elisa Martins",
    id: "0206",
    course: "Administração",
    year: 2,
    risk: "Médio",
    frequency: 76,
    signal: "Baixo rendimento (Mat/Fís)",
    status: "Apoio pedagógico",
    owner: "Rafael Costa",
  },
  {
    name: "Felipe Rodrigues",
    id: "0354",
    course: "Mecânica",
    year: 2,
    risk: "Observação",
    frequency: 86,
    signal: "Novo sinal a validar",
    status: "Aguardando avaliação",
    owner: "Juliana Rocha",
  },
  {
    name: "Gabriela Costa",
    id: "0162",
    course: "Edificações",
    year: 3,
    risk: "Baixo",
    frequency: 94,
    signal: "Sem alertas recentes",
    status: "Monitoramento regular",
    owner: "Mariana Lima",
  },
  {
    name: "Lucas Pereira",
    id: "0289",
    course: "Administração",
    year: 1,
    risk: "Baixo",
    frequency: 96,
    signal: "Sem alertas recentes",
    status: "Monitoramento regular",
    owner: "Rafael Costa",
  },
];
const riskInfo: Record<Risk, { count: number; color: string; icon: LucideIcon; detail: string }> = {
  Alto: { count: 86, color: "red", icon: TriangleAlert, detail: "Contato e escuta prioritários" },
  Médio: { count: 174, color: "amber", icon: CircleAlert, detail: "Acompanhamento próximo" },
  Baixo: { count: 928, color: "green", icon: ShieldCheck, detail: "Monitoramento regular" },
  Observação: { count: 60, color: "blue", icon: Eye, detail: "Sinais aguardando validação" },
};
const initialActions: Action[] = [
  {
    title: "Realizar contato inicial e escuta",
    description: "Verificar disponibilidade e combinar um encontro acolhedor.",
    date: "Hoje, 09 out. · 14h00",
    owner: "Mariana Lima · Pedagogia",
    done: false,
  },
  {
    title: "Construir um plano de retomada",
    description: "Pactuar com a aluna metas possíveis de frequência e entregas.",
    date: "12 out. · 09h00",
    owner: "Rafael Costa · Coordenação",
    done: false,
  },
  {
    title: "Avaliar apoios para permanência",
    description: "Identificar necessidades e orientar sobre os apoios disponíveis.",
    date: "13 out. · 14h00",
    owner: "Juliana Rocha · Assistência estudantil",
    done: false,
  },
];
const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("");
const formatRisk = (risk: Risk) =>
  risk === "Observação" ? "Em observação" : `Risco ${risk.toLowerCase()}`;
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
function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  return <span className={`avatar ${large ? "large" : ""}`}>{initials(name)}</span>;
}
function Badge({ risk }: { risk: Risk }) {
  const info = riskInfo[risk];
  return (
    <span className={`badge ${info.color}`}>
      <Icon icon={info.icon} size={13} />
      {formatRisk(risk)}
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
        <img
          src="/assets/ifs-sergipe.png"
          alt="Instituto Federal de Sergipe — IFS"
          width={390}
          height={512}
        />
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
        aria-label="Evolução mensal da frequência em percentual e do número de intervenções, em escala de 0 a 100"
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
            aria-label={`${m}: frequência ${frequency[i]}%, ${interventions[i]} intervenções${i > 3 ? ", projeção" : ""}`}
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
        `<html lang="pt-BR"><head><title>SAD-PE — Relatório</title><style>body{font:12px Arial;padding:36px;color:#193e37}h1{font-size:24px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:9px;text-align:left}p{color:#687873}@media print{@page{size:landscape}}</style></head><body><h1>SAD-PE — Sistema de Apoio à Decisão para Permanência e Êxito</h1><h2>${type === "Completo" ? "Relatório gerencial completo" : "Relatório de acompanhamento"}</h2><p>Campus Aracaju · 2026 · B1 (Parcial) · Dados fictícios e demonstrativos</p>${type === "Completo" ? "<p>1.248 alunos · 86 em risco alto · 42 intervenções em andamento · 84% de sucesso nas intervenções. Os indicadores agregados representam o cenário demonstrativo; a tabela contém a amostra disponível.</p>" : ""}<table><thead><tr>${Object.keys(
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
          )}</tbody></table><p>O risco é um sinal para avaliação humana, não um diagnóstico automático.</p><script>window.onload=()=>window.print()</script></body></html>`,
      );
      popup.document.close();
      return;
    }
    if (type === "XLSX" || type === "CSV") {
      try {
        const XLSX = await import("xlsx");
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(data), "Acompanhamento");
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
          <div className="dropdown-label">EXPORTAR DADOS DEMONSTRATIVOS</div>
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
              sub: report ? "Indicadores e panorama geral" : ".JSON · Integração e pesquisa",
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
  const [profile, setProfile] = useState("Equipe Pedagógica");
  const [period, setPeriod] = useState("2026 · B1 (Parcial)");
  const [risk, setRisk] = useState("all");
  const [course, setCourse] = useState("all");
  const [owner, setOwner] = useState("all");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("all");
  const [sort, setSort] = useState<StudentSort>({ key: "priority", direction: "asc" });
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
  const [student, setStudent] = useState<Student>(students[0]);
  const [cases, setCases] = useState<
    Record<string, { actions: Action[]; records: { title: string; text: string; date: string }[] }>
  >({});
  const [recordText, setRecordText] = useState("");
  const [chartRisk, setChartRisk] = useState<Risk | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [month, setMonth] = useState(3);
  const [notificationRead, setNotificationRead] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newDate, setNewDate] = useState("2026-10-12");
  const [newOwner, setNewOwner] = useState("Mariana Lima");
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
  function openStudent(item: Student) {
    setStudent(item);
    setRecordText("");
    navigate("student");
  }
  function filterRisk(value: string) {
    setRisk(value);
    setTab("all");
    navigate("risks");
  }
  const evidence = studentEvidence[student.id];
  const currentCase = cases[student.id] || {
    actions: initialActions.map((a) => ({
      ...a,
      owner: a.owner.replace("Mariana Lima", student.owner),
    })),
    records: [
      {
        title: "Plano de acompanhamento aberto",
        text: `${student.owner} assumiu o caso e definiu três ações iniciais.`,
        date: "08 out. · 16h20",
      },
      {
        title: evidence.contact.outcome,
        text: evidence.contact.summary,
        date: evidence.contact.date,
      },
      {
        title: "Sinais acadêmicos incluídos para revisão",
        text: evidence.explanation,
        date: "06 out. · 08h30",
      },
    ],
  };
  function updateCase(value: typeof currentCase) {
    setCases((prev) => ({ ...prev, [student.id]: value }));
  }
  const filtered = students
    .filter(
      (s) =>
        (risk === "all" || s.risk === risk) &&
        (course === "all" || s.course === course) &&
        (owner === "all" || s.owner === owner) &&
        (s.name
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .includes(
            search
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, ""),
          ) ||
          `DEMO-${s.id}`.toLowerCase().includes(search.toLowerCase())) &&
        (tab === "all" ||
          (tab === "priority" && s.risk !== "Baixo") ||
          (tab === "contact" && s.risk === "Alto")),
    )
    .sort((a, b) => {
      let comparison = 0;
      switch (sort.key) {
        case "name":
          comparison = studentCollator.compare(a.name, b.name);
          break;
        case "course":
          comparison = studentCollator.compare(a.course, b.course) || a.year - b.year;
          break;
        case "risk":
          comparison = riskPriority[a.risk] - riskPriority[b.risk];
          break;
        case "owner":
          comparison = studentCollator.compare(a.owner, b.owner);
          break;
        case "frequency":
        case "priority":
          comparison = a.frequency - b.frequency;
          break;
      }
      return (
        comparison * (sort.direction === "asc" ? 1 : -1) ||
        studentCollator.compare(a.name, b.name) ||
        studentCollator.compare(a.id, b.id)
      );
    });
  const exportData = (items: Student[]) =>
    items.map((s) => ({
      Aluno: s.name,
      Matrícula: `DEMO-${s.id}`,
      Curso: s.course,
      Risco: formatRisk(s.risk),
      Frequência: `${s.frequency}%`,
      Responsável: s.owner,
    }));
  function saveAction(e: FormEvent) {
    e.preventDefault();
    updateCase({
      ...currentCase,
      actions: [
        ...currentCase.actions,
        {
          title: newTitle,
          description: newDescription,
          date: new Date(`${newDate}T12:00:00`).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "short",
          }),
          owner: newOwner,
          done: false,
        },
      ],
    });
    setNewTitle("");
    setNewDescription("");
    setModal(null);
    notify("Nova ação adicionada ao plano de acompanhamento.");
  }
  function saveRecord(e: FormEvent) {
    e.preventDefault();
    if (!recordText.trim()) return;
    updateCase({
      ...currentCase,
      records: [
        {
          title: "Acompanhamento registrado",
          text: recordText.trim(),
          date: "Agora · Mariana Lima",
        },
        ...currentCase.records,
      ],
    });
    setRecordText("");
    notify("Registro incluído no histórico do cuidado.");
  }
  const isAnalysis = page === "overview" || page === "reports";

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
              <button className="button secondary" onClick={() => navigate("overview")}>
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
                Cada trajetória
                <br />
                importa.
                <br />
                <span>
                  Permanecer é<br />
                  um direito.
                </span>
              </h1>
              <p>
                Um olhar atento para os sinais. Uma rede de apoio para cada estudante. Juntos,
                transformamos dados em cuidado e oportunidades de seguir em frente.
              </p>
              <button className="button primary big" onClick={() => navigate("overview")}>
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
              <div className="welcome-trust">
                <ShieldCheck size={17} />
                <span>Uma iniciativa de cuidado da Rede Federal de Educação</span>
              </div>
            </div>
            <div className="welcome-art">
              <div className="orb orb-one" />
              <div className="orb orb-two" />
              <div className="art-caption">
                <span className="live-dot" />
                CUIDAR PARA PERMANECER
              </div>
              <div className="care-card">
                <div className="care-card-top">
                  <span className="art-icon">
                    <HeartHandshake size={24} />
                  </span>
                  <span>UM OLHAR QUE FAZ A DIFERENÇA</span>
                  <Ellipsis size={20} />
                </div>
                <h2>
                  Por trás de cada dado,
                  <br />
                  existe uma história.
                </h2>
                <p>Acompanhamento próximo, humano e compartilhado.</p>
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
                <div className="care-card-footer">
                  <div className="avatar-stack">
                    <Avatar name="Mariana Lima" />
                    <Avatar name="Rafael Costa" />
                    <Avatar name="Juliana Rocha" />
                  </div>
                  <span>
                    Uma rede inteira
                    <br />
                    <strong>pela permanência.</strong>
                  </span>
                  <ArrowUpRight size={22} />
                </div>
              </div>
              <div className="floating-note">
                <span>
                  <TrendingUp size={20} />
                </span>
                <div>
                  <strong>Mais vínculos. Mais possibilidades.</strong>
                  <small>O cuidado abre caminhos para o futuro.</small>
                </div>
              </div>
              <div className="art-bottom">PESSOAS NO CENTRO. DADOS A SERVIÇO DO CUIDADO.</div>
            </div>
          </main>
          <section className="profile-section">
            <div>
              <span className="section-eyebrow">UM TRABALHO EM REDE</span>
              <h2>Diferentes olhares. O mesmo propósito.</h2>
              <p>Selecione seu perfil para explorar o acompanhamento.</p>
            </div>
            <div className="profile-cards">
              {[
                {
                  label: "Equipe Pedagógica",
                  icon: HeartHandshake,
                  text: "Escuta, acolhimento e planos de cuidado.",
                },
                {
                  label: "Coordenação de Curso",
                  icon: GraduationCap,
                  text: "Contexto acadêmico e ações compartilhadas.",
                },
                {
                  label: "Assistência Estudantil",
                  icon: Users,
                  text: "Apoio integral à trajetória do estudante.",
                },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => {
                    setProfile(item.label);
                    navigate("overview");
                  }}
                >
                  <span className="profile-icon">
                    <Icon icon={item.icon} size={22} />
                  </span>
                  <div>
                    <h3>{item.label}</h3>
                    <p>{item.text}</p>
                  </div>
                  <ArrowUpRight size={19} />
                </button>
              ))}
            </div>
          </section>
          <footer className="welcome-footer">
            <span>
              SAD-PE{" "}
              <span className="muted">· Sistema de Apoio à Decisão para Permanência e Êxito</span>
            </span>
            <span>
              Protótipo demonstrativo <span className="footer-dot">·</span> Referência: Plataforma
              Nilo Peçanha
            </span>
            <span>2026 · Rede Federal</span>
          </footer>
        </div>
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
                  onClick={() => navigate(item.id as Page)}
                >
                  <Icon icon={item.icon} size={20} />
                  <span>{item.label}</span>
                  {item.id === "risks" && <b>86</b>}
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
                <p>Referência: Plataforma Nilo Peçanha</p>
                <small>Dados fictícios para demonstração.</small>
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
                    notify("O protótipo apresenta o recorte demonstrativo de 2026 · B1 (Parcial).");
                  }}
                >
                  <option value="2026 · B1 (Parcial)">2026 · B1 (Parcial)</option>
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
                        <strong>Ana Clara precisa de uma escuta</strong>
                        <small>Contato inicial previsto para hoje · 09 out.</small>
                      </span>
                    </button>
                    <button
                      onClick={() => {
                        navigate("student");
                        setMenu(null);
                      }}
                    >
                      <span className="notice-icon blue">
                        <CalendarDays size={17} />
                      </span>
                      <span>
                        <strong>Revisão de acompanhamento</strong>
                        <small>Próxima revisão em 16 de outubro.</small>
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
                  <Avatar name="Mariana Lima" />
                  <span>
                    <strong>Mariana Lima</strong>
                    <small>{profile}</small>
                  </span>
                  <ChevronDown size={14} />
                </button>
                {menu === "profile" && (
                  <div className="dropdown profile-menu">
                    <div className="dropdown-label">SUA CONTA · DEMONSTRAÇÃO</div>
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
            <div className="demo-banner">
              <span>
                <span className="live-dot" />
                AMBIENTE DEMONSTRATIVO
              </span>
              <p>Dados fictícios. Cuidado real com a forma de olhar.</p>
              <button onClick={() => setModal("about")}>
                Sobre este projeto
                <ArrowUpRight size={13} />
              </button>
            </div>
            {isAnalysis && (
              <>
                <div className="page-heading">
                  <div>
                    <div className="section-eyebrow">ACOMPANHAR PARA TRANSFORMAR</div>
                    <h1>
                      {page === "reports" ? (
                        "Relatórios e inteligência de cuidado"
                      ) : (
                        <>
                          Um olhar atento. <span>Novos caminhos.</span>
                        </>
                      )}
                    </h1>
                    <p>
                      {page === "reports"
                        ? "Explore os indicadores e transforme dados em decisões compartilhadas."
                        : "Uma visão compartilhada da permanência, para agir no momento certo."}
                    </p>
                  </div>
                  <ExportMenu data={exportData(students)} report notify={notify} />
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
                    Atualizado em 09 out. 2026, às 08h30
                  </span>
                </div>
                <div className="kpi-grid">
                  <button className="kpi-card" onClick={() => filterRisk("all")}>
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
                        4,2%
                      </span>
                      <span>em relação a 2026.1</span>
                    </div>
                  </button>
                  <button className="kpi-card" onClick={() => filterRisk("Alto")}>
                    <div className="kpi-top">
                      <span>Risco alto</span>
                      <span className="kpi-icon red">
                        <TriangleAlert size={19} />
                      </span>
                    </div>
                    <strong>
                      86<span className="kpi-note red-text">6,9% do total</span>
                    </strong>
                    <div className="kpi-bottom">
                      <span className="mini-dot red-bg" />
                      <span>Contato e escuta prioritários</span>
                      <ArrowUpRight size={14} />
                    </div>
                  </button>
                  <button className="kpi-card" onClick={() => filterRisk("Observação")}>
                    <div className="kpi-top">
                      <span>Em observação</span>
                      <span className="kpi-icon blue">
                        <Eye size={19} />
                      </span>
                    </div>
                    <strong>
                      60<span>alunos</span>
                    </strong>
                    <div className="kpi-bottom">
                      <span className="mini-dot blue-bg" />
                      <span>Sinais aguardando validação</span>
                    </div>
                  </button>
                  <button className="kpi-card" onClick={() => navigate("student")}>
                    <div className="kpi-top">
                      <span>Intervenções em andamento</span>
                      <span className="kpi-icon amber">
                        <HeartHandshake size={19} />
                      </span>
                    </div>
                    <strong>
                      42<span>planos ativos</span>
                    </strong>
                    <div className="kpi-bottom">
                      <span className="avatar-stack small">
                        <Avatar name="Mariana Lima" />
                        <Avatar name="Rafael Costa" />
                        <Avatar name="Juliana Rocha" />
                      </span>
                      <span>Uma rede em ação</span>
                    </div>
                  </button>
                  <button className="kpi-card success-kpi" onClick={() => setModal("success")}>
                    <div className="kpi-top">
                      <span>Sucesso das intervenções</span>
                      <span className="kpi-icon">
                        <Sprout size={19} />
                      </span>
                    </div>
                    <strong>
                      84<span>%</span>
                      <TrendingUp size={26} />
                    </strong>
                    <div className="kpi-bottom">
                      <span>+8 p.p.</span>
                      <span>vs. semestre anterior</span>
                      <ArrowUpRight size={14} />
                    </div>
                  </button>
                </div>
                <div className="attention-strip">
                  <span className="attention-symbol">
                    <Sparkles size={20} />
                  </span>
                  <div>
                    <strong>O próximo passo pode fazer a diferença.</strong>
                    <p>
                      <b>12 estudantes</b> ainda aguardam o primeiro contato. Que tal começar por
                      uma escuta?
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setTab("contact");
                      setRisk("all");
                      navigate("risks");
                    }}
                  >
                    Ver prioridades de hoje
                    <ArrowRight size={16} />
                  </button>
                </div>
                <div className="chart-grid">
                  <section className="panel risk-panel">
                    <div className="panel-heading">
                      <div>
                        <h2>Um retrato da permanência</h2>
                        <p>Distribuição dos estudantes por sinal de risco</p>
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
                          aria-label="Distribuição de risco"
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
                            return (["Baixo", "Médio", "Alto", "Observação"] as Risk[]).map((r) => {
                              const circumference = 2 * Math.PI * 80;
                              const length = (riskInfo[r].count / 1248) * circumference;
                              const offset = start;
                              start += length;
                              return (
                                <circle
                                  key={r}
                                  cx="105"
                                  cy="105"
                                  r="80"
                                  fill="none"
                                  stroke={
                                    {
                                      Baixo: "#41917a",
                                      Médio: "#edb859",
                                      Alto: "#d96e6a",
                                      Observação: "#79a2cf",
                                    }[r]
                                  }
                                  strokeWidth={chartRisk === r ? 30 : 24}
                                  strokeDasharray={`${length - 4} ${circumference - length + 4}`}
                                  strokeDashoffset={-offset}
                                  transform="rotate(-90 105 105)"
                                  tabIndex={0}
                                  role="button"
                                  aria-label={`${formatRisk(r)}: ${riskInfo[r].count}`}
                                  onClick={() => setChartRisk(chartRisk === r ? null : r)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      e.preventDefault();
                                      setChartRisk(r);
                                    }
                                  }}
                                  className="donut-segment"
                                />
                              );
                            });
                          })()}
                          <text x="105" y="103" textAnchor="middle" className="donut-number">
                            {chartRisk ? riskInfo[chartRisk].count : "1.248"}
                          </text>
                          <text x="105" y="126" textAnchor="middle" className="donut-caption">
                            {chartRisk ? formatRisk(chartRisk) : "estudantes"}
                          </text>
                        </svg>
                      </div>
                      <div className="risk-legend">
                        {(["Alto", "Médio", "Baixo", "Observação"] as Risk[]).map((r) => (
                          <button
                            className={chartRisk === r ? "selected" : ""}
                            key={r}
                            onClick={() => setChartRisk(chartRisk === r ? null : r)}
                          >
                            <span className={`mini-dot ${riskInfo[r].color}-bg`} />
                            <span>{formatRisk(r)}</span>
                            <strong>{riskInfo[r].count}</strong>
                            <small>
                              {((riskInfo[r].count / 1248) * 100).toFixed(1).replace(".", ",")}%
                            </small>
                          </button>
                        ))}
                      </div>
                    </div>
                    {chartRisk ? (
                      <div className={`chart-detail ${riskInfo[chartRisk].color}`}>
                        <span>
                          <strong>{riskInfo[chartRisk].count} estudantes</strong> ·{" "}
                          {((riskInfo[chartRisk].count / 1248) * 100).toFixed(1).replace(".", ",")}%
                          do total
                        </span>
                        <button onClick={() => filterRisk(chartRisk)}>
                          Filtrar alunos nesta categoria
                          <ArrowRight size={13} />
                        </button>
                      </div>
                    ) : (
                      <div className="panel-footnote">
                        <Icon icon={Eye} size={14} />
                        Clique no gráfico para explorar cada categoria.
                      </div>
                    )}
                  </section>
                  <section className="panel course-panel">
                    <div className="panel-heading">
                      <div>
                        <h2>Cuidado em movimento</h2>
                        <p>Intervenções por curso técnico integrado</p>
                      </div>
                      <span className="subtle-tag">2026.2</span>
                    </div>
                    <div className="chart-legend">
                      <span>
                        <i className="green-bg" />
                        Concluídas
                      </span>
                      <span>
                        <i className="light-green-bg" />
                        Em andamento
                      </span>
                    </div>
                    <div className="bar-chart">
                      {[
                        { name: "Informática", complete: 24, active: 14 },
                        { name: "Mecânica", complete: 19, active: 12 },
                        { name: "Edificações", complete: 16, active: 9 },
                        { name: "Administração", complete: 13, active: 7 },
                      ].map((item) => (
                        <button
                          key={item.name}
                          className={`bar-row ${selectedCourse === item.name ? "selected" : ""}`}
                          onClick={() =>
                            setSelectedCourse(selectedCourse === item.name ? null : item.name)
                          }
                          aria-label={`${item.name}: ${item.complete} concluídas e ${item.active} em andamento`}
                        >
                          <span className="bar-label">{item.name}</span>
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
                              setRisk("all");
                              navigate("risks");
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
                <div className="bottom-grid">
                  <section className="panel evolution-panel">
                    <div className="panel-heading">
                      <div>
                        <h2>Trajetórias ao longo do semestre</h2>
                        <p>Evolução mensal da frequência e das intervenções</p>
                      </div>
                      <span className="subtle-tag">Jul — Dez 2026</span>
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
                    <div className="panel-footnote">
                      <Clock3 size={13} />
                      *Novembro e dezembro: projeções ilustrativas, não dados consolidados.
                    </div>
                  </section>
                  <section className="panel priorities-panel">
                    <div className="panel-heading">
                      <div>
                        <h2>Uma escuta para hoje</h2>
                        <p>Prioridades que merecem atenção</p>
                      </div>
                      <span className="count-badge red">12</span>
                    </div>
                    {students.slice(0, 3).map((s) => (
                      <button
                        className="priority-student"
                        key={s.id}
                        onClick={() => openStudent(s)}
                      >
                        <Avatar name={s.name} />
                        <span>
                          <strong>{s.name}</strong>
                          <small>
                            {s.course} · {s.frequency}% de frequência
                          </small>
                        </span>
                        <span className={`mini-dot ${riskInfo[s.risk].color}-bg`} />
                        <ChevronRight size={16} />
                      </button>
                    ))}
                    <button
                      className="panel-link"
                      onClick={() => {
                        setTab("contact");
                        setRisk("all");
                        navigate("risks");
                      }}
                    >
                      Ver todas as prioridades
                      <ArrowRight size={15} />
                    </button>
                  </section>
                </div>
                <div className="human-note">
                  <HeartHandshake size={19} />
                  <div>
                    <strong>Os dados apontam sinais. A escuta revela caminhos.</strong>
                    <p>
                      A classificação apoia a avaliação humana e nunca substitui o diálogo com o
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
                  <ExportMenu data={exportData(filtered)} notify={notify} />
                </div>
                <div className="risk-summary-grid">
                  {(Object.keys(riskInfo) as Risk[]).map((r) => {
                    const info = riskInfo[r];
                    return (
                      <button
                        key={r}
                        className={`risk-summary ${risk === r ? "selected" : ""}`}
                        onClick={() => {
                          setRisk(risk === r ? "all" : r);
                          setTab("all");
                        }}
                      >
                        <span className={`summary-icon ${info.color}`}>
                          <Icon icon={info.icon} size={21} />
                        </span>
                        <div>
                          <div>
                            <strong className={`${info.color}-text`}>{info.count}</strong>
                            <span>{formatRisk(r)}</span>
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
                      { id: "priority", name: "Prioridades abertas", count: "146" },
                      { id: "contact", name: "Contato pendente", count: "12" },
                    ].map((t) => (
                      <button
                        className={tab === t.id ? "active" : ""}
                        key={t.id}
                        onClick={() => setTab(t.id)}
                      >
                        {t.name}
                        <span>{t.count}</span>
                      </button>
                    ))}
                    <span className="table-sample-label">AMOSTRA DEMONSTRATIVA</span>
                  </div>
                  <div className="filter-section">
                    <div className="filters">
                      <label className="search-input">
                        <Search size={17} />
                        <input
                          aria-label="Buscar por nome ou matrícula"
                          placeholder="Buscar por nome ou matrícula"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                        {search && (
                          <button onClick={() => setSearch("")} aria-label="Limpar busca">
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
                        {["Informática", "Mecânica", "Edificações", "Administração"].map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                      <select
                        aria-label="Filtrar por risco"
                        value={risk}
                        onChange={(e) => setRisk(e.target.value)}
                      >
                        <option value="all">Todos os riscos</option>
                        {(Object.keys(riskInfo) as Risk[]).map((r) => (
                          <option key={r} value={r}>
                            {formatRisk(r)}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Filtrar por responsável"
                        value={owner}
                        onChange={(e) => setOwner(e.target.value)}
                      >
                        <option value="all">Todos os responsáveis</option>
                        {["Mariana Lima", "Rafael Costa", "Juliana Rocha"].map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                    </div>
                    <div className="filter-meta">
                      <span>
                        Recorte: <span className="subtle-tag">{period}</span>
                        <button
                          onClick={() => {
                            setSearch("");
                            setRisk("all");
                            setCourse("all");
                            setOwner("all");
                            setTab("all");
                          }}
                        >
                          Limpar filtros
                        </button>
                      </span>
                      <label>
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
                  </div>
                  <div className="student-alert">
                    <TriangleAlert size={16} />
                    <span>
                      <strong>Ana Clara Souza precisa de contato inicial hoje.</strong> Frequência
                      de 62% e três entregas pendentes.
                    </span>
                    <button onClick={() => openStudent(students[0])}>
                      Intervir agora
                      <ArrowRight size={14} />
                    </button>
                  </div>
                  <div className="table-scroll">
                    <table className="students-table">
                      <thead>
                        <tr>
                          <SortableHeader
                            label="ALUNO / MATRÍCULA"
                            column="name"
                            sort={sort}
                            onSort={sortByColumn}
                          />
                          <SortableHeader
                            label="CURSO / ETAPA"
                            column="course"
                            sort={sort}
                            onSort={sortByColumn}
                          />
                          <SortableHeader
                            label="RISCO"
                            column="risk"
                            sort={sort}
                            onSort={sortByColumn}
                          />
                          <SortableHeader
                            label="FREQUÊNCIA"
                            column="frequency"
                            sort={sort}
                            onSort={sortByColumn}
                          />
                          <th scope="col">SINAL / ACOMPANHAMENTO</th>
                          <SortableHeader
                            label="RESPONSÁVEL"
                            column="owner"
                            sort={sort}
                            onSort={sortByColumn}
                          />
                          <th>
                            <span className="sr-only">Ver aluno</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((s) => (
                          <tr
                            key={s.id}
                            onClick={() => openStudent(s)}
                            className={s.id === "0241" ? "highlight-row" : ""}
                          >
                            <td>
                              <div className="student-name">
                                <Avatar name={s.name} />
                                <div>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openStudent(s);
                                    }}
                                  >
                                    {s.name}
                                  </button>
                                  <small>DEMO-{s.id}</small>
                                </div>
                              </div>
                            </td>
                            <td>
                              Técnico em {s.course}
                              <small>Integrado · {s.year}º ano</small>
                            </td>
                            <td>
                              <Badge risk={s.risk} />
                            </td>
                            <td>
                              <div className={`frequency ${riskInfo[s.risk].color}-text`}>
                                <strong>{s.frequency}%</strong>
                                <span>
                                  <i
                                    style={{ width: `${s.frequency}%` }}
                                    className={`${riskInfo[s.risk].color}-bg`}
                                  />
                                </span>
                              </div>
                            </td>
                            <td>
                              <span className="signal-label">
                                {s.risk === "Alto" && <TriangleAlert size={12} />}
                                {s.signal}
                              </span>
                              <small className={s.id === "0241" ? "red-text" : ""}>
                                {s.status}
                              </small>
                            </td>
                            <td>
                              <span className="owner-name">{s.owner}</span>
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
                            setRisk("all");
                            setCourse("all");
                            setOwner("all");
                            setTab("all");
                          }}
                        >
                          Limpar todos os filtros
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="table-bottom">
                    <span>
                      Mostrando <strong>{filtered.length}</strong> de 8 alunos da amostra{" "}
                      <span className="context-dot">·</span> Universo demonstrativo: 1.248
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
                </section>
                <div className="criteria-note">
                  <CircleAlert size={16} />
                  <p>
                    A classificação considera sinais fictícios de frequência e desempenho. “Em
                    observação” indica uma situação a validar, não um risco confirmado.
                  </p>
                  <button onClick={() => setModal("methodology")}>
                    Entender os critérios
                    <ArrowUpRight size={13} />
                  </button>
                </div>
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
                    <div className="section-eyebrow">ESCUTA, ACOLHIMENTO E PRÓXIMOS PASSOS</div>
                    <h1>Um plano para seguir em frente</h1>
                    <p>Transforme sinais de atenção em apoio e caminhos construídos em conjunto.</p>
                  </div>
                  <span className="subtle-tag">
                    <LockKeyhole size={12} />
                    Acesso reservado à equipe
                  </span>
                </div>
                <section className="panel student-profile">
                  <Avatar name={student.name} large />
                  <div className="student-bio">
                    <h2>
                      {student.name}
                      <span className="subtle-tag">DEMO-{student.id}</span>
                    </h2>
                    <p>
                      Técnico em {student.course} · Integrado · {student.year}º ano
                    </p>
                    <small>
                      Campus Aracaju · Turma {student.course.slice(0, 3).toUpperCase()}-
                      {student.year}B · Vespertino · Ingresso em 2025
                    </small>
                  </div>
                  <div className="student-risk">
                    <Badge risk={student.risk} />
                    <strong className={`${riskInfo[student.risk].color}-text`}>
                      {student.status}
                    </strong>
                    <small>Sinais revisados em 08 out. 2026</small>
                  </div>
                  <div className="student-profile-footer">
                    <span>
                      <Users size={15} />
                      Responsável: {student.owner}
                    </span>
                    <span>
                      <Clock3 size={15} />
                      {evidence.contact.outcome}
                    </span>
                    <span>
                      <CalendarDays size={15} />
                      Plano aberto em 08 out.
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
                          <h2>Plano de acompanhamento</h2>
                          <p>
                            {currentCase.actions.filter((a) => a.done).length} de{" "}
                            {currentCase.actions.length} ações concluídas · Construir com o
                            estudante
                          </p>
                        </div>
                        <button
                          className="button secondary small"
                          onClick={() => setModal("action")}
                        >
                          <Plus size={16} />
                          Nova ação
                        </button>
                      </div>
                      <div className="plan-progress">
                        <span
                          style={{
                            width: `${(currentCase.actions.filter((a) => a.done).length / currentCase.actions.length) * 100}%`,
                          }}
                        />
                      </div>
                      <div className="action-list">
                        {currentCase.actions.map((a, i) => (
                          <label
                            key={i}
                            className={`action-item ${a.done ? "done" : i === 0 ? "urgent" : ""}`}
                          >
                            <input
                              type="checkbox"
                              checked={a.done}
                              onChange={() =>
                                updateCase({
                                  ...currentCase,
                                  actions: currentCase.actions.map((item, j) =>
                                    i === j ? { ...item, done: !item.done } : item,
                                  ),
                                })
                              }
                            />
                            <div>
                              <div className="action-title">
                                <strong>{a.title}</strong>
                                <span
                                  className={`badge ${a.done ? "green" : i === 0 ? "red" : "neutral"}`}
                                >
                                  {a.done
                                    ? "Concluída"
                                    : i === 0
                                      ? "Prioridade de hoje"
                                      : "Planejada"}
                                </span>
                              </div>
                              <p>{a.description}</p>
                              <small>
                                <CalendarDays size={12} />
                                {a.date}
                                <span>{a.owner}</span>
                              </small>
                            </div>
                          </label>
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
                        { name: student.owner, job: "Pedagogia · Responsável pelo caso" },
                        {
                          name: student.owner === "Rafael Costa" ? "Mariana Lima" : "Rafael Costa",
                          job: "Coordenação do curso",
                        },
                        { name: "Juliana Rocha", job: "Assistência estudantil" },
                      ].map((person, i) => (
                        <div className="network-person" key={i}>
                          <Avatar name={person.name} />
                          <div>
                            <strong>{person.name}</strong>
                            <small>{person.job}</small>
                          </div>
                        </div>
                      ))}
                      <button className="panel-link" onClick={() => setModal("network")}>
                        Ver contatos da rede
                        <ArrowRight size={15} />
                      </button>
                    </section>
                    <section className="review-card">
                      <div>
                        <CalendarDays size={17} />
                        <strong>Próxima revisão do caso</strong>
                      </div>
                      <h2>16 de outubro</h2>
                      <p>Revisar o retorno ao contato, a frequência e os combinados de retomada.</p>
                      <span>
                        <Check size={14} />
                        Reavaliar com o estudante e a equipe.
                      </span>
                    </section>
                    <form className="panel record-panel" onSubmit={saveRecord}>
                      <h2>Registrar acompanhamento</h2>
                      <label htmlFor="record">O que foi combinado com o estudante?</label>
                      <textarea
                        id="record"
                        required
                        value={recordText}
                        onChange={(e) => setRecordText(e.target.value)}
                        placeholder="Descreva a escuta, os encaminhamentos e os próximos passos..."
                      />
                      <small>
                        <LockKeyhole size={12} />
                        Registro reservado à equipe responsável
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
                Dados exclusivamente fictícios. O risco é um sinal para avaliação humana, não um
                diagnóstico automático.
              </span>
              <span>
                Feito para cuidar. <Sprout size={14} />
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
              ? "Nova ação de acompanhamento"
              : modal === "settings"
                ? "Configurações do protótipo"
                : modal === "network"
                  ? "Uma rede para apoiar"
                  : modal === "guide"
                    ? "Guia de Acompanhamento"
                    : modal === "success"
                      ? "Sucesso das intervenções"
                      : modal === "about"
                        ? "Sobre o SAD-PE"
                        : "Dados que orientam. Pessoas que decidem."
          }
          onClose={() => setModal(null)}
        >
          {modal === "action" ? (
            <form className="modal-form" onSubmit={saveAction}>
              <p>Defina um próximo passo possível, construído com o estudante.</p>
              <label>
                Título da ação
                <input
                  autoFocus
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ex.: Agendar uma conversa de acolhimento"
                />
              </label>
              <label>
                Descrição
                <textarea
                  required
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Como essa ação pode apoiar o estudante?"
                />
              </label>
              <div className="form-row">
                <label>
                  Data prevista
                  <input
                    required
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                  />
                </label>
                <label>
                  Responsável
                  <select value={newOwner} onChange={(e) => setNewOwner(e.target.value)}>
                    {["Mariana Lima", "Rafael Costa", "Juliana Rocha"].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="modal-actions">
                <button type="button" className="button secondary" onClick={() => setModal(null)}>
                  Cancelar
                </button>
                <button className="button primary" type="submit">
                  <Plus size={16} />
                  Adicionar ação
                </button>
              </div>
            </form>
          ) : modal === "settings" ? (
            <div className="modal-form">
              <p>
                Personalize o perfil usado nesta demonstração. Não há autenticação nem armazenamento
                permanente.
              </p>
              <label>
                Perfil de visualização
                <select value={profile} onChange={(e) => setProfile(e.target.value)}>
                  {["Equipe Pedagógica", "Coordenação de Curso", "Assistência Estudantil"].map(
                    (p) => (
                      <option key={p}>{p}</option>
                    ),
                  )}
                </select>
              </label>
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
                  notify("Preferências atualizadas para esta sessão.");
                }}
              >
                Concluir
                <Check size={16} />
              </button>
            </div>
          ) : modal === "network" ? (
            <div className="modal-copy">
              <p>Contatos exclusivamente fictícios para demonstrar o trabalho compartilhado.</p>
              {["Mariana Lima", "Rafael Costa", "Juliana Rocha"].map((n) => (
                <div className="contact-row" key={n}>
                  <Avatar name={n} />
                  <div>
                    <strong>{n}</strong>
                    <small>{n.toLowerCase().replace(" ", ".")}@campus.example</small>
                  </div>
                  <Mail size={18} />
                </div>
              ))}
              <p className="info-box">
                Use os canais institucionais autorizados. Não compartilhe informações sensíveis fora
                da equipe responsável.
              </p>
            </div>
          ) : modal === "success" ? (
            <div className="modal-copy">
              <span className="modal-highlight">84%</span>
              <h3>Retomada de vínculo e participação</h3>
              <p>
                No cenário demonstrativo, 84% dos planos avaliados apresentaram evolução favorável
                de frequência ou retomada das atividades pactuadas.
              </p>
              <p className="info-box">
                Indicador ilustrativo: não representa uma medição oficial. A evolução deve
                considerar o contexto e a avaliação compartilhada com cada estudante.
              </p>
            </div>
          ) : modal === "guide" ? (
            <div className="modal-copy">
              <p>Um roteiro de cuidado para construir vínculos, não rótulos.</p>
              {[
                {
                  title: "1. Observe os sinais com contexto",
                  text: "Revise frequência e entregas. Um alerta é um convite à atenção, nunca um diagnóstico.",
                },
                {
                  title: "2. Acolha antes de encaminhar",
                  text: "Faça contato pelo canal institucional e escute sem julgamentos.",
                },
                {
                  title: "3. Construa um plano possível",
                  text: "Combine ações, responsáveis e datas com o estudante e a rede de apoio.",
                },
                {
                  title: "4. Acompanhe a trajetória",
                  text: "Registre somente o necessário, reavalie os combinados e reconheça os avanços.",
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
                Uma proposta de acompanhamento preventivo da evasão escolar, inspirada na identidade
                institucional da Rede Federal e na ergonomia do SUAP.
              </p>
              <p>
                As pessoas e todos os indicadores apresentados para o Campus Aracaju são fictícios.
                As alterações são temporárias e ficam apenas nesta sessão do protótipo.
              </p>
              <p className="info-box">
                Sem conexão com sistemas institucionais, sem acesso a dados pessoais reais e sem
                vínculo oficial com a Plataforma Nilo Peçanha.
              </p>
            </div>
          ) : (
            <div className="modal-copy">
              <p>
                A Plataforma Nilo Peçanha é uma referência pública para compreender os indicadores
                da educação profissional, científica e tecnológica.
              </p>
              <h3>Neste protótipo, o foco é o cuidado preventivo.</h3>
              <div className="methodology-rows">
                {(Object.keys(riskInfo) as Risk[]).map((r) => (
                  <div key={r}>
                    <Badge risk={r} />
                    <span>{riskInfo[r].detail}</span>
                  </div>
                ))}
              </div>
              <p>
                Os sinais demonstrativos combinam frequência e desempenho. Não representam uma
                metodologia oficial de classificação da Plataforma Nilo Peçanha nem substituem
                avaliação humana.
              </p>
              <p className="info-box">
                “Em observação” indica sinais que precisam ser validados. Nenhum indicador,
                isoladamente, explica uma trajetória.
              </p>
              <a
                className="text-button"
                href="https://www.gov.br/mec/pt-br/pnp"
                target="_blank"
                rel="noreferrer"
              >
                Conhecer a Plataforma Nilo Peçanha
                <ArrowUpRight size={15} />
              </a>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
