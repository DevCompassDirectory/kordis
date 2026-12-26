// UploadField, DocumentRow and AutosaveStatus (step 1.1, COMPONENTS 4.9 and 4.10).
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderUi } from "~/test/render";
import { AutosaveStatus } from "~/core/patterns/commit/AutosaveStatus";
import { DocumentRow, megabytes } from "./DocumentRow";
import { UploadField } from "./UploadField";

// The check in COMPONENTS 9: an upload without a reason does not compile. tsc runs over this function.
export function withoutReason() {
  // @ts-expect-error reason is required
  return <UploadField label="VCA" onSelect={() => undefined} />;
}

const at = "2027-03-02T14:20:00+01:00";

describe("UploadField", () => {
  it("always says why, per reason", () => {
    renderUi(
      <>
        <UploadField
          label="A"
          reason={{ kind: "passport" }}
          onSelect={() => undefined}
        />
        <UploadField
          label="B"
          reason={{
            kind: "role",
            orgName: "Lichtwerk",
            roleNames: ["Rigger", "Stagehand"],
          }}
          onSelect={() => undefined}
        />
        <UploadField
          label="C"
          reason={{ kind: "country", countryName: "Duitsland", daysBefore: 14 }}
          onSelect={() => undefined}
        />
      </>,
    );
    expect(
      screen.getByText("Voor je paspoort. Je bepaalt zelf wie het ziet."),
    ).toBeTruthy();
    expect(
      screen.getByText("Lichtwerk vraagt dit voor de rol Rigger, Stagehand."),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Nodig voor werk in Duitsland, uiterlijk 14 dagen voor de klus begint.",
      ),
    ).toBeTruthy();
  });

  it("refuses a wrong type or size in words, and never shows the name of the file", () => {
    const chosen: File[] = [];
    renderUi(
      <UploadField
        label="VCA"
        reason={{ kind: "passport" }}
        onSelect={(f) => chosen.push(f)}
      />,
    );
    const input = screen.getByLabelText("Kies een bestand of maak een foto");
    fireEvent.change(input, {
      target: {
        files: [new File(["x"], "mijn-diploma.gif", { type: "image/gif" })],
      },
    });
    expect(screen.getByRole("alert").textContent).toBe(
      "Kies een pdf, jpg of png.",
    );
    fireEvent.change(input, {
      target: {
        files: [
          new File(["x"], "mijn-diploma.pdf", { type: "application/pdf" }),
        ],
      },
    });
    expect(screen.queryByRole("alert")).toBeNull();
    expect(chosen).toHaveLength(1);
    expect(document.body.textContent).not.toContain("mijn-diploma");
  });

  it("shows that it is busy", () => {
    renderUi(
      <UploadField
        label="VCA"
        reason={{ kind: "passport" }}
        uploading
        onSelect={() => undefined}
      />,
    );
    expect(screen.getByText("Bezig met uploaden")).toBeTruthy();
  });
});

describe("DocumentRow", () => {
  it("has its kind, one status, the size and who signed or is awaited", () => {
    renderUi(
      <DocumentRow
        title="Opdrachtbevestiging"
        kind="agreement"
        status={{ kind: "agreement", state: "awaiting_signature" }}
        signers={[
          { party: { name: "Sanne Jacobs" }, signedAt: at },
          { party: { name: "Mark de Vries" }, signedAt: null },
        ]}
        addedAt={at}
        sizeBytes={214_000}
        timeZone="Europe/Amsterdam"
      />,
    );
    const row = document.querySelector("[data-document=agreement]")!;
    expect(row.textContent).toContain(
      "Opdrachtbevestiging · Toegevoegd op 02-03-2027 · 0,2 MB",
    );
    expect(row.textContent).toContain(
      "Getekend door Sanne Jacobs op 02-03-2027 om 14:20",
    );
    expect(row.textContent).toContain("Wacht op Mark de Vries");
    expect(row.textContent).toContain("Wacht op handtekening");
  });

  it("rounds megabytes to one decimal, at least 0,1", () => {
    expect(megabytes(10)).toBe("0,1");
    expect(megabytes(1_800_000)).toBe("1,7");
  });
});

describe("AutosaveStatus", () => {
  it("is quiet, and only a failure gets emphasis and a retry", async () => {
    let retried = 0;
    const { rerender, user } = renderUi(<AutosaveStatus state="idle" />);
    expect(screen.getByRole("status").textContent).toBe("");
    rerender(<AutosaveStatus state="saved" />);
    expect(screen.getByRole("status").textContent).toBe("Opgeslagen");
    rerender(<AutosaveStatus state="failed" onRetry={() => retried++} />);
    expect(screen.getByRole("alert").textContent).toContain(
      "Opslaan is niet gelukt.",
    );
    await user.click(
      screen.getByRole("button", { name: "Probeer het opnieuw" }),
    );
    expect(retried).toBe(1);
  });
});
