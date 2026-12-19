import { useTranslation } from "react-i18next";
import type { TextKey, TextValues } from "./resources";

export type TextFunction = (key: TextKey, values?: TextValues) => string;

/** The only way a component gets a visible text. An unknown key is a type error. */
export function useText(): TextFunction {
  const { t } = useTranslation();
  return (key, values) => t(key as never, values as never) as unknown as string;
}
