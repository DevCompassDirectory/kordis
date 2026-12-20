// E1 Startpunt. Its content comes in step 2.17; until then the empty page in the shell of the app,
// so that logging in lands somewhere (ARCHITECTUUR 3.40).
import { useText } from "~/core/i18n/useText";
import { PageShell } from "~/core/layout";

export default function StartPage() {
  const text = useText();
  return (
    <div data-page="start">
      <PageShell title={text("app.nav.start")} primaryAction={null}>
        {null}
      </PageShell>
    </div>
  );
}
