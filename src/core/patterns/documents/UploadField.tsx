import { useId, useState } from "react";
import "~/core/i18n/upload";
import { useText } from "~/core/i18n/useText";
import { FileDropzone } from "~/core/ui";

/** Why a file is asked for. There is no upload without a reason: the prop is required (COMPONENTS 4.9). */
export type UploadReason =
  | { kind: "role"; orgName: string; roleNames: string[] }
  | { kind: "country"; countryName: string; daysBefore?: number }
  | { kind: "passport" };

export interface UploadFieldProps {
  label: string;
  reason: UploadReason;
  uploading?: boolean;
  /** An error from uploading, such as upload.failed.connection, already in words. */
  error?: string;
  onSelect: (file: File) => void;
}

/** The types and the size the buckets allow (0006_storage_buckets.sql). */
export const uploadTypes = ["application/pdf", "image/jpeg", "image/png"];
export const uploadMaxBytes = 10 * 1024 * 1024;

/**
 * Asking for a file, always with its reason (COMPONENTS 4.9, ARCHITECTUUR 3.56). The name of the file of
 * the user is shown nowhere. Uploading itself is up to the page.
 */
export function UploadField({
  label,
  reason,
  uploading = false,
  error,
  onSelect,
}: UploadFieldProps) {
  const text = useText();
  const ids = { reason: useId(), error: useId() };
  const [rejected, setRejected] = useState<"type" | "size" | null>(null);
  const problem = rejected ? text(`upload.failed.${rejected}`) : error;
  const why =
    reason.kind === "passport"
      ? text("upload.reason.passport")
      : reason.kind === "role"
        ? text("upload.reason.role", {
            orgName: reason.orgName,
            roles: reason.roleNames.join(", "),
          })
        : reason.daysBefore
          ? text("upload.reason.countryBefore", {
              country: reason.countryName,
              days: reason.daysBefore,
            })
          : text("upload.reason.country", { country: reason.countryName });
  return (
    <div className="flex flex-col gap-2" data-upload={reason.kind}>
      <p className="m-0 text-[14px] font-medium text-text-primary">{label}</p>
      <p id={ids.reason} className="m-0 text-[13px] text-text-secondary">
        {why}
      </p>
      <FileDropzone
        chooseLabel={uploading ? text("upload.busy") : text("upload.choose")}
        dropLabel={text("upload.drop")}
        formatsLabel={text("upload.formats")}
        accept={uploadTypes}
        maxBytes={uploadMaxBytes}
        disabled={uploading}
        invalid={Boolean(problem)}
        describedBy={problem ? `${ids.reason} ${ids.error}` : ids.reason}
        onReject={setRejected}
        onSelect={(file) => {
          setRejected(null);
          onSelect(file);
        }}
      />
      {problem && (
        <p
          id={ids.error}
          role="alert"
          className="m-0 text-[12px] leading-4 text-alert-fg"
        >
          {problem}
        </p>
      )}
    </div>
  );
}
