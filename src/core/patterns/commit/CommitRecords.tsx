import "~/core/i18n/signing";
import { useText } from "~/core/i18n/useText";
import {
  type CommitAction,
  commitActions,
  type CommitRecord,
} from "./commitActions";

export interface CommitRecordsProps {
  action: CommitAction;
  /** The values already known, shown beside the label: the name, the address. Left out, only the label. */
  values?: Partial<Record<CommitRecord, string>>;
}

const label = {
  name: "sign.record.name",
  email: "sign.record.email",
  timestamp: "sign.record.timestamp",
  ip: "sign.record.ip",
  hash: "sign.record.hash",
  signature: "sign.record.signature",
} as const;

/** What is recorded, said before it happens (KORDIS-COMPONENTS 4.10). Straight from the register. */
export function CommitRecords({ action, values = {} }: CommitRecordsProps) {
  const text = useText();
  const records = commitActions[action].records;
  if (records.length === 0) return null;
  return (
    <div data-commit-records={action} className="flex flex-col gap-2">
      <p className="m-0 text-[13px] leading-5 font-semibold text-text-primary">
        {text("sign.record.title")}
      </p>
      <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[14px] leading-[22px] text-text-secondary">
        {records.map((record) => (
          <li key={record} data-record={record}>
            {text(label[record])}
            {values[record] && (
              <span className="text-text-primary">: {values[record]}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
