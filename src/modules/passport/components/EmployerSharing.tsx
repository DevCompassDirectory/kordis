// Delen met je bedrijf (F1 3, ARCHITECTUUR 3.99): for a medewerker or crew member, a switch per company he works
// for. On, the owner and the planners there see his certificates in Eigen personeel and Inhuur. He alone turns it
// on or off, through set_employer_passport_sharing; it turns off by itself when he leaves (0075_own_staff.sql).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { getSupabase } from "~/core/data/supabase";
import "~/core/i18n/passport";
import { useText } from "~/core/i18n/useText";
import { Card, InlineNotice, Switch } from "~/core/ui";

export interface Employer {
  orgId: string;
  orgName: string;
  shares: boolean;
}

function client() {
  const c = getSupabase();
  if (!c) throw new Error("Supabase is not configured");
  return c;
}

export async function fetchEmployers(): Promise<Employer[]> {
  const { data, error } = await client().rpc("my_employers");
  if (error) throw error;
  return (
    Array.isArray(data) ? (data as Array<Record<string, unknown>>) : []
  ).map((e) => ({
    orgId: String(e.orgId),
    orgName: String(e.orgName ?? ""),
    shares: e.shares === true,
  }));
}

export async function setEmployerSharing(
  orgId: string,
  share: boolean,
): Promise<boolean> {
  const { data, error } = await client().rpc("set_employer_passport_sharing", {
    p_org: orgId,
    p_share: share,
  });
  return !error && data === "ok";
}

export function EmployerSharing() {
  const text = useText();
  const queryClient = useQueryClient();
  const employers = useQuery({
    queryKey: ["myEmployers"],
    queryFn: fetchEmployers,
  });
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const list = employers.data ?? [];
  if (list.length === 0) return null;

  async function toggle(e: Employer, share: boolean) {
    setBusy(e.orgId);
    setFailed(false);
    const ok = await setEmployerSharing(e.orgId, share);
    if (!ok) setFailed(true);
    await queryClient.invalidateQueries({ queryKey: ["myEmployers"] });
    setBusy(null);
  }

  return (
    <Card title={text("passport.employer.title")} as="h2">
      <div data-block="employer-sharing" className="flex flex-col">
        {list.map((e) => (
          <div
            key={e.orgId}
            data-employer={e.orgId}
            className="flex flex-col gap-2 border-b border-border-subtle py-4 first:pt-0 last:border-b-0 last:pb-0"
          >
            <p className="m-0 text-[14px] leading-5 text-text-secondary">
              {text("passport.employer.lead", { orgName: e.orgName })}
            </p>
            <Switch
              name={`employer-${e.orgId}`}
              checked={e.shares}
              onChange={(share) => (busy ? undefined : void toggle(e, share))}
              label={text("passport.employer.switch", { orgName: e.orgName })}
            />
            <p
              className="m-0 text-[13px] leading-5 text-text-secondary"
              aria-live="polite"
            >
              {text(
                e.shares ? "passport.employer.on" : "passport.employer.off",
                { orgName: e.orgName },
              )}
            </p>
          </div>
        ))}
        {failed && (
          <div className="pt-4">
            <InlineNotice
              variant="alert"
              title={text("common.error.generic")}
            />
          </div>
        )}
      </div>
    </Card>
  );
}
