import type { Locale } from "../config";
import { en } from "./en";
import { sq, type Dictionary } from "./sq";

export type { Dictionary };

const DICTIONARIES: Record<Locale, Dictionary> = { sq, en };

/** Synchronous lookup — dictionaries are small and shared by server and client. */
export function dictionaryFor(lang: Locale): Dictionary {
  return DICTIONARIES[lang];
}
