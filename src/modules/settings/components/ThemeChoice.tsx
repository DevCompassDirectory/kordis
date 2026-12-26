// Weergave (H1 3): licht, donker, of zoals het apparaat. Kept in this browser (core/ui/theme). Three short
// options, so a row of buttons side by side (KORDIS-DESIGN 11.7).
import { useState } from "react";
import "~/core/i18n/settings";
import { useText } from "~/core/i18n/useText";
import {
  ChoiceGroup,
  readTheme,
  setTheme,
  type ThemeChoice as Choice,
} from "~/core/ui";

/**
 * Named by the Field around it, or by a heading (labelledBy), so the word Weergave does not stand twice.
 */
export function ThemeChoice({ labelledBy }: { labelledBy?: string }) {
  const text = useText();
  const [value, setValue] = useState<Choice>(() => readTheme());
  return (
    <ChoiceGroup<Choice>
      name="theme"
      layout="row"
      labelledBy={labelledBy}
      value={value}
      onChange={(next) => {
        setTheme(next);
        setValue(next);
      }}
      options={[
        { value: "light", label: text("settings.account.theme.light") },
        { value: "dark", label: text("settings.account.theme.dark") },
        { value: "system", label: text("settings.account.theme.system") },
      ]}
    />
  );
}
