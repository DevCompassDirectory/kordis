// H8 Instellingen, Onze rollen (ARCHITECTUUR 3.63): the roles the company uses again and again, the examples
// Kordis offers, and the kinds of certificates as reference. An example is no prescription; a role has no
// price. Owner and planner change the list; anyone else reads it.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useActiveParty } from "~/core/auth/activeParty";
import { certificateGroups, fetchCertificateTypes } from "~/core/data/certificateTypes";
import "~/core/i18n/passport";
import "~/core/i18n/roles";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import { adoptExampleRole, archiveWorkRole, fetchExampleRoles, fetchWorkRoles, type WorkRole } from "~/core/roles/workRoles";
import { Button, ConfirmDialog, Dropdown, EmptyState, ErrorState, InlineNotice, List, ListRow, Skeleton, useToast } from "~/core/ui";
import { CertificateLabels } from "~/modules/settings/components/roles/CertificateLabels";
import { WorkRoleDialog } from "~/modules/settings/components/roles/WorkRoleDialog";
import { SettingsSection, SettingsShell } from "~/modules/settings/components/SettingsShell";

export default function RolesPage() {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const party = useActiveParty();
  const ready = party.status === "ready" ? party.party : null;
  const orgId = ready?.orgId ?? null;
  const canEdit = ready?.role === "owner" || ready?.role === "planner";
  const roles = useQuery({ queryKey: ["workRoles", orgId], queryFn: () => fetchWorkRoles(orgId!), enabled: orgId !== null });
  const examples = useQuery({ queryKey: ["exampleRoles"], queryFn: fetchExampleRoles });
  const types = useQuery({ queryKey: ["certificateTypes"], queryFn: fetchCertificateTypes, staleTime: 60 * 60 * 1000 });
  const names = useMemo(() => new Map((types.data ?? []).map((t) => [t.key, t.name])), [types.data]);
  const [editing, setEditing] = useState<WorkRole | "new" | null>(null);
  const [archiving, setArchiving] = useState<WorkRole | null>(null);
  const [adopting, setAdopting] = useState<string | null>(null);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["workRoles", orgId] });

  async function adopt(key: string, name: string) {
    if (!orgId) return;
    setAdopting(key);
    try {
      const outcome = await adoptExampleRole(orgId, key);
      if (outcome === "name_taken") toast.problem(text("role.nameTaken"));
      else {
        toast.confirm(text("ownRoles.examples.adopted", { name }));
        await refresh();
      }
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setAdopting(null);
    }
  }

  const loading = !ready || roles.isPending || examples.isPending || types.isPending;
  const failed = roles.isError || examples.isError || types.isError;

  return (
    <div data-page="settings-roles">
      <SettingsShell title={text("ownRoles.title")}>
        {failed ? (
          <ErrorState
            title={text("common.state.failed.title")}
            body={text("common.state.failed.body")}
            onRetry={() => {
              void roles.refetch();
              void examples.refetch();
              void types.refetch();
            }}
          />
        ) : loading ? (
          <div aria-hidden="true" className="flex flex-col gap-4">
            <Skeleton shape="card" />
            <Skeleton shape="card" />
          </div>
        ) : (
          <>
            <SettingsSection>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="m-0 max-w-[560px] text-[15px] leading-6 text-text-secondary">{text("ownRoles.lead")}</p>
                {canEdit && (
                  <Button variant="primary" onClick={() => setEditing("new")}>
                    {text("ownRoles.add")}
                  </Button>
                )}
              </div>
              {!canEdit && <InlineNotice variant="neutral" title={text("ownRoles.readonly")} />}
              {roles.data!.length === 0 ? (
                <EmptyState title={text("ownRoles.empty")} />
              ) : (
                <List columns={canEdit ? ["minmax(0,1fr)", "auto", "auto", "auto"] : ["minmax(0,1fr)", "auto", "auto"]}>
                  {roles.data!.map((role) => (
                    <ListRow
                      key={role.id}
                      stackOnPhone
                      primary={
                        <span data-work-role={role.id} className="flex flex-col gap-1.5">
                          {role.name}
                          <CertificateLabels certificates={role.certificates} names={names} />
                        </span>
                      }
                      secondary={[
                        text("ownRoles.row.used", { count: role.usedOn }),
                        text(role.hasAnswers ? "ownRoles.row.answers" : "ownRoles.row.answers.none"),
                      ]}
                      trailing={
                        canEdit ? (
                          <Dropdown
                            align="end"
                            trigger={text("common.more")}
                            items={[
                              { label: text("common.edit"), onSelect: () => setEditing(role) },
                              { label: text("ownRoles.archive"), danger: true, onSelect: () => setArchiving(role) },
                            ]}
                          />
                        ) : undefined
                      }
                    />
                  ))}
                </List>
              )}
            </SettingsSection>

            <SettingsSection title={text("ownRoles.examples.title")} headingId="examples">
              <p className="m-0 text-[14px] leading-[22px] text-text-secondary">{text("ownRoles.examples.lead")}</p>
              <List columns={canEdit ? ["minmax(0,1fr)", "auto"] : ["minmax(0,1fr)"]}>
                {examples.data!.map((example) => (
                  <ListRow
                    key={example.key}
                    stackOnPhone
                    primary={
                      <span data-example={example.key} className="flex flex-col gap-1.5">
                        {example.name}
                        <CertificateLabels certificates={example.certificates.map((typeKey) => ({ typeKey, customName: null }))} names={names} />
                      </span>
                    }
                    trailing={
                      canEdit ? (
                        <Button onClick={() => void adopt(example.key, example.name)} loading={adopting === example.key}>
                          {text("ownRoles.examples.adopt")}
                        </Button>
                      ) : undefined
                    }
                  />
                ))}
              </List>
            </SettingsSection>

            <SettingsSection title={text("ownRoles.types.title")} headingId="types">
              <div className="grid gap-5 sm:grid-cols-2">
                {certificateGroups.map((group) => {
                  const inGroup = types.data!.filter((t) => t.group === group && t.key !== "other");
                  if (inGroup.length === 0) return null;
                  return (
                    <div key={group} className="flex flex-col gap-1.5">
                      <h3 className="m-0 text-[13px] leading-5 font-medium text-text-secondary">{text(`passport.group.${group}`)}</h3>
                      <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[14px] leading-[22px]">
                        {inGroup.map((type) => (
                          <li key={type.key}>
                            {type.name}
                            {type.legalNote && (
                              <span className="block text-[12px] leading-[18px] text-text-muted">
                                {text("role.certificates.legal")}: {type.legalNote}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
              <p className="m-0 text-[13px] leading-5 text-text-secondary">{text("ownRoles.types.missing")}</p>
            </SettingsSection>
          </>
        )}
      </SettingsShell>
      {editing && orgId && (
        <WorkRoleDialog
          orgId={orgId}
          role={editing === "new" ? null : editing}
          types={types.data ?? []}
          onClose={() => setEditing(null)}
          onSaved={refresh}
        />
      )}
      {archiving && (
        <ConfirmDialog
          open
          onClose={() => setArchiving(null)}
          title={text("ownRoles.archive")}
          body={<p className="m-0">{text("ownRoles.archive.body")}</p>}
          confirmVerb={text("ownRoles.archive")}
          onConfirm={async () => {
            const outcome = await archiveWorkRole(archiving.id);
            if (outcome !== "ok") throw new Error(outcome);
            toast.confirm(text("ownRoles.archived"));
            await refresh();
          }}
        />
      )}
    </div>
  );
}
