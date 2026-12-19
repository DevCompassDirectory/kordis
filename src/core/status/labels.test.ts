import { describe, expect, it } from "vitest";
import { i18next } from "~/core/i18n/i18n";
import { orgRoleLabelKey, personStepActionKey, statusLabelKey } from "./labels";

const t = (key: string) => i18next.t(key as never) as unknown as string;

const allKeys = [
  ...Object.values(statusLabelKey).flatMap((group) => Object.values(group)),
  ...Object.values(personStepActionKey),
  ...Object.values(orgRoleLabelKey),
].filter((key): key is NonNullable<typeof key> => key !== null);

describe("the register of status words", () => {
  it.each(allKeys)("%s gives a text, not the key", (key) => {
    const text = t(key);
    expect(text).not.toBe(key);
    expect(text.length).toBeGreaterThan(0);
  });

  it("uses a separate word for every state of one kind", () => {
    for (const [kind, group] of Object.entries(statusLabelKey)) {
      const keys = Object.values(group);
      expect(new Set(keys).size, kind).toBe(keys.length);
    }
  });

  it("gives no action where the documents have no button", () => {
    expect(personStepActionKey.waiting_planner).toBeNull();
    expect(personStepActionKey.declined).toBeNull();
    expect(personStepActionKey.cancelled).toBeNull();
  });
});
