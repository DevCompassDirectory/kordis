// What a row of Per partij says (E4.1, O.53a): the line under the name, the three cells with a pill and a line, and
// the one action that is now to be done. One function for the table and the accordion, so they never differ.
import { formatList, formatShortDay } from "~/core/i18n/format";
import type { TextFunction } from "~/core/i18n/useText";
import { personStepText } from "~/core/status/personStep";
import type { PeopleViewer } from "~/modules/projects/people";
import { isSignedOff, type Party, type PartyDocuments } from "~/modules/projects/parties";

export interface Cell {
  pill: string;
  line: string;
  /** Brand when this part is rond; otherwise neutral. Never green or orange: that is the outcome. */
  done: boolean;
}

export type PartyAction = "complete" | "lock" | "remind" | "open";

export interface PartyView {
  sub: string;
  terms: Cell;
  documents: Cell;
  file: Cell;
  action: { kind: PartyAction; label: string; primary: boolean } | null;
}

/** 2 van 3, with the titles still open; for someone with people, the names of who still has to sign, he first. */
function documentsCell(text: TextFunction, name: string, own: PartyDocuments, people: { name: string; documents: PartyDocuments }[] = []): Cell {
  const total = own.total + people.reduce((n, p) => n + p.documents.total, 0);
  const signed = own.signed + people.reduce((n, p) => n + p.documents.signed, 0);
  if (total === 0) return { pill: text("people.parties.docs.none"), line: text("people.parties.docs.none.body"), done: true };
  const pill = text("people.parties.docs.count", { signed, total });
  if (signed === total) return { pill, line: text("people.parties.docs.signed"), done: true };
  const open =
    people.length > 0
      ? [{ name, documents: own }, ...people].filter((p) => p.documents.signed < p.documents.total).map((p) => p.name)
      : own.open;
  return { pill, line: text("people.parties.docs.open", { titles: formatList(open) }), done: false };
}

export function partyView(text: TextFunction, party: Party, viewer: PeopleViewer): PartyView {
  const withPeople = party.people.length > 0;
  const sub = withPeople
    ? text("people.parties.who.people", { count: party.people.length + 1 })
    : party.shifts > 0
      ? text("people.parties.who.shifts", { count: party.shifts })
      : isSignedOff(party)
        ? text("people.parties.who.signedOff")
        : text("people.parties.who.none");

  const terms: Cell = party.standing
    ? {
        pill: text("people.parties.terms.standing"),
        line: text(
          party.deviates
            ? "people.parties.terms.deviates"
            : withPeople
              ? "people.parties.terms.standing.people"
              : "people.parties.terms.standing.body",
        ),
        done: true,
      }
    : { pill: text("people.parties.terms.own"), line: text("people.parties.terms.own.body"), done: true };

  const file = fileCell(text, party, viewer);
  return { sub, terms, documents: documentsCell(text, party.name, party.documents, party.people), file, action: actionOf(text, party, viewer) };
}

function fileCell(text: TextFunction, party: Party, viewer: PeopleViewer): Cell {
  // Afgemeld: his dossier waits on no one any more, so it never says Jij (3.201).
  if (isSignedOff(party) && (party.step === "you_complete" || party.step === "you_lock"))
    return { pill: text("people.parties.file.signedOff"), line: text("people.parties.file.signedOff.body"), done: false };
  switch (party.step) {
    case "you_complete":
      return {
        pill: text("people.parties.file.complete"),
        line: party.previousOn
          ? text("people.parties.file.previous", { date: formatShortDay(party.previousOn) })
          : text("people.parties.file.first"),
        done: false,
      };
    case "you_lock":
      return { pill: text("people.parties.file.lock"), line: text("people.parties.file.lock.body"), done: false };
    case "awaiting_signature":
      return {
        pill: text("people.parties.file.locked"),
        line: text("people.parties.file.locked.body", { name: party.name }),
        done: false,
      };
    case "complete": {
      const on = party.signedOn ?? party.lockedOn;
      return {
        pill: text("people.parties.file.round"),
        line: on ? text("people.parties.file.round.body", { date: formatShortDay(on) }) : "",
        done: true,
      };
    }
    case "waiting_planner":
      return { pill: text("people.parties.file.planner"), line: text("people.parties.file.planner.body"), done: false };
    default: {
      const { label } = personStepText(party.step, viewer);
      return { pill: text(label, { name: party.name }), line: "", done: false };
    }
  }
}

function actionOf(text: TextFunction, party: Party, viewer: PeopleViewer): PartyView["action"] {
  if (isSignedOff(party)) return party.lockedOn ? { kind: "open", label: text("people.parties.action.open"), primary: false } : null;
  if (party.step === "you_complete") return { kind: "complete", label: text("people.parties.action.complete"), primary: true };
  if (party.step === "you_lock") return { kind: "lock", label: text("people.parties.action.lock"), primary: true };
  // Herinneren for owner and planner, never for the project lead (3.139).
  if (party.step === "awaiting_signature" && viewer === "manager" && party.signatureRequestId)
    return { kind: "remind", label: text("people.waiting.signature.action"), primary: false };
  if (party.lockedOn) return { kind: "open", label: text("people.parties.action.open"), primary: false };
  return null;
}
