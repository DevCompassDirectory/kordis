// The check of step 0.1 in the BOUWPLAN: Async without a skeleton does not compile. tsc runs over this
// file in npm run check; an @ts-expect-error that is not needed is itself an error. The examples are
// functions, so they are only checked and never run.
import type { UseQueryResult } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { Async } from "./Async";

type List = UseQueryResult<string[]>;

export function withoutSkeleton(list: List) {
  // @ts-expect-error skeleton is required
  return <Async query={list}>{(items) => items.length}</Async>;
}

export function listWithoutEmpty(list: List) {
  return (
    // @ts-expect-error a list that says when it is empty must say what then
    <Async query={list} skeleton={null} isEmpty={(items) => items.length === 0}>
      {(items) => items.length}
    </Async>
  );
}

export function fine(list: List) {
  return (
    <Async
      query={list}
      skeleton={null}
      isEmpty={(items) => items.length === 0}
      empty={null}
    >
      {(items) => items.length}
    </Async>
  );
}

describe("Async types", () => {
  it("is checked by tsc, not at run time", () => {
    expect(typeof fine).toBe("function");
  });
});
