import { Injectable } from '@angular/core';
import { DimensionResult, EvaluationResult } from './models';

interface Signal {
  pattern: RegExp;
  points: number;
  positive: string;
}

interface DimensionSpec {
  key: string;
  label: string;
  icon: string;
  weight: number;
  signals: Signal[];
  suggestions: string[];
}

const ACTION_VERBS =
  /\b(write|creat\w*|list|explain|summariz\w*|generat\w*|plan|design|draft|describe|suggest|recommend|compar\w*|outline|teach|show|analyz\w*|translat\w*|review|rewrit\w*|classify|extract|improve|brainstorm|evaluate|convert|calculate|identify|research|assess)\b/i;

const VAGUE_WORDS =
  /\b(something|stuff|things?|whatever|somehow|good|nice|better|great|interesting|some|maybe|kind of|sort of|a bit|etc\.?)\b/gi;

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

/** Shared score banding so every surface colors the same score the same way. */
export function scoreBand(score: number): 'good' | 'mid' | 'bad' {
  if (score >= 70) return 'good';
  if (score >= 40) return 'mid';
  return 'bad';
}

/**
 * Heuristic, fully client-side prompt analyzer. It scores the *craft* of a
 * prompt (clarity, context, structure…) — it does not run the prompt against
 * a model. All analysis stays in the browser; nothing is sent anywhere.
 */
