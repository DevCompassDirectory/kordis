// Terugblik (F1 10, P.16), after Met wie ik mijn paspoort deel: what clients said about his work once it is
// readable, newest first, each an item of an Accordion with the client, the project and the date. The switch Toon
// op mijn paspoort is for all together, never per terugblik, and says exactly who sees what. The choices are words:
// never a colour, a number or an average, and nothing of a dossier. Naar Terugblik in the foot, where he also
// finds what he gave himself.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { formatDay } from "~/core/i18n/format";
import "~/core/i18n/passport";
import "~/core/i18n/review";
import { useText } from "~/core/i18n/useText";
import { ReviewAnswers } from "~/core/patterns";
import { href } from "~/core/routing/paths";
import {
  Accordion,
  AccordionItem,
  Card,
  cx,
  focusRing,
  Switch,
  useToast,
} from "~/core/ui";
import {
  fetchReceivedReviews,
  fetchShowReviews,
  setShowReviews,
} from "~/modules/passport/lookback";

export interface LookbackBlockProps {
  profileId: string;
  orgId: string;
}

export function LookbackBlock({ profileId, orgId }: LookbackBlockProps) {
  const text = useText();
  const toast = useToast();
  const queries = useQueryClient();
  const received = useQuery({
    queryKey: ["receivedReviews", orgId],
    queryFn: () => fetchReceivedReviews(orgId),
  });
  const show = useQuery({
    queryKey: ["showReviews", profileId],
    queryFn: () => fetchShowReviews(profileId),
  });
  const [saving, setSaving] = useState(false);
  const on = show.data ?? false;

  async function toggle(next: boolean) {
    setSaving(true);
    try {
      await setShowReviews(profileId, next);
      queries.setQueryData(["showReviews", profileId], next);
      toast.confirm(
        text(
          next ? "passport.lookback.turnedOn" : "passport.lookback.turnedOff",
        ),
      );
    } catch {
      toast.problem(text("common.error.generic"));
    } finally {
      setSaving(false);
    }
  }

  const list = received.data ?? [];
  return (
    <Card
      title={text("passport.lookback.title")}
      as="h2"
      count={list.length > 0 ? list.length : undefined}
      flush
      footer={
        <Link
          to={href("reviews")}
          className={cx(
            "rounded-sm text-[13px] font-medium text-interactive no-underline hover:text-interactive-hover",
            focusRing,
          )}
        >
          {text("passport.lookback.link")}
        </Link>
      }
    >
      <div
        data-block="lookback"
        className="flex flex-col divide-y divide-border-subtle"
      >
        <p className="m-0 px-4 py-3 text-[14px] leading-[22px] text-text-secondary">
          {text("passport.lookback.lead")}
        </p>
        {show.isSuccess && (
          <div data-show-reviews={on} className="flex flex-col gap-2 px-4 py-3">
            <Switch
              name="show-reviews"
              checked={on}
              onChange={(next) => {
                if (!saving) void toggle(next);
              }}
              label={text("passport.lookback.show")}
            />
            <p className="m-0 text-[13px] leading-5 text-text-secondary">
              {text(
                on ? "passport.lookback.show.on" : "passport.lookback.show.off",
              )}
            </p>
            <p className="m-0 text-[12px] leading-[18px] text-text-muted">
              {text("passport.lookback.show.all")}{" "}
              {text("passport.lookback.show.during")}
            </p>
          </div>
        )}
        {received.isSuccess &&
          (list.length === 0 ? (
            <p className="m-0 px-4 py-3 text-[14px] leading-[22px] text-text-secondary">
              {text("passport.lookback.empty")}
            </p>
          ) : (
            <div className="[&>ul]:rounded-none [&>ul]:border-0">
              <Accordion>
                {list.map((r) => (
                  <AccordionItem
                    key={r.bookingId}
                    title={text("passport.lookback.row", {
                      orgName: r.orgName,
                      projectName: r.projectName,
                      date: formatDay(r.lastDay),
                    })}
                  >
                    <div data-review={r.bookingId}>
                      <ReviewAnswers
                        side="hiring_org"
                        parts={r.parts}
                        note={r.note}
                      />
                    </div>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ))}
        <p className="m-0 px-4 py-3 text-[12px] leading-[18px] text-text-muted">
          {text("passport.lookback.work")}
        </p>
      </div>
    </Card>
  );
}
