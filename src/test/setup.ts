// The setup for component tests: the matchers of jest-dom, the texts, and a clean page after each test.
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import "~/core/i18n/i18n";

afterEach(() => cleanup());