@Injectable({ providedIn: 'root' })
export class EvaluatorService {
  private readonly dimensions: DimensionSpec[] = [
    {
      key: 'clarity',
      label: 'Clear task',
      icon: '🎯',
      weight: 20,
      signals: [
        { pattern: ACTION_VERBS, points: 45, positive: 'Uses a clear action verb, so the task is unambiguous.' },
        { pattern: /\S+(\s+\S+){11,}/, points: 30, positive: 'Detailed enough to convey real intent (12+ words).' },
        { pattern: /\b(goal|so that|in order to|to help|purpose|because)\b/i, points: 25, positive: 'States the purpose behind the request.' },
      ],
      suggestions: [
        'Start with an action verb: "Write…", "Create…", "Explain…", "Compare…".',
        'Expand the request — one short line forces the AI to guess your intent.',
        'Say why you need it ("…so that I can present it to my manager") — purpose shapes the answer.',
      ],
    },
    {
      key: 'context',
      label: 'Context & background',
      icon: '🧭',
      weight: 18,
      signals: [
        { pattern: /\b(i am|i'm|i have|i've|we are|we're|my |our )\b/i, points: 40, positive: 'Shares your situation, so advice can be tailored to you.' },
        { pattern: /\b(currently|so far|already|tried|previous|existing|background|situation|context|working on|never)\b/i, points: 30, positive: 'Mentions history or current state — great for relevance.' },
        { pattern: /\b(audience|reader|customer|client|user|team|beginner|expert|child|kid|student|for (a|an|my|the|our|us|two|three|\d+))\b/i, points: 30, positive: 'Identifies who the result is for.' },
      ],
      suggestions: [
        'Add a sentence about your situation: who you are, what you\'re working on.',
        'Mention what you already know or tried, so the answer doesn\'t repeat it.',
        'Name the audience the result is for — it changes vocabulary, depth, and tone.',
      ],
    },
    {
      key: 'specificity',
      label: 'Specific details',
      icon: '🔬',
      weight: 16,
      signals: [
        { pattern: /\b\d+\b/, points: 40, positive: 'Uses concrete numbers — quantities remove guesswork.' },
        { pattern: /\b\d+\s*(words?|minutes?|hours?|days?|items?|steps?|points?|examples?|sentences?|paragraphs?|€|\$|eur|usd|km|kg|%)\b/i, points: 30, positive: 'Quantifies scope with units (words, time, money…).' },
        { pattern: /\b(specific(ally)?|exactly|precise|particular|concrete|detailed)\b/i, points: 30, positive: 'Explicitly asks for specifics over generalities.' },
      ],
      suggestions: [
        'Add quantities: how many items, how long, what budget, what timeframe?',
        'Replace general nouns with specific ones: not "my business" but "my 3-person bakery".',
        'Ask for concrete output: "with exact numbers and examples", not "some ideas".',
      ],
    },
    {
      key: 'format',
      label: 'Output format',
      icon: '📐',
      weight: 14,
      signals: [
        { pattern: /\b(table|bullet( point)?s?|list|json|csv|markdown|numbered|headings?|sections?|columns?|template|format)\b/i, points: 50, positive: 'Specifies the shape of the answer — you\'ll get it ready to use.' },
        { pattern: /\b(under|max(imum)?|no more than|at most|exactly|brief(ly)?|concise|short|one paragraph|\d+\s*(words|sentences|lines|bullets?|rows))\b/i, points: 50, positive: 'Controls length, preventing a wall of text.' },
      ],
      suggestions: [
        'Say the shape you need: a table, numbered steps, bullet points, JSON…',
        'Set a length limit: "in under 150 words", "exactly 5 bullet points".',
      ],
    },
    {
      key: 'role',
      label: 'Role / perspective',
      icon: '🎭',
      weight: 8,
      signals: [
        { pattern: /\b(you are|act as|as an? (expert|senior|professional|experienced)|take the role|imagine you)\b/i, points: 60, positive: 'Assigns a persona — this steers expertise and tone in one line.' },
        { pattern: /\b(expert|specialist|professional|experienced|senior|coach|mentor|teacher|advisor|consultant)\b/i, points: 40, positive: 'Invokes an expertise level for the answer.' },
      ],
      suggestions: [
        'Assign a role: "You are an experienced [expert] who [attitude]…" — one sentence, big effect.',
        'Describe the perspective you want: strict reviewer? patient teacher? skeptical investor?',
      ],
    },
    {
      key: 'examples',
      label: 'Examples',
      icon: '🧩',
      weight: 6,
      signals: [
        { pattern: /\b(for example|e\.g\.|example:|examples?\b|for instance|such as|like this)\b/i, points: 55, positive: 'Provides or requests examples — patterns beat descriptions.' },
        { pattern: /(input\s*:|output\s*:|→|->)/i, points: 45, positive: 'Uses input→output samples, the strongest way to define a format.' },
      ],
      suggestions: [
        'Show 1–3 examples of what you want ("here are two samples of my style: …").',
        'For formatting tasks, give an "Input: … → Output: …" pair — the AI will copy the pattern.',
      ],
    },
    {
      key: 'constraints',
      label: 'Constraints',
      icon: '🚧',
      weight: 10,
      signals: [
        { pattern: /\b(avoid|don't|do not|never|no |without|exclude|skip|must not)\b/i, points: 50, positive: 'Sets negative constraints — the AI rarely knows what to leave out unless told.' },
        { pattern: /\b(tone|style|formal|casual|friendly|professional|playful|voice|must|should|require|only)\b/i, points: 50, positive: 'Defines tone/style rules for the output.' },
      ],
      suggestions: [
        'Add what to avoid: "no jargon", "don\'t suggest paid tools", "skip the basics".',
        'Set the tone: "casual but professional", "encouraging", "matter-of-fact".',
      ],
    },
    {
      key: 'structure',
      label: 'Prompt structure',
      icon: '🧱',
      weight: 8,
      signals: [
        { pattern: /\n/, points: 40, positive: 'Uses line breaks — visually separated parts are easier to follow.' },
        { pattern: /(^|\n)\s*([-*•]|\d+[.)])\s/m, points: 30, positive: 'Organizes requirements as a list.' },
        { pattern: /(:|"""|```|###|---|context:|task:|format:|constraints?:)/i, points: 30, positive: 'Uses labels or delimiters to separate sections — excellent hygiene.' },
      ],
      suggestions: [
        'Break long prompts into lines or labeled sections (Task: / Context: / Format:).',
        'Use bullets for multiple requirements — buried requirements get missed.',
        'Delimit pasted material with quotes or ``` so it can\'t be confused with instructions.',
      ],
    },
  ];

  /** Icon + label of every scored dimension, for UI that previews the rubric. */
  readonly catalog: readonly { icon: string; label: string }[] = this.dimensions.map((d) => ({
    icon: d.icon,
    label: d.label,
  }));

  evaluate(raw: string): EvaluationResult {
    const prompt = raw.trim();
    const words = countWords(prompt);

    const dimensions: DimensionResult[] = this.dimensions.map((spec) => {
      let score = 0;
      const positives: string[] = [];
      const suggestions: string[] = [];
      spec.signals.forEach((sig, i) => {
        if (sig.pattern.test(prompt)) {
          score += sig.points;
          positives.push(sig.positive);
        } else if (spec.suggestions[i]) {
          suggestions.push(spec.suggestions[i]);
        }
      });
      return {
        key: spec.key,
        label: spec.label,
        icon: spec.icon,
        score: Math.min(100, score),
        weight: spec.weight,
        positives,
        suggestions,
      };
    });

    const warnings = this.collectWarnings(prompt, words);

    let score = dimensions.reduce((sum, d) => sum + (d.score * d.weight) / 100, 0);
    // Smooth cap for prompts too short to carry real intent: each word lifts the
    // ceiling by 6 points (no effect from ~17 words up), so there are no score
    // cliffs that reward padding with a single filler word.
    score = Math.min(score, words * 6);
    score = Math.max(0, Math.round(score - warnings.length * 3));

    const quickWins = dimensions
      .filter((d) => d.score < 50 && d.suggestions.length)
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 3)
      .map((d) => d.suggestions[0]);

    return {
      score,
      grade: this.grade(score),
      headline: this.headline(score),
      dimensions,
      quickWins,
      warnings,
    };
  }

  private collectWarnings(prompt: string, words: number): string[] {
    const warnings: string[] = [];
    if (words > 0 && words < 8) {
      warnings.push('Very short prompt — with so little to go on, the AI has to guess most of your intent.');
    }
    const vague = prompt.match(VAGUE_WORDS);
    if (vague && vague.length >= 3) {
      const unique = [...new Set(vague.map((v) => v.toLowerCase()))].slice(0, 4);
      warnings.push(`Vague wording (${unique.join(', ')}) — replace fuzzy words with concrete details.`);
    }
    if (/\?{2,}|!{2,}/.test(prompt)) {
      warnings.push('Repeated punctuation (?? / !!) adds emphasis but no information — add details instead.');
    }
    const letters = prompt.replace(/[^a-z]/gi, '');
    if (letters.length > 20 && letters === letters.toUpperCase()) {
      warnings.push('ALL CAPS doesn\'t improve results — clear structure and specifics do.');
    }
    if (words > 400) {
      warnings.push('Very long prompt — make sure every part earns its place; consider labeled sections so nothing gets lost.');
    }
    return warnings;
  }

  private grade(score: number): string {
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B';
    if (score >= 55) return 'C';
    if (score >= 40) return 'D';
    return 'E';
  }

  private headline(score: number): string {
    if (score >= 90) return 'Masterful prompt! This is expert-level craft. 🏆';
    if (score >= 80) return 'Excellent prompt — clear, specific, and well-shaped. 🌟';
    if (score >= 70) return 'Strong prompt! A couple of touches will make it excellent. 💪';
    if (score >= 55) return 'Good foundation — the ideas below will level it up. 📈';
    if (score >= 40) return 'A solid start! Let\'s add the missing ingredients. 🌱';
    return 'Everyone starts here — a few additions will transform this prompt. 🚀';
  }
}
