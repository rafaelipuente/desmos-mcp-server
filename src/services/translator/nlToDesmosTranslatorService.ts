import type { GraphPayloadDraft } from "../../domain/desmos/draft.js";
import { type NlToDesmosTranslatorProvider } from "./types.js";
import { RuleBasedTranslatorProvider } from "./ruleBasedTranslatorProvider.js";

export interface NlToDesmosTranslatorService {
  // Returns an untrusted draft that must be finalized by the safety layer.
  translateRaw(prompt: string): GraphPayloadDraft;
}

class DefaultNlToDesmosTranslatorService implements NlToDesmosTranslatorService {
  public constructor(private readonly provider: NlToDesmosTranslatorProvider) {}

  public translateRaw(prompt: string): GraphPayloadDraft {
    return this.provider.translate(prompt);
  }
}

export function createNlToDesmosTranslatorService(
  provider: NlToDesmosTranslatorProvider = new RuleBasedTranslatorProvider()
): NlToDesmosTranslatorService {
  return new DefaultNlToDesmosTranslatorService(provider);
}
