// The modules of Kordis in the order we build them (A02 3), with their stage and their functions.
// Functies and the block Richting on Home both read this list: when a module moves on, it changes
// here and nowhere else (A02 5). A stage never has a date, and nothing here has a price.
import {
  BadgeCheck,
  Boxes,
  Calendar,
  CalendarClock,
  CalendarRange,
  ClipboardList,
  Clock,
  Compass,
  Copy,
  FileArchive,
  FileSignature,
  Files,
  FolderKanban,
  Globe,
  Handshake,
  IdCard,
  LayoutGrid,
  Link2,
  type LucideIcon,
  MessageSquare,
  Package,
  PenLine,
  Repeat,
  Send,
  Tent,
  Ticket,
  Truck,
  UserCog,
  UserPlus,
  Users,
} from "lucide-react";
import type { TextKey } from "~/core/i18n/resources";
import { href } from "~/core/routing/paths";
import type { RoadmapStage } from "~/core/status/enums";

export interface SiteModule {
  key: ModuleKey;
  /** The anchor of its block on Functies. Never changes once it is on the site. */
  anchor: string;
  icon: LucideIcon;
  stage: RoadmapStage;
  /** The page with the full story, only for a module we wrote one for. */
  page?: string;
  /** Part of the core, so no price of its own and no card among the modules on Prijzen (A08 10). */
  inCore?: true;
  /** The functions under the module, in the order the work runs. */
  functions: readonly string[];
  /** Whether a function has a sentence under its name. Later modules only have names (ARCHITECTUUR 3.19). */
  describedFunctions: boolean;
}

export type ModuleKey = "core" | "planning" | "hours" | "materials" | "event" | "accreditation" | "ticketing" | "rental";

export const siteModules: readonly SiteModule[] = [
  {
    key: "core",
    anchor: "mensen-en-dossiers",
    icon: Users,
    stage: "available",
    inCore: true,
    page: href("featuresPeople"),
    describedFunctions: true,
    functions: ["passport", "terms", "project", "inquiry", "hire", "dossier", "outcome", "signing", "abroad", "chain", "documents", "bundle"],
  },
  {
    key: "planning",
    anchor: "planning",
    icon: CalendarRange,
    stage: "available",
    inCore: true,
    page: href("featuresPlanning"),
    describedFunctions: true,
    functions: ["shifts", "team", "staff", "crew", "replacement", "board", "chat", "calendar", "reuse", "review"],
  },
  { key: "hours", anchor: "uren-en-facturatie", icon: Clock, stage: "later", describedFunctions: false, functions: ["entry", "invoice", "surcharges", "staff", "reports"] },
  { key: "materials", anchor: "materiaal", icon: Package, stage: "later", describedFunctions: false, functions: ["stock", "inspections", "issue", "maintenance"] },
  { key: "event", anchor: "evenement", icon: Tent, stage: "later", describedFunctions: false, functions: ["phases", "quotes", "slots", "shared", "callsheets", "lodging"] },
  { key: "accreditation", anchor: "accreditatie", icon: BadgeCheck, stage: "later", describedFunctions: false, functions: ["workers", "parties", "guests", "gate"] },
  { key: "ticketing", anchor: "ticketing", icon: Ticket, stage: "later", describedFunctions: false, functions: ["connect", "import", "scan", "attendance"] },
  { key: "rental", anchor: "verhuur-en-offertes", icon: Boxes, stage: "later", describedFunctions: false, functions: ["catalogue", "quote", "availability", "delivery", "invoice", "request"] },
];

/** The icon of a described function, on its tile (DESIGN-SITE 5: drawn in code, no pictures). */
export const functionIcons: Partial<Record<string, LucideIcon>> = {
  "core.passport": IdCard,
  "core.terms": FileSignature,
  "core.project": FolderKanban,
  "core.inquiry": Send,
  "core.hire": UserPlus,
  "core.dossier": ClipboardList,
  "core.outcome": Compass,
  "core.signing": PenLine,
  "core.abroad": Globe,
  "core.chain": Link2,
  "core.documents": Files,
  "core.bundle": FileArchive,
  "planning.shifts": CalendarClock,
  "planning.team": Users,
  "planning.staff": UserCog,
  "planning.crew": Truck,
  "planning.replacement": Repeat,
  "planning.board": LayoutGrid,
  "planning.chat": MessageSquare,
  "planning.calendar": Calendar,
  "planning.reuse": Copy,
  "planning.review": Handshake,
};

export const moduleTitleKey = (module: ModuleKey) => `site.modules.${module}.title` as TextKey;
export const moduleBodyKey = (module: ModuleKey) => `site.modules.${module}.body` as TextKey;
export const functionTitleKey = (module: ModuleKey, name: string) => `site.features.${module}.${name}.title` as TextKey;
export const functionBodyKey = (module: ModuleKey, name: string) => `site.features.${module}.${name}.body` as TextKey;
