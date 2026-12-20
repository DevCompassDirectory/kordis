import { describe, expect, it } from "vitest";
import { href, isPrerendered, isPrerenderedPath, paths, type RouteKey, routePath } from "./paths";

const keys = Object.keys(paths) as RouteKey[];

describe("the register of routes", () => {
  it("has every path once", () => {
    const all = keys.map((key) => paths[key].path);
    expect(new Set(all).size).toBe(all.length);
  });

  // A link in a mail that was sent must keep working. Changing this list breaks old links:
  // it is never edited, only added to.
  it("never changes the paths of the link pages", () => {
    const linkPaths = Object.fromEntries(keys.filter((key) => paths[key].kind === "link").map((key) => [key, paths[key].path]));
    expect(linkPaths).toEqual({
      linkInvite: "/uitnodiging/:token",
      linkJob: "/klus/:token",
      linkSign: "/ondertekenen/:token",
      linkInquiry: "/uitvraag/:token",
      linkIntro: "/kennismaking/:token",
      linkNewsletterConfirm: "/nieuwsbrief/bevestigen/:token",
      linkNewsletterUnsubscribe: "/nieuwsbrief/afmelden/:token",
    });
  });

  it("prerenders only the pages of group A and B", () => {
    for (const key of keys) {
      const group = paths[key].page[0];
      expect(isPrerendered(key), key).toBe(group === "A" || group === "B");
    }
  });

  it("writes paths in lower case Dutch, without a trailing slash", () => {
    for (const key of keys) {
      const { path } = paths[key];
      expect(path, key).toMatch(/^\/([a-z0-9-]+|:[a-zA-Z]+)?(\/([a-z0-9-]+|:[a-zA-Z]+))*$/);
    }
  });

  it("fills in the parameters", () => {
    expect(href("home")).toBe("/");
    expect(href("projectRole", { id: "p1", roleId: "r 2" })).toBe("/projecten/p1/rollen/r%202");
    expect(href("linkJob", { token: "abc" })).toBe("/klus/abc");
  });

  it("refuses an empty parameter", () => {
    expect(() => href("project", { id: "" })).toThrow();
  });

  it("gives the framework a path without the leading slash", () => {
    expect(routePath("start")).toBe("start");
    expect(routePath("projectPeople")).toBe("projecten/:id/mensen");
  });

  it("keeps the static paths of prerendered pages", () => {
    expect(isPrerenderedPath("/")).toBe(true);
    expect(isPrerenderedPath("/prijzen")).toBe(true);
    expect(isPrerenderedPath("/start")).toBe(false);
    expect(isPrerenderedPath("/onbekend")).toBe(false);
  });
});

// Type checks, proven by tsc. Never called.
export function hrefTypesAreChecked() {
  // @ts-expect-error a page with a parameter needs it
  href("project");
  // @ts-expect-error a parameter that the path does not have
  href("project", { id: "1", other: "2" });
  // @ts-expect-error a page without parameters takes none
  href("start", { id: "1" });
  // @ts-expect-error a key that is not in the register
  href("nowhere");
}
