// @vitest-environment happy-dom
// The account (H1, step 0.8): nothing goes to Supabase without the right password (H1 Klaar wanneer).
import { afterEach, describe, expect, it } from "vitest";
import { type KordisClient, setSupabaseForTest } from "~/core/data/supabase";
import { cancelEmailChange, changePassword, phonePattern, requestEmailChange, saveProfileField, signOutFrom } from "./account";

function fake({ password = "het-goede-wachtwoord", updateError = null as null | { code?: string; status?: number } } = {}) {
  const calls: Array<[string, unknown]> = [];
  setSupabaseForTest({
    auth: {
      signInWithPassword: async (args: { email: string; password: string }) => {
        calls.push(["signIn", args.email]);
        return args.password === password
          ? { data: { user: { id: "u1" } }, error: null }
          : { data: { user: null }, error: { code: "invalid_credentials", status: 400 } };
      },
      updateUser: async (attrs: unknown, options?: unknown) => {
        calls.push(["updateUser", { attrs, options }]);
        return { data: {}, error: updateError };
      },
      signOut: async (args: unknown) => {
        calls.push(["signOut", args]);
        return { error: null };
      },
      refreshSession: async () => ({ data: {}, error: null }),
    },
    rpc: async (name: string) => {
      calls.push(["rpc", name]);
      return { data: true, error: null };
    },
    from: (table: string) => ({
      update: (values: unknown) => ({
        eq: async (column: string, id: string) => {
          calls.push(["update", { table, values, column, id }]);
          return { error: null };
        },
      }),
    }),
  } as unknown as KordisClient);
  return calls;
}

afterEach(() => setSupabaseForTest(undefined));

describe("account (H1)", () => {
  it("does not change the address without the right password, and nothing reaches Supabase", async () => {
    const calls = fake();
    expect(await requestEmailChange("mark@dewit.nl", "fout", "mark@nieuw.nl")).toBe("wrong");
    expect(await requestEmailChange("mark@dewit.nl", "", "mark@nieuw.nl")).toBe("wrong");
    expect(calls.some(([kind]) => kind === "updateUser")).toBe(false);
  });

  it("changes the address with the right password, with the link back to Instellingen", async () => {
    const calls = fake();
    expect(await requestEmailChange("mark@dewit.nl", "het-goede-wachtwoord", " Mark@Nieuw.nl ")).toBe("ok");
    const update = calls.find(([kind]) => kind === "updateUser")![1] as { attrs: { email: string }; options: { emailRedirectTo: string } };
    expect(update.attrs.email).toBe("mark@nieuw.nl");
    expect(update.options.emailRedirectTo).toMatch(/\/instellingen$/);
  });

  it("says when the new address belongs to another account", async () => {
    fake({ updateError: { code: "email_exists", status: 422 } });
    expect(await requestEmailChange("mark@dewit.nl", "het-goede-wachtwoord", "anna@a.nl")).toBe("taken");
  });

  it("does not change the password without the current one; with it, other sessions end", async () => {
    const calls = fake();
    expect(await changePassword("mark@dewit.nl", "fout", "een-nieuw-lang-wachtwoord")).toBe("wrong");
    expect(calls.some(([kind]) => kind === "updateUser")).toBe(false);
    expect(await changePassword("mark@dewit.nl", "het-goede-wachtwoord", "een-nieuw-lang-wachtwoord")).toBe("ok");
    expect(calls.at(-1)).toEqual(["signOut", { scope: "others" }]);
  });

  it("cancels through the database, and signs out here or everywhere", async () => {
    const calls = fake();
    expect(await cancelEmailChange()).toBe(true);
    expect(calls).toContainEqual(["rpc", "cancel_email_change"]);
    await signOutFrom("global");
    expect(calls.at(-1)).toEqual(["signOut", { scope: "global" }]);
  });

  it("saves one field of the own profile; an empty phone becomes nothing", async () => {
    const calls = fake();
    expect(await saveProfileField("u1", "phone", "  ")).toBe(true);
    expect(calls.at(-1)).toEqual(["update", { table: "profiles", values: { phone: null }, column: "id", id: "u1" }]);
    expect(phonePattern.test("+31 6 1234 5678")).toBe(true);
    expect(phonePattern.test("bel me")).toBe(false);
  });
});
