import { Bell, Briefcase, Building2, CalendarDays, FileText, FolderKanban, House, IdCard, MessagesSquare, PenLine, Settings, Users } from "lucide-react";
import type { ReactNode } from "react";
import type { NavIcon } from "~/app/navigation";

/** One icon per part of the navigation, from the set the site uses (lucide). */
export const navIcons: Record<NavIcon, ReactNode> = {
  start: <House />,
  projects: <FolderKanban />,
  inquiries: <MessagesSquare />,
  dossiers: <FileText />,
  network: <Users />,
  passport: <IdCard />,
  jobs: <Briefcase />,
  clients: <Building2 />,
  agenda: <CalendarDays />,
  signing: <PenLine />,
  notifications: <Bell />,
  settings: <Settings />,
};
