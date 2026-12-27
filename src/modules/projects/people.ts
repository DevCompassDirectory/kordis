// The jobs of a project, read through project_people (ARCHITECTUUR 3.69). Inhuur shows every job (J2), Dossiers
// the accepted ones with their dossier (E4.1, 3.101). The step comes from personStep on the same facts the zzp'er gets, so the planner, the
// project lead and the zzp'er see one event. Herinner, Annuleren and a message go through functions.
import { callWithSession } from "~/core/auth/session";
import type { FunctionResult } from "~/core/data/callFunction";
import { getSupabase } from "~/core/data/supabase";
import type { PersonStep } from "~/core/status/enums";
import {
  personStep,
  type StepFacts,
  stepInput,
} from "~/core/status/personStep";

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export type PeopleViewer = "manager" | "project_lead";

export interface PeopleRole {
  id: string;
  name: string;
  headcount: number;
  startsOn: string;
  endsOn: string;
  hired: number;
}

export interface PeoplePerson {
  id: string;
  personName: string;
  businessName: string | null;
  roleIds: string[];
  startsOn: string;
  endsOn: string;
  /** The day it was sent, in the Netherlands: for Uitgenodigd, sinds. */
  invitedOn: string | null;
  remindedToday: boolean;
  /** The request Herinneren reminds while he has not signed his confirmation (0109, R.4). */
  signatureRequestId: string | null;
  step: PersonStep;
  /** Accepted: he comes, and has a dossier (E4.1). Before that, only Inhuur shows him (J2). */
  accepted: boolean;
  /** Every question of the role is confirmed in his draft dossier: only 12 and 13 are left (P.11a). */
  roleDone: boolean;
  /** Which required certificates are missing; null when he did not accept and does not share his passport. */
  missing: string[] | null;
  cancelledAt: string | null;
  cancelledBySide: "hiring_org" | "worker" | null;
  cancelReason: string | null;
  declineReason: string | null;
  messages: number;
}

export interface People {
  viewer: PeopleViewer;
  roles: PeopleRole[];
  people: PeoplePerson[];
}

type Raw = Record<string, unknown>;

/** The day of a moment in the Netherlands, as 2027-03-03. */
const dutchDay = (moment: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }).format(
    new Date(moment),
  );

export function peopleFrom(raw: unknown): People | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Raw;
  const viewer: PeopleViewer =
    r.viewer === "manager" ? "manager" : "project_lead";
  return {
    viewer,
    roles: (Array.isArray(r.roles) ? (r.roles as Raw[]) : []).map((role) => ({
      id: String(role.id),
      name: String(role.name ?? ""),
      headcount: Number(role.headcount ?? 1),
      startsOn: String(role.startsOn),
      endsOn: String(role.endsOn),
      hired: Number(role.hired ?? 0),
    })),
    people: (Array.isArray(r.people) ? (r.people as Raw[]) : []).map((p) => ({
      id: String(p.id),
      personName: String(p.personName ?? ""),
      businessName: typeof p.businessName === "string" ? p.businessName : null,
      roleIds: Array.isArray(p.roleIds) ? (p.roleIds as string[]) : [],
      startsOn: String(p.startsOn),
      endsOn: String(p.endsOn),
      invitedOn: typeof p.invitedAt === "string" ? dutchDay(p.invitedAt) : null,
      remindedToday: p.remindedToday === true,
      signatureRequestId: typeof p.signatureRequestId === "string" ? p.signatureRequestId : null,
      step: personStep(stepInput(p.step as StepFacts, viewer)),
      accepted: (p.step as StepFacts | undefined)?.booking_state === "accepted",
      roleDone: (p.step as Raw | undefined)?.dossier_role_done === true,
      missing: Array.isArray(p.missing) ? (p.missing as string[]) : null,
      cancelledAt: typeof p.cancelledAt === "string" ? p.cancelledAt : null,
      cancelledBySide:
        p.cancelledBySide === "worker" || p.cancelledBySide === "hiring_org"
          ? p.cancelledBySide
          : null,
      cancelReason: typeof p.cancelReason === "string" ? p.cancelReason : null,
      declineReason:
        typeof p.declineReason === "string" ? p.declineReason : null,
      messages: Number(p.messages ?? 0),
    })),
  };
}

export async function fetchPeople(projectId: string): Promise<People | null> {
  const { data, error } = await client().rpc("project_people", {
    p_project: projectId,
  });
  if (error) throw error;
  return peopleFrom(data);
}

/** Declined and cancelled stand at the bottom, folded in (E4.1 3). */
export const isClosed = (step: PersonStep) =>
  step === "declined" || step === "cancelled";

/** The steps where Herinner is the button (E4.1 3). Waiting for a signature comes with signing (2.12). */
export const remindable: PersonStep[] = [
  "invited",
  "proposal_back",
  "waiting_worker",
];

/**
 * The list per role: someone with more roles stands once, under his first role (E4.1 3). A job whose
 * roles are all gone stands under the first role there is, so nobody drops out of the list.
 */
export function groupByRole(
  people: PeoplePerson[],
  roles: PeopleRole[],
): Array<{ role: PeopleRole; people: PeoplePerson[] }> {
  const known = new Set(roles.map((r) => r.id));
  return roles.map((role, index) => ({
    role,
    people: people.filter((p) => {
      const first = p.roleIds.find((id) => known.has(id));
      return first === role.id || (first === undefined && index === 0);
    }),
  }));
}

export async function remindBooking(
  bookingId: string,
): Promise<FunctionResult<{ bookingId: string; mailed: boolean }>> {
  return callWithSession("remind-booking", { bookingId });
}

export async function cancelBooking(
  bookingId: string,
  reason: string,
): Promise<FunctionResult<{ bookingId: string }>> {
  return callWithSession("cancel-booking", {
    bookingId,
    reason: reason.trim(),
  });
}

export interface BookingMessage {
  id: string;
  body: string;
  createdAt: string;
  mine: boolean;
  senderName: string;
}

export async function fetchBookingMessages(
  bookingId: string,
): Promise<BookingMessage[]> {
  const { data, error } = await client().rpc("booking_messages_for", {
    p_booking: bookingId,
  });
  if (error) throw error;
  return Array.isArray(data) ? (data as unknown as BookingMessage[]) : [];
}

export async function sendBookingMessage(
  bookingId: string,
  body: string,
): Promise<FunctionResult<{ bookingId: string }>> {
  return callWithSession("post-booking-message", {
    bookingId,
    body: body.trim(),
  });
}

/** A signal that a job of this project changed; the tab reads its list again (E4.1 8). */
export function watchProject(
  projectId: string,
  onChange: () => void,
): () => void {
  const c = getSupabase() as unknown as {
    channel?: (name: string) => {
      on: (
        event: string,
        filter: Record<string, string>,
        callback: () => void,
      ) => { subscribe: () => unknown };
    };
    removeChannel?: (channel: unknown) => unknown;
  } | null;
  if (!c?.channel) return () => undefined;
  const channel = c
    .channel(`project-people-${projectId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "bookings",
        filter: `project_id=eq.${projectId}`,
      },
      onChange,
    )
    .subscribe();
  return () => void c.removeChannel?.(channel);
}
