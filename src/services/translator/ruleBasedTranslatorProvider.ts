import { DEFAULT_VIEWPORT } from "../../domain/desmos/defaults.js";
import { buildGraphPayloadDraft } from "../../domain/desmos/buildGraphPayload.js";
import type { GraphPayloadDraft } from "../../domain/desmos/draft.js";
import { type NlToDesmosTranslatorProvider } from "./types.js";

const SUPPORTED_FUNCTION_WORDING = ["parabola", "parabolic"];
const NON_GRAPHABLE_HINTS = ["proof", "prove", "history", "why", "derive", "derivation"];

function normalizePrompt(prompt: string): string {
  return prompt.trim().replace(/\s+/g, " ");
}

function extractEquationCandidate(prompt: string): string | null {
  const match = prompt.match(/y\s*=\s*[-+*/().\d\sx^]+/i);
  if (!match) {
    return null;
  }

  return match[0].replace(/X/g, "x").replace(/\s+/g, "");
}

function isQuadraticEquation(equation: string): boolean {
  if (!/^y=/.test(equation)) {
    return false;
  }

  if (!equation.includes("x^2")) {
    return false;
  }

  return /^y=[-+*/().\dx^]+$/.test(equation);
}

function isLinearEquation(equation: string): boolean {
  if (!/^y=/.test(equation)) {
    return false;
  }

  if (!equation.includes("x") || equation.includes("x^")) {
    return false;
  }

  return /^y=[-+*/().\dx]+$/.test(equation);
}

export class RuleBasedTranslatorProvider implements NlToDesmosTranslatorProvider {
  public readonly name = "rule_based_v1";

  public translate(prompt: string): GraphPayloadDraft {
    const normalized = normalizePrompt(prompt);
    const lowered = normalized.toLowerCase();
    const warnings: string[] = [];

    if (NON_GRAPHABLE_HINTS.some((hint) => lowered.includes(hint))) {
      return buildGraphPayloadDraft({
        graphability: "not_graphable",
        title: "Prompt is not directly graphable",
        explanation: "Detected conceptual request without plottable expressions.",
        expressions: [],
        viewport: DEFAULT_VIEWPORT,
        warnings: ["Prompt appears conceptual; no graph expression extracted."]
      });
    }

    const equation = extractEquationCandidate(normalized);
    if (equation && isQuadraticEquation(equation)) {
      return buildGraphPayloadDraft({
        graphability: "graphable",
        title: "Quadratic graph",
        explanation: "Detected an explicit quadratic equation.",
        expressions: [{ id: "expr-1", latex: equation }],
        viewport: DEFAULT_VIEWPORT,
        warnings
      });
    }

    if (equation && isLinearEquation(equation)) {
      return buildGraphPayloadDraft({
        graphability: "graphable",
        title: "Linear graph",
        explanation: "Detected an explicit linear equation.",
        expressions: [{ id: "expr-1", latex: equation }],
        viewport: DEFAULT_VIEWPORT,
        warnings
      });
    }

    if (SUPPORTED_FUNCTION_WORDING.some((word) => lowered.includes(word))) {
      warnings.push("Prompt is ambiguous. Using default parabola y=x^2.");
      return buildGraphPayloadDraft({
        graphability: "partially_graphable",
        title: "Parabola (default interpretation)",
        explanation: "Detected parabola wording without a fully specified function.",
        expressions: [{ id: "expr-1", latex: "y=x^2" }],
        viewport: DEFAULT_VIEWPORT,
        warnings
      });
    }

    warnings.push("No supported equation pattern detected.");
    return buildGraphPayloadDraft({
      graphability: "not_graphable",
      title: "Unsupported prompt pattern",
      explanation:
        "Rule-based translator currently supports explicit linear/quadratic equations and simple parabola wording.",
      expressions: [],
      viewport: DEFAULT_VIEWPORT,
      warnings
    });
  }
}
