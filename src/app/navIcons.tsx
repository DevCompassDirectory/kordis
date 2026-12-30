import {
  AppWindow,
  Bell,
  Briefcase,
  Building2,
  CalendarDays,
  ClipboardList,
  Columns3,
  FileText,
  House,
  IdCard,
  List,
  MessageCircle,
  PenLine,
  ScrollText,
  Settings,
  UsersRound,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import type { NavIcon } from "~/app/navigation";

/**
 * One icon per part of the menu (O.38), from lucide in the nearest shape of the proef; RailItem draws them with a
 * line of 1.6.
 */
export const navIcons: Record<NavIcon, ReactNode> = {
  start: <House />,
  projects: <AppWindow />,
  planBoard: <Columns3 />,
  inquiries: <List />,
  dossiers: <FileText />,
  network: <Users />,
  passport: <IdCard />,
  jobs: <Briefcase />,
  clients: <Building2 />,
  agenda: <CalendarDays />,
  crewRequests: <ClipboardList />,
  crew: <UsersRound />,
  messages: <MessageCircle />,
  signing: <PenLine />,
  notifications: <Bell />,
  terms: <ScrollText />,
  settings: <Settings />,
};
