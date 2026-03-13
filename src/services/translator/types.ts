import type { GraphPayloadDraft } from "../../domain/desmos/draft.js";

export interface NlToDesmosTranslatorProvider {
  readonly name: string;
  translate(prompt: string): GraphPayloadDraft;
}
