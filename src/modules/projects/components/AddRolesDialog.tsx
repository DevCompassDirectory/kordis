// Rol toevoegen (E4.6 4, O.47c): one or more roles used before, with what comes along, and the examples of Kordis. The
// examples fold away once there are roles of its own. A new role has its own page.
import { Plus } from "lucide-react";
import { useState } from "react";
import "~/core/i18n/roles";
import { useText } from "~/core/i18n/useText";
import { href } from "~/core/routing/paths";
import type { RoleCertificate } from "~/core/roles/workRoles";
import { Button, Checkbox, Disclosure, ErrorState, Field, InlineNotice, Modal, Skeleton, TextInput } from "~/core/ui";
import { addRoles } from "~/modules/projects/roles";
import { useRoleChoices } from "~/modules/projects/useRoles";

interface Props {
  projectId: string;
  orgId: string;
  /** The names of the roles on the project. */
  taken: string[];
  /** The names of the kinds of certificates. */
  names: Map<string, string>;
  onClose: () => void;
  onAdded: (roles: string[]) => Promise<void>;
}

interface Row {
  key: string;
  name: string;
  line: string;
}

export function AddRolesDialog({ projectId, orgId, taken, names, onClose, onAdded }: Props) {
  const text = useText();
  const { own, examples } = useRoleChoices(projectId, orgId);
  const [search, setSearch] = useState("");
  const [chosen, setChosen] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const certificates = (list: RoleCertificate[]) =>
    list.length === 0
      ? text("roles.pick.noCertificates")
      : list.map((c) => (c.typeKey === "other" ? c.customName : (names.get(c.typeKey) ?? c.typeKey))).join(", ");
  const ownRows: Row[] = (own.data ?? []).map((r) => ({
    key: `own:${r.id}`,
    name: r.name,
    line: [r.lastProject, certificates(r.certificates), r.answered > 0 ? text("roles.pick.answered", { count: r.answered }) : null].filter(Boolean).join(" · "),
  }));
  const known = new Set([...taken, ...ownRows.map((r) => r.name)].map((n) => n.toLowerCase()));
  const exampleRows: Row[] = (examples.data ?? [])
    .filter((r) => !known.has(r.name.toLowerCase()))
    .map((r) => ({ key: `example:${r.key}`, name: r.name, line: certificates(r.certificates.map((typeKey) => ({ typeKey, customName: null }))) }));
  const wanted = search.trim().toLowerCase();
  const found = (rows: Row[]) => rows.filter((r) => r.name.toLowerCase().includes(wanted));
  const refs = (source: string) => chosen.filter((k) => k.startsWith(source)).map((k) => k.slice(source.length));

  async function submit() {
    setBusy(true);
    setFailed(false);
    try {
      await addRoles(projectId, orgId, refs("own:"), refs("example:"));
      await onAdded([...ownRows, ...exampleRows].filter((r) => chosen.includes(r.key)).map((r) => r.name));
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  const list = (rows: Row[]) => (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {rows.map((row) => (
        <li
          key={row.key}
          data-role-choice={row.key}
          className="rounded-md border border-border-subtle [&>label]:px-3 [&>label]:py-2.5 has-checked:border-interactive has-checked:bg-interactive-subtle"
        >
          <Checkbox
            name={row.key}
            checked={chosen.includes(row.key)}
            onChange={(on) => setChosen((now) => (on ? [...now, row.key] : now.filter((k) => k !== row.key)))}
          >
            <span className="block font-medium [overflow-wrap:anywhere]">{row.name}</span>
            <span className="block text-[12.5px] leading-[18px] text-text-secondary [overflow-wrap:anywhere]">{row.line}</span>
          </Checkbox>
        </li>
      ))}
    </ul>
  );

  const ready = own.data && examples.data;
  const shownOwn = found(ownRows);
  const shownExamples = found(exampleRows);
  return (
    <Modal
      open
      onClose={onClose}
      size="list"
      title={text("roles.add")}
      footer={
        <>
          <Button onClick={onClose}>{text("common.cancel")}</Button>
          <Button variant="primary" loading={busy} disabled={chosen.length === 0} onClick={() => void submit()}>
            {chosen.length === 0 ? text("roles.pick.submit") : text("roles.pick.submit.count", { count: chosen.length })}
          </Button>
        </>
      }
    >
      {own.isError || examples.isError ? (
        <ErrorState
          title={text("common.state.failed.title")}
          body={text("common.state.failed.body")}
          onRetry={() => void Promise.all([own.refetch(), examples.refetch()])}
        />
      ) : !ready ? (
        <div aria-hidden="true" className="flex flex-col gap-3 pb-4">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      ) : (
        <div data-add-roles="" className="flex flex-col gap-4 pb-4">
          <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text(ownRows.length > 0 ? "roles.pick.lead" : "roles.pick.lead.first")}</p>
          <Field label={text("roles.pick.search")}>
            <TextInput name="role-search" value={search} onChange={setSearch} />
          </Field>
          {shownOwn.length > 0 && list(shownOwn)}
          {shownExamples.length > 0 && (
            // Another key when searching: a hit among the examples is never folded away.
            <Disclosure key={wanted ? "found" : "all"} summary={text("roles.pick.examples")} defaultOpen={ownRows.length === 0 || wanted !== ""} flush>
              {list(shownExamples)}
            </Disclosure>
          )}
          {shownOwn.length + shownExamples.length === 0 && (
            <p role="status" className="m-0 text-[13px] leading-5 text-text-secondary">
              {text("roles.pick.none")}
            </p>
          )}
          <div>
            <Button variant="link" icon={<Plus aria-hidden="true" className="size-3.5" />} href={href("projectRoleNew", { id: projectId })}>
              {text("roles.pick.new")}
            </Button>
          </div>
          {failed && (
            <div role="alert">
              <InlineNotice variant="alert" title={text("common.error.generic")} />
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
