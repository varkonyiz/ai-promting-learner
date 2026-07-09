import { Technique } from './models';

export const TECHNIQUES: Technique[] = [
  {
    id: 'clear-instructions',
    icon: '🎯',
    title: 'Clear Instructions',
    tagline: 'Say exactly what you want — the model cannot read your mind.',
    difficulty: 'beginner',
    minutes: 5,
    xp: 40,
    description: [
      'The single biggest cause of disappointing AI answers is a vague request. A model has no access to your intentions, your project, or your standards of "good" — it only sees the words you typed. The clearer and more complete your instruction, the closer the first answer lands to what you imagined.',
      'A clear instruction names a concrete task (what to do), a subject (what to do it on), and a goal (what the result is for). Compare "tell me about marketing" with "list 5 low-budget marketing tactics for a new local bakery". The second one gets a useful answer on the first try.',
      'Precision beats politeness padding. You do not need magic words — you need specifics: quantities, audiences, purposes, and scope. If a colleague could misunderstand your request, so can the model.',
    ],
    whenToUse: [
      'Every prompt, always — this is the foundation the other techniques build on.',
      'When answers feel generic, off-topic, or "technically correct but useless".',
      'When you catch yourself writing one-word or one-line prompts.',
    ],
    weakPrompt: 'Tell me about exercise.',
    weakWhy:
      'No task, no audience, no purpose. The model must guess whether you want science, a workout plan, motivation, or history — so it produces a generic encyclopedia answer.',
    strongPrompt:
      'Create a 20-minute morning workout plan for a beginner with no equipment. Focus on full-body movements, include the number of repetitions for each exercise, and add one sentence explaining what each exercise trains.',
    strongWhy:
      'The task (create a plan), constraints (20 minutes, no equipment, beginner), and output details (repetitions, explanations) are all explicit. Nothing is left to guesswork.',
    tryIt: {
      instructions:
        'Rewrite the vague starter prompt into a clear instruction. Add an action verb, a specific subject, a target audience or purpose, and at least one concrete number (duration, count, length…).',
      starter: 'Tell me about cooking.',
      checks: [
        {
          id: 'verb',
          label: 'Starts the task with an action verb',
          pattern:
            '\\b(write|create|list|explain|summariz|generat|plan|design|draft|describe|suggest|recommend|compare|outline|teach|show)\\w*\\b',
          hint: 'Begin with a verb like "Create…", "List…", or "Explain…" so the task is unmistakable.',
        },
        {
          id: 'number',
          label: 'Contains a concrete number or quantity',
          pattern: '\\b\\d+\\b',
          hint: 'Add a quantity: "5 recipes", "30 minutes", "under 200 words"…',
        },
        {
          id: 'audience',
          label: 'Names an audience or purpose',
          pattern: '\\b(for|beginner|expert|student|child|kid|family|my|audience|so that|to help)\\b',
          hint: 'Say who it is for or why you need it, e.g. "for a beginner cook".',
        },
        {
          id: 'length',
          label: 'Is a real sentence, not a fragment (12+ words)',
          pattern: '\\S+(\\s+\\S+){11,}',
          hint: 'Expand your request — a dozen words of detail beats a three-word guess.',
        },
      ],
    },
  },
  {
    id: 'role-prompting',
    icon: '🎭',
    title: 'Role Prompting',
    tagline: 'Give the model a persona to shape expertise, tone, and perspective.',
    difficulty: 'beginner',
    minutes: 6,
    xp: 45,
    description: [
      'Assigning a role — "You are an experienced pediatric nurse…" — primes the model to answer from a particular body of knowledge, vocabulary, and point of view. It is one of the cheapest ways to raise answer quality, because a single sentence steers thousands of downstream word choices.',
      'A good role has two parts: the expertise ("senior Python developer", "tax advisor for freelancers") and the attitude ("patient teacher", "brutally honest reviewer"). You can also tell the model who it is talking to: an expert explaining to a novice makes very different choices than an expert writing for peers.',
      'Roles are not costumes for fun (though they can be) — they compress a long list of style and depth requirements into one line the model understands deeply.',
    ],
    whenToUse: [
      'You need domain-appropriate vocabulary and judgement (legal, medical, engineering…).',
      'You want a consistent tone: coach, critic, teacher, interviewer.',
      'The default answer is too shallow or too formal for your audience.',
    ],
    weakPrompt: 'Is my business plan good? [plan pasted below]',
    weakWhy:
      'Without a perspective, the model defaults to being agreeable and generic. You get polite encouragement instead of professional scrutiny.',
    strongPrompt:
      'You are a skeptical venture-capital investor who has reviewed thousands of pitches. Review my business plan below. Point out the three weakest assumptions, ask the two hardest questions you would ask in a meeting, and rate the plan 1–10 with a short justification.',
    strongWhy:
      'The persona (skeptical investor) licenses critical feedback, and the concrete deliverables (3 weaknesses, 2 questions, a rating) make the review actionable instead of vaguely supportive.',
    tryIt: {
      instructions:
        'You want feedback on a cover letter. Write a prompt that assigns an expert role, describes the persona’s attitude, and states who the feedback is for.',
      starter: 'Give me feedback on my cover letter.',
      checks: [
        {
          id: 'role',
          label: 'Assigns an explicit role ("You are…", "Act as…")',
          pattern: '\\b(you are|act as|imagine you(’|\')?re?|take the role|as an? )\\b',
          hint: 'Start with "You are a …" or "Act as a …" to set the persona.',
        },
        {
          id: 'expertise',
          label: 'The role includes concrete expertise or experience',
          pattern:
            '\\b(recruiter|hiring manager|hr |career coach|editor|expert|professional|experienced|senior|\\d+\\s*years)\\b',
          hint: 'Make the persona credible: "an experienced tech recruiter", "a career coach with 10 years…".',
        },
        {
          id: 'attitude',
          label: 'Describes the persona’s attitude or feedback style',
          pattern: '\\b(honest|critical|strict|kind|encouraging|skeptical|direct|constructive|detailed|blunt)\\b',
          hint: 'Say how they should behave: "brutally honest", "constructive but strict"…',
        },
        {
          id: 'task',
          label: 'Still states a clear task for the persona',
          pattern: '\\b(review|feedback|critique|evaluate|assess|improve|point out|rate)\\b',
          hint: 'Do not lose the task itself — ask the persona to review, rate, or improve something.',
        },
      ],
    },
  },
  {
    id: 'context-priming',
    icon: '🧭',
    title: 'Context & Background',
    tagline: 'Share the situation — relevant background transforms generic advice into targeted help.',
    difficulty: 'beginner',
    minutes: 6,
    xp: 45,
    description: [
      'Models answer in a vacuum unless you fill it. Your situation — who you are, what you already tried, what constraints you live with — changes what a good answer looks like. Two people asking "how do I get more customers?" need opposite advice if one runs a food truck and the other a SaaS startup.',
      'Useful context is selective, not exhaustive. Include what changes the answer: your goal, your audience, your constraints, what you already know or tried, and any relevant material (paste the actual text, data, or code you are asking about).',
      'A practical habit: before sending a prompt, ask yourself "if I gave this exact request to a smart stranger, what would they have to ask me before they could help?" — then answer those questions in advance.',
    ],
    whenToUse: [
      'Any request where your situation changes the right answer (most of them).',
      'Asking for advice, plans, reviews, or recommendations.',
      'Working with your own text, code, or data — paste it in, delimited clearly.',
    ],
    weakPrompt: 'How can I improve my website?',
    weakWhy:
      'The model knows nothing about the site, its purpose, or its problems, so it recites a generic checklist: "improve loading speed, add SEO keywords…".',
    strongPrompt:
      'I run a small photography portfolio site for wedding clients. Visitors spend under 20 seconds on it and rarely open the contact page. My audience is couples aged 25–35 browsing on phones. Suggest 5 specific changes to keep them browsing longer and get more contact-form submissions, ordered by expected impact.',
    strongWhy:
      'Business type, audience, the measured problem, and the goal are all stated. The advice can now be specific to a mobile-first wedding portfolio instead of a generic website checklist.',
    tryIt: {
      instructions:
        'You want help preparing for a job interview. Add context: your situation, the specific role/company type, what you struggle with, and your goal.',
      starter: 'Help me prepare for a job interview.',
      checks: [
        {
          id: 'self',
          label: 'Describes your situation ("I am…", "I have…", "my…")',
          pattern: "\\b(i am|i'm|i have|i've|my |me )\\b",
          hint: 'Introduce yourself: current role, experience level, industry…',
        },
        {
          id: 'specific',
          label: 'Names the specific role, company type, or field',
          pattern:
            '\\b(position|role|company|startup|corporate|engineer|developer|manager|analyst|designer|sales|marketing|teacher|nurse)\\b',
          hint: 'Which job? "a junior data analyst role at a fintech startup" beats "a job".',
        },
        {
          id: 'struggle',
          label: 'Mentions what you struggle with or already tried',
          pattern: '\\b(struggle|nervous|weak|difficult|hard time|tried|worried|anxious|fail|challenge)\\b',
          hint: 'Share the hard part: "I get nervous at behavioral questions", "I tried mock interviews but…".',
        },
        {
          id: 'goal',
          label: 'States a concrete goal or desired outcome',
          pattern: '\\b(goal|want to|so that|aim|hope to|prepare for|by (monday|tuesday|wednesday|thursday|friday|next))\\b',
          hint: 'What does success look like? "I want three strong stories ready by Friday."',
        },
      ],
    },
  },
  {
    id: 'few-shot',
    icon: '🧩',
    title: 'Few-Shot Examples',
    tagline: 'Show, don’t tell — a couple of examples define the pattern better than paragraphs of rules.',
    difficulty: 'intermediate',
    minutes: 8,
    xp: 55,
    description: [
      'When you need output in a particular style, format, or logic, describing it in words is fragile — but showing 2–3 examples is nearly foolproof. This is called few-shot prompting (as opposed to zero-shot, where you provide no examples). The model infers the pattern from your samples and continues it.',
      'Good examples are consistent (all follow the exact format you want), representative (cover a typical case and an edge case), and clearly delimited (e.g. "Input: … → Output: …"). The model will copy everything about your examples — including their length, tone, and punctuation — so make them exactly right.',
      'Few-shot is the go-to technique for classification, reformatting, naming, translation of style, and any task where "I’ll know it when I see it" is easier than writing a specification.',
    ],
    whenToUse: [
      'Output must follow a precise format your words struggle to describe.',
      'Style transfer: "rewrite like these samples of my writing".',
      'Classification or labeling with your own custom categories.',
    ],
    weakPrompt:
      'Write product names for my organic tea brand. They should be creative but not too weird, kind of premium sounding but friendly.',
    weakWhy:
      '"Creative but not too weird" means something different to everyone. The model guesses at your taste and usually misses.',
    strongPrompt:
      'Write 5 new product names for my organic tea brand, following the pattern of these existing names:\n\nMorning Meadow — a gentle chamomile blend\nEmber Chai — a spiced black tea\nQuiet Pine — a forest-herb evening tea\n\nKeep the same structure: two words, nature imagery, calm mood, followed by a one-line description.',
    strongWhy:
      'Three examples define the naming pattern, mood, and even the description format. The model can now match your taste instead of guessing at adjectives.',
    tryIt: {
      instructions:
        'You want tweets summarizing articles in your style. Write a prompt that includes at least two delimited example pairs (article topic → tweet) and then asks for a new one.',
      starter: 'Summarize articles as tweets in my style.',
      checks: [
        {
          id: 'marker',
          label: 'Uses example markers ("Example", "Input/Output", "→")',
          pattern: '(example|input\\s*:|output\\s*:|→|->)',
          hint: 'Label your samples: "Example 1:", "Input: … Output: …", or use arrows.',
        },
        {
          id: 'two',
          label: 'Provides at least two examples',
          pattern: '(example\\s*\\d|input\\s*:|→|->)',
          minMatches: 2,
          hint: 'One example can be a coincidence — two or three establish a pattern.',
        },
        {
          id: 'ask',
          label: 'Asks for a new item continuing the pattern',
          pattern: '\\b(now|next|new|following the|same (style|pattern|format)|like these|write one)\\b',
          hint: 'After the samples, ask for the new output: "Now write a tweet for: …".',
        },
        {
          id: 'structure',
          label: 'Separates examples onto their own lines',
          pattern: '\\n',
          minMatches: 2,
          hint: 'Put each example on its own line so the structure is unmistakable.',
        },
      ],
    },
  },
  {
    id: 'chain-of-thought',
    icon: '🪜',
    title: 'Step-by-Step Reasoning',
    tagline: 'Ask the model to think before it answers — reasoning first, conclusion last.',
    difficulty: 'intermediate',
    minutes: 7,
    xp: 55,
    description: [
      'For anything with logic, math, trade-offs, or multiple steps, answer quality jumps when the model reasons explicitly before concluding. This is called chain-of-thought prompting: "think step by step", "first analyze X, then Y, then decide". Forcing the conclusion to come after the analysis prevents the model from committing to a guess and then rationalizing it.',
      'You can shape the reasoning itself: name the steps you want ("1. list the options, 2. evaluate each against my criteria, 3. recommend one"), ask it to consider counter-arguments, or ask it to verify its own result at the end.',
      'A bonus: visible reasoning is checkable reasoning. When the steps are written out, you can spot exactly where the logic went wrong and correct that step, instead of just distrusting the final answer.',
    ],
    whenToUse: [
      'Math, logic puzzles, planning, debugging, and multi-step analysis.',
      'Decisions with trade-offs: "should I do A or B?"',
      'Whenever you want to verify how a conclusion was reached.',
    ],
    weakPrompt: 'Should I buy or lease a car for my small delivery business?',
    weakWhy:
      'The model may jump straight to a confident-sounding recommendation without surfacing the factors that actually decide it for your case.',
    strongPrompt:
      'Should I buy or lease a delivery van for my small business? Think through it step by step: first list the key financial and practical factors, then evaluate buying vs. leasing against each factor for a business driving ~30,000 km/year with limited starting capital, and only then give your recommendation with the main deciding factor highlighted.',
    strongWhy:
      'The prompt prescribes the reasoning structure (factors → evaluation → conclusion) and anchors it to concrete circumstances, so the recommendation follows from visible, checkable analysis.',
    tryIt: {
      instructions:
        'You are deciding whether to switch careers. Write a prompt that demands step-by-step reasoning, names at least two analysis steps, and asks for the conclusion only at the end.',
      starter: 'Should I switch careers to UX design?',
      checks: [
        {
          id: 'cot',
          label: 'Explicitly asks for step-by-step thinking',
          pattern: '\\b(step[- ]by[- ]step|think through|reason|analyze first|break (it|this) down|walk through)\\b',
          hint: 'Add "think through this step by step" or "break the decision down".',
        },
        {
          id: 'steps',
          label: 'Names specific analysis steps (first…, then…)',
          pattern: '\\b(first|then|1[.)]|2[.)]|after that|next,|finally)\\b',
          minMatches: 2,
          hint: 'Prescribe the steps: "First list…, then compare…, finally recommend…".',
        },
        {
          id: 'last',
          label: 'Asks for the recommendation/conclusion at the end',
          pattern: '\\b(only then|at the end|finally|after (that|the analysis)).{0,60}(recommend|conclusion|decide|answer|verdict)',
          hint: 'End with "…and only then give your recommendation".',
        },
        {
          id: 'criteria',
          label: 'Mentions factors or criteria to weigh',
          pattern: '\\b(factor|criteri|pros and cons|trade[- ]?off|risk|cost|salary|time|consider)\\b',
          hint: 'Name what matters to you: salary, retraining time, job market, fulfillment…',
        },
      ],
    },
  },
  {
    id: 'structured-output',
    icon: '📐',
    title: 'Output Formatting',
    tagline: 'Specify the shape of the answer — format, length, and sections — before it’s written.',
    difficulty: 'intermediate',
    minutes: 6,
    xp: 50,
    description: [
      'If you don’t specify a format, you get the model’s default: medium-length prose. But answers are tools — a comparison wants a table, a plan wants numbered steps, data wants JSON or CSV, a summary wants a word limit. Say the shape you need and you will receive it.',
      'Format instructions are cheap and extremely reliable: "answer as a markdown table with columns X, Y, Z", "exactly 3 bullet points, max 15 words each", "valid JSON matching this schema". You can also define sections: "structure the answer as: Summary / Risks / Next steps".',
      'Length control belongs here too. Models tend to over-explain; "in under 100 words" or "one paragraph" is often the difference between an answer you read and an answer you skim.',
    ],
    whenToUse: [
      'The answer will be pasted somewhere: a doc, spreadsheet, code, a slide.',
      'Comparing options (tables), instructions (numbered steps), data (JSON/CSV).',
      'You keep getting walls of text when you want something scannable.',
    ],
    weakPrompt: 'Compare the pros and cons of remote work vs office work.',
    weakWhy:
      'You will get several paragraphs of prose that you must mentally reorganize to actually compare anything side by side.',
    strongPrompt:
      'Compare remote work vs. office work for a junior software developer. Format: a markdown table with columns "Aspect", "Remote", "Office" covering exactly 5 aspects (learning speed, focus, career visibility, work-life balance, collaboration). After the table, add a 2-sentence recommendation.',
    strongWhy:
      'The table format makes the comparison scannable, the fixed aspects keep it relevant, and the 2-sentence limit forces a crisp conclusion instead of "it depends".',
    tryIt: {
      instructions:
        'You need research on 3 laptop models to paste into a document. Write a prompt specifying an exact format (table or sections), the fields/columns you need, and a length limit.',
      starter: 'Which laptop should I buy?',
      checks: [
        {
          id: 'format',
          label: 'Names an explicit output format',
          pattern: '\\b(table|bullet|list|json|csv|markdown|numbered|sections?|columns?|template)\\b',
          hint: 'Say the shape: "as a markdown table", "as a numbered list", "in three sections…".',
        },
        {
          id: 'fields',
          label: 'Defines the columns, fields, or section names',
          pattern: '\\b(price|weight|battery|screen|ram|performance|columns?:|fields?:|pros|cons|specs?)\\b',
          hint: 'List the columns you care about: price, battery life, weight…',
        },
        {
          id: 'limit',
          label: 'Sets a length or count limit',
          pattern: '\\b(exactly|max(imum)?|under|no more than|at most|top|limit|\\d+\\s*(words|sentences|rows|items|bullet))\\b',
          hint: 'Cap it: "exactly 3 models", "descriptions under 20 words".',
        },
        {
          id: 'number',
          label: 'Uses concrete numbers',
          pattern: '\\b\\d+\\b',
          hint: 'Quantify: how many models, how many columns, what budget?',
        },
      ],
    },
  },
  {
    id: 'constraints',
    icon: '🚧',
    title: 'Constraints & Guardrails',
    tagline: 'Define the boundaries — what to include, what to avoid, and what rules to obey.',
    difficulty: 'intermediate',
    minutes: 6,
    xp: 50,
    description: [
      'A prompt without boundaries invites the model’s averages: average tone, average assumptions, average length. Constraints carve away everything you don’t want: "no jargon", "don’t suggest paid tools", "British English", "assume I already know the basics", "cite only official documentation".',
      'The most valuable constraints are negative ones — models rarely know what to leave out unless told. Equally powerful are audience and tone constraints ("explain to a 12-year-old", "formal but warm") and assumption constraints ("do not assume I have a team or budget").',
      'Be careful not to over-constrain: each rule you add narrows the space of answers. State the constraints that genuinely matter and leave the rest free.',
    ],
    whenToUse: [
      'Answers keep including things you don’t want (jargon, disclaimers, wrong assumptions).',
      'Tone and audience matter: emails, posts, teaching material.',
      'You need answers to respect real-world limits: budget, time, tools, policies.',
    ],
    weakPrompt: 'Write an email to my team about the project deadline moving up.',
    weakWhy:
      'Unconstrained, the email will be generic corporate-speak: too long, too stiff, and possibly alarming when you wanted reassuring.',
    strongPrompt:
      'Write an email to my 6-person dev team announcing that the project deadline moved up two weeks to March 15. Constraints: under 120 words; honest but calm — no corporate buzzwords, no exclamation marks; acknowledge the extra pressure; end with one concrete next step (a 30-minute replanning meeting tomorrow at 10:00). Do not apologize on behalf of management.',
    strongWhy:
      'Length, tone, banned elements, required content, and a forbidden move are all explicit. The email comes out sounding like you, not like a template.',
    tryIt: {
      instructions:
        'You want a social media post about your product launch. Write a prompt with at least one negative constraint ("avoid/don’t/no …"), a tone or audience constraint, and a length limit.',
      starter: 'Write a social media post about our product launch.',
      checks: [
        {
          id: 'negative',
          label: 'Includes a negative constraint (avoid / don’t / no …)',
          pattern: "\\b(avoid|don't|do not|no |never|without|exclude|skip)\\b",
          hint: 'Ban what you hate: "no hashtag spam", "avoid buzzwords", "don’t oversell".',
        },
        {
          id: 'tone',
          label: 'Specifies tone or audience',
          pattern: '\\b(tone|casual|formal|friendly|professional|playful|audience|for (developers|parents|students|customers)|voice)\\b',
          hint: 'Set the voice: "playful but professional", "for busy parents".',
        },
        {
          id: 'limit',
          label: 'Sets a length limit',
          pattern: '\\b(under|max(imum)?|no more than|at most|\\d+\\s*(words|characters|sentences|lines))\\b',
          hint: 'Cap the length: "under 280 characters", "max 3 sentences".',
        },
        {
          id: 'include',
          label: 'Requires something specific to be included',
          pattern: '\\b(include|mention|must|end with|start with|make sure|call[- ]to[- ]action|link)\\b',
          hint: 'Demand the essentials: "include the launch date and a call-to-action".',
        },
      ],
    },
  },
  {
    id: 'iterative-refinement',
    icon: '🔁',
    title: 'Iterate & Refine',
    tagline: 'Treat the first answer as a draft — critique it, steer it, and improve in rounds.',
    difficulty: 'advanced',
    minutes: 8,
    xp: 60,
    description: [
      'Prompting is a conversation, not a slot machine. Experts rarely accept the first output: they respond with targeted follow-ups — "make the middle section more concrete", "the tone is too formal, loosen it", "keep the structure but halve the length". Each round costs seconds and compounds quality.',
      'Two powerful refinement moves: ask the model to critique its own answer against your goals before you decide what to fix ("list 3 weaknesses of this draft, then fix them"), and ask it for clarifying questions before it answers at all ("ask me up to 3 questions that would improve your answer, then answer").',
      'Refinement also improves your prompts themselves. When an answer misses, diagnose which ingredient was missing — context? format? constraints? — and add it. Over time, your first drafts start landing.',
    ],
    whenToUse: [
      'High-stakes output: important emails, documents, designs, code.',
      'The first answer is 70% right — steer, don’t restart.',
      'You are not yet sure what you want — let rounds of feedback reveal it.',
    ],
    weakPrompt: '(after a mediocre answer) That’s not good. Try again.',
    weakWhy:
      '"Not good" carries zero information about what to change. The model will produce a different shuffle of the same guess.',
    strongPrompt:
      '(after a draft) Good structure, keep the three-section layout. Now: 1) the intro is too formal — rewrite it in the conversational tone of section 2; 2) replace the generic example in section 3 with one about a bakery; 3) cut the total length by a third. Before rewriting, list which sentences you would cut and why.',
    strongWhy:
      'It preserves what works, names precise fixes, and asks for the cut-list first — so you can verify the plan before the rewrite. This is steering, not re-rolling the dice.',
    tryIt: {
      instructions:
        'Imagine you received a blog-post draft that is too long, too formal, and has a weak ending. Write the follow-up prompt: keep something that works, name at least two specific fixes, and ask for a self-critique or plan before the rewrite.',
      starter: 'Make it better.',
      checks: [
        {
          id: 'keep',
          label: 'Says what to keep or what works',
          pattern: '\\b(keep|good|works well|like the|preserve|maintain|stay)\\b',
          hint: 'Anchor the good parts: "keep the structure and the title".',
        },
        {
          id: 'fixes',
          label: 'Names at least two specific changes',
          pattern: '\\b(shorten|cut|rewrite|replace|change|expand|simplify|loosen|strengthen|less formal|more \\w+|remove)\\b',
          minMatches: 2,
          hint: 'Be surgical: "cut it by half", "rewrite the ending with a question".',
        },
        {
          id: 'critique',
          label: 'Asks for self-critique or a plan before rewriting',
          pattern: '\\b(before (you )?(rewrit|fix|chang)|first list|critique|weakness|explain (what|why)|ask me)\\b',
          hint: 'Add "first, list the weaknesses you see, then fix them".',
        },
        {
          id: 'target',
          label: 'References concrete parts (intro, ending, section, tone, length)',
          pattern: '\\b(intro|ending|conclusion|section|paragraph|title|tone|length|example)\\b',
          hint: 'Point at parts by name: the intro, the ending, section 2…',
        },
      ],
    },
  },
];

export function getTechnique(id: string): Technique | undefined {
  return TECHNIQUES.find((t) => t.id === id);
}
