// Before the admin: linking an app, or the code (ARCHITECTUUR 3.47). Only an admin of Kordis sees this.
import { useQuery } from "@tanstack/react-query";
import { startEnrollment, verifiedFactor } from "~/core/auth/admin";
import "~/core/i18n/admin";
import { useText } from "~/core/i18n/useText";
import { Card, ErrorState, Skeleton, Wordmark } from "~/core/ui";
import { CodeForm } from "./CodeForm";

function Frame({ title, body, children }: { title: string; body: string; children: React.ReactNode }) {
  return (
    <main data-frame="admin-mfa" className="flex min-h-dvh items-center justify-center bg-surface-sunken px-4 py-10">
      <div className="flex w-full max-w-[420px] flex-col gap-6">
        <Wordmark to="/" />
        <Card>
          <div className="flex flex-col gap-4">
            <h1 className="text-[20px] font-semibold text-text-primary">{title}</h1>
            <p className="text-[14px] text-text-secondary">{body}</p>
            {children}
          </div>
        </Card>
      </div>
    </main>
  );
}

export function MfaEnroll({ onDone }: { onDone: () => void }) {
  const text = useText();
  const enrollment = useQuery({ queryKey: ["mfaEnroll"], queryFn: startEnrollment, retry: false, staleTime: Infinity, gcTime: Infinity });
  return (
    <Frame title={text("admin.mfa.enroll.title")} body={text("admin.mfa.enroll.body")}>
      {enrollment.isError ? (
        <ErrorState title={text("common.state.failed.title")} body={text("common.state.failed.body")} onRetry={() => void enrollment.refetch()} />
      ) : !enrollment.data ? (
        <Skeleton shape="card" />
      ) : (
        <>
          <img src={enrollment.data.qrCode} alt={text("admin.mfa.enroll.qr")} className="mx-auto size-[180px] rounded-sm bg-white p-2" />
          <p className="text-[13px] break-all text-text-secondary">{text("admin.mfa.enroll.secret", { secret: enrollment.data.secret })}</p>
          <CodeForm factorId={enrollment.data.factorId} onDone={onDone} />
        </>
      )}
    </Frame>
  );
}

export function MfaVerify({ onDone }: { onDone: () => void }) {
  const text = useText();
  const factor = useQuery({ queryKey: ["mfaFactor"], queryFn: verifiedFactor, retry: false });
  return (
    <Frame title={text("admin.mfa.verify.title")} body={text("admin.mfa.verify.body")}>
      <CodeForm factorId={factor.data ?? null} onDone={onDone} />
    </Frame>
  );
}
