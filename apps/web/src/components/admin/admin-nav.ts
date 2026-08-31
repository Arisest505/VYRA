import {
  Atom,
  BarChart3,
  BookOpen,
  Boxes,
  CalendarDays,
  CircleHelp,
  ClipboardCheck,
  Database,
  Dna,
  FileBarChart,
  Frame,
  GalleryVerticalEnd,
  Gem,
  Gift,
  KeyRound,
  Layers,
  LayoutDashboard,
  Leaf,
  Library,
  MessageSquare,
  Package,
  ScrollText,
  Settings,
  Shapes,
  ShoppingBag,
  Sparkles,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";

export const GOLD = "#d4af37";

export interface AdminNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  color: string;
}

export interface AdminNavSection {
  title: string;
  golden: boolean;
  items: AdminNavItem[];
}

export const ADMIN_NAV: AdminNavSection[] = [
  {
    title: "General",
    golden: false,
    items: [
      { href: "/admin", label: "Inicio", icon: LayoutDashboard, color: "#0d9488" },
      { href: "/admin/usuarios", label: "Usuarios", icon: Users, color: "#3b82f6" },
      { href: "/admin/ordenes", label: "Órdenes", icon: ShoppingBag, color: "#06b6d4" },
      { href: "/admin/reportes", label: "Reportes", icon: FileBarChart, color: "#8b5cf6" },
      { href: "/admin/estadisticas", label: "Estadísticas", icon: BarChart3, color: "#10b981" },
      { href: "/admin/mensajes", label: "Mensajes", icon: MessageSquare, color: "#ef4444" },
      { href: "/admin/solicitudes", label: "Solicitudes", icon: ClipboardCheck, color: "#f97316" },
    ],
  },
  {
    title: "Contenido",
    golden: false,
    items: [
      { href: "/admin/contenido/misiones", label: "Misiones", icon: Target, color: "#0d9488" },
      { href: "/admin/contenido/cartas", label: "Cartas", icon: GalleryVerticalEnd, color: "#8b5cf6" },
      { href: "/admin/contenido/variantes", label: "Variantes de Arte", icon: Layers, color: "#22c55e" },
      { href: "/admin/contenido/sobres", label: "Sobres", icon: Package, color: "#f43f5e" },
      { href: "/admin/contenido/criaturas", label: "Criaturas", icon: Dna, color: "#10b981" },
      { href: "/admin/contenido/generaciones", label: "Generaciones", icon: Boxes, color: "#f59e0b" },
      { href: "/admin/contenido/colecciones", label: "Colecciones", icon: Library, color: "#06b6d4" },
      { href: "/admin/contenido/rarezas", label: "Rarezas", icon: Gem, color: "#ec4899" },
      { href: "/admin/contenido/biomas", label: "Biomas", icon: Leaf, color: "#84cc16" },
      { href: "/admin/contenido/especies", label: "Especies", icon: Shapes, color: "#22c55e" },
      { href: "/admin/contenido/nucleos", label: "Núcleos", icon: Atom, color: "#14b8a6" },
      { href: "/admin/contenido/eventos", label: "Eventos", icon: CalendarDays, color: "#6366f1" },
      { href: "/admin/contenido/preguntas", label: "Preguntas", icon: CircleHelp, color: "#e11d48" },
      { href: "/admin/contenido/cosmeticos", label: "Cosméticos", icon: Sparkles, color: "#f59e0b" },
      { href: "/admin/contenido/bordes", label: "Bordes de Nivel", icon: Frame, color: "#d4af37" },
      { href: "/admin/contenido/lore", label: "Lore", icon: BookOpen, color: "#0ea5e9" },
      { href: "/admin/contenido/recompensas", label: "Recompensas", icon: Gift, color: "#0d9488" },
    ],
  },
  {
    title: "Administración",
    golden: true,
    items: [
      { href: "/admin/configuracion", label: "Configuración Global", icon: Settings, color: GOLD },
      { href: "/admin/permisos", label: "Permisos", icon: KeyRound, color: GOLD },
      { href: "/admin/logs", label: "Logs del Sistema", icon: ScrollText, color: GOLD },
      { href: "/admin/base-de-datos", label: "Base de Datos", icon: Database, color: GOLD },
    ],
  },
];
