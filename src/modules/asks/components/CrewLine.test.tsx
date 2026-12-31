// Met crew in een keer invullen (J16 4.2): for all places, for one shift, or where the zzp'er himself is not asked.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { crewKey, type Place, type SupplierChoice } from "~/modules/asks/asks";
import { CrewLine } from "~/modules/asks/components/CrewLine";
import { optionLabels, pickOption } from "~/test/pickOption";

const place = (shiftId: string, day: string, shift: string, open: number): Place & { count: number } => ({
  key: `${shiftId}|r1`,
  shiftId,
  endsAt: "2099-06-11T16:00:00Z",
  shiftName: null,
  roleId: "r1",
  day,
  startsAt: `${day}T08:00:00Z`,
  roleName: "Podiumbouwer",
  shiftLabel: shift,
  whenLabel: `${day} · ${shift}`,
  open,
  count: open,
});

const places = [
  place("s1", "2099-01-17", "Opbouw, 08:00 tot 17:00", 4),
  place("s2", "2099-01-18", "Opbouw, 08:00 tot 17:00", 1),
  place("s3", "2099-01-27", "Afbouw, 08:00 tot 17:00", 4),
];

function Harness({ selfOff }: { selfOff?: { name: string; shiftIds: string[] } }) {
  const [choice, setChoice] = useState<SupplierChoice>({ lines: {} });
  return (
    <>
      <CrewLine
        supplier={{ supplierConnectionId: "x", orgId: "org-x", name: "Vlad", visible: false, roleIds: ["r1"] }}
        projectId="p1"
        places={places}
        selfOff={selfOff}
        choice={choice}
        onChange={setChoice}
      />
      <output data-testid="counts">{places.map((p) => choice.lines[p.key]?.count ?? 0).join(",")}</output>
    </>
  );
}

function open(selfOff?: { name: string; shiftIds: string[] }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  client.setQueryData(crewKey("x", "p1"), { visible: false, lines: [], people: [] });
  render(
    <QueryClientProvider client={client}>
      <Harness selfOff={selfOff} />
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

async function fill(user: ReturnType<typeof userEvent.setup>, which: string, many: string) {
  await pickOption(user, screen.getByRole("combobox"), which);
  const count = screen.getByLabelText("Hoeveel per plek");
  await user.clear(count);
  await user.type(count, many);
  await user.click(screen.getByRole("button", { name: "Invullen" }));
}

describe("Met crew in een keer invullen", () => {
  it("fills the places where the zzp'er himself is not asked, at most what is open", async () => {
    const user = open({ name: "Alexandra Vlad", shiftIds: ["s2", "s3"] });
    expect(await optionLabels(user, screen.getByRole("combobox"))).toContain("Waar Alexandra Vlad zelf niet kan (2)");
    await fill(user, "Waar Alexandra Vlad zelf niet kan (2)", "2");
    expect(screen.getByTestId("counts").textContent).toBe("0,1,2");
  });

  it("fills one kind of shift, or all places", async () => {
    const user = open();
    expect((await optionLabels(user, screen.getByRole("combobox"))).some((l) => /zelf niet kan/.test(l))).toBe(false);
    await fill(user, "Podiumbouwer, Afbouw, 08:00 tot 17:00 (1)", "3");
    expect(screen.getByTestId("counts").textContent).toBe("0,0,3");
    await fill(user, "Alle plekken (3)", "1");
    expect(screen.getByTestId("counts").textContent).toBe("1,1,1");
  });

  it("shows no choice of places when he is asked for everything and there is one kind of shift", () => {
    const client = new QueryClient();
    client.setQueryData(crewKey("x", "p1"), { visible: false, lines: [], people: [] });
    render(
      <QueryClientProvider client={client}>
        <CrewLine
          supplier={{ supplierConnectionId: "x", orgId: "org-x", name: "Vlad", visible: false, roleIds: ["r1"] }}
          projectId="p1"
          places={places.slice(0, 2)}
          selfOff={{ name: "Alexandra Vlad", shiftIds: [] }}
          choice={{ lines: {} }}
          onChange={() => {}}
        />
      </QueryClientProvider>,
    );
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.getByRole("button", { name: "Invullen" })).toBeTruthy();
  });
});
