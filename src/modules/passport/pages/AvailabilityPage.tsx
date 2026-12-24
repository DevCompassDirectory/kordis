// F5 Beschikbaarheid on /beschikbaarheid (step 3.1, ARCHITECTUUR 3.82). For a sole trader: the route sits
// behind SoleTraderLayout. He shows when he cannot, as lightly as possible: his jobs in Kordis are in it
// on their own, the rest he adds as a block or a fixed rule. A company in his network sees per day only
// whether he is available, never why (F5 7).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useSession } from "~/core/auth/session";
import "~/core/i18n/availability";
import { today as todayOf } from "~/core/i18n/format";
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";
import { ErrorState, InlineNotice, Skeleton, useToast } from "~/core/ui";
import {
  addBlock,
  addRule,
  type Block,
  fetchBlocks,
  fetchDays,
  fetchRules,
  fetchSettings,
  type NewBlock,
  removeBlock,
  removeRule,
  type Rule,
  saveSetting,
} from "~/modules/passport/availability";
import { addMonths, monthOf, monthRange, type Selection } from "~/modules/passport/calendar";
import { AvailabilitySettings } from "~/modules/passport/components/AvailabilitySettings";
import { BlockPanel } from "~/modules/passport/components/BlockPanel";
import { BlocksList } from "~/modules/passport/components/BlocksList";
import { MonthCalendar } from "~/modules/passport/components/MonthCalendar";
import { RulesBlock } from "~/modules/passport/components/RulesBlock";

export default function AvailabilityPage() {
  const text = useText();
  const toast = useToast();
  const queryClient = useQueryClient();
  const session = useSession();
  const userId = session.status === "signed_in" ? session.userId : null;
  const today = todayOf();
  const [month, setMonth] = useState(monthOf(today));
  const [selection, setSelection] = useState<Selection | null>(null);
  const [saving, setSaving] = useState<"block" | "rule" | null>(null);
  const [failed, setFailed] = useState<"block" | "rule" | null>(null);

  const range = monthRange(month);
  const days = useQuery({ queryKey: ["availability", "days", range.from], queryFn: () => fetchDays(range.from, range.to), enabled: userId !== null });
  const blocks = useQuery({ queryKey: ["availability", "blocks", today], queryFn: () => fetchBlocks(today), enabled: userId !== null });
  const rules = useQuery({ queryKey: ["availability", "rules", today], queryFn: () => fetchRules(today), enabled: userId !== null });
  const settings = useQuery({ queryKey: ["availability", "settings", userId], queryFn: () => fetchSettings(userId!), enabled: userId !== null });
  const queries = [days, blocks, rules, settings];
  const refresh = () => void queryClient.invalidateQueries({ queryKey: ["availability"] });

  async function block(newBlock: NewBlock, from: "block" | "rule"): Promise<boolean> {
    if (!userId) return false;
    setSaving(from);
    setFailed(null);
    try {
      await addBlock(userId, newBlock);
      setSelection(null);
      refresh();
      return true;
    } catch {
      setFailed(from);
      return false;
    } finally {
      setSaving(null);
    }
  }

  async function rule(weekdays: number[], until: string | null): Promise<boolean> {
    if (!userId) return false;
    setSaving("rule");
    setFailed(null);
    try {
      await addRule(userId, weekdays, today, until);
      refresh();
      return true;
    } catch {
      setFailed("rule");
      return false;
    } finally {
      setSaving(null);
    }
  }

  // Removing works at once, without a question: it is quickly put back (F5 4).
  async function remove(target: { block: Block } | { rule: Rule }) {
    try {
      if ("block" in target) await removeBlock(target.block.id);
      else await removeRule(target.rule.ids);
      refresh();
    } catch {
      toast.problem(text("common.error.generic"));
    }
  }

  const loaded = queries.every((q) => q.data !== undefined);
  const nothingAdded = blocks.data?.length === 0 && rules.data?.length === 0;

  return (
    <div data-page="availability">
      <PageShell title={text("availability.title")} subtitle={text("availability.lead")} primaryAction={null} width="content">
        {queries.some((q) => q.isError) ? (
          <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => queries.forEach((q) => void q.refetch())} />
        ) : !loaded ? (
          <Skeleton shape="card" count={3} />
        ) : (
          <div className="flex flex-col gap-4">
            {nothingAdded && <InlineNotice title={text("availability.empty")} />}
            <MonthCalendar
              month={month}
              days={days.data!}
              today={today}
              selection={selection}
              onSelect={(next) => {
                setFailed(null);
                setSelection(next);
              }}
              onMonth={(step) => setMonth((m) => addMonths(m, step))}
              canGoBack={month > monthOf(today)}
            />
            {selection && (
              <BlockPanel
                key={`${selection.from}`}
                selection={selection}
                days={days.data!}
                saving={saving === "block"}
                failed={failed === "block"}
                onBlock={(newBlock) => void block(newBlock, "block")}
                onCancel={() => setSelection(null)}
              />
            )}
            <BlocksList blocks={blocks.data!} onRemove={(b) => void remove({ block: b })} />
            <RulesBlock
              rules={rules.data!}
              today={today}
              saving={saving === "rule"}
              failed={failed === "rule"}
              onAddRule={rule}
              onAddPeriod={(newBlock) => block(newBlock, "rule")}
              onRemove={(r) => void remove({ rule: r })}
            />
            <AvailabilitySettings
              settings={settings.data!}
              onSave={async (field, value) => {
                await saveSetting(userId!, field, value);
                void queryClient.invalidateQueries({ queryKey: ["availability", "days"] });
              }}
            />
          </div>
        )}
      </PageShell>
    </div>
  );
}
