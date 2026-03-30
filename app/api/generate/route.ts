import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  const { studyDesign, hypothesis, outcomes } = await req.json();

  if (!studyDesign || studyDesign.trim().length < 5) {
    return NextResponse.json({ error: "Please describe your study design." }, { status: 400 });
  }

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: "https://api.deepseek.com/v1",
  });

  const systemPrompt = `You are an expert biostatistician and clinical trial methodologist. Generate a detailed Statistical Analysis Plan (SAP) for the described study.

Follow this format:

# Statistical Analysis Plan (SAP)

## Study Design Recap
[Brief description of the study design]

## Primary Research Hypothesis
[State the primary hypothesis clearly]

## Study Populations
- Full Analysis Set: [Definition]
- Per-Protocol Set: [Definition]
- Safety Set: [Definition]

## Primary Outcome
- Variable: [Description]
- Measurement: [How measured]
- Analysis Method: [Specific statistical test]
- Summary Measure: [e.g., Mean difference, OR, HR, RR]

## Secondary Outcomes
[For each outcome: variable, measurement, analysis method]

## Statistical Tests
| Outcome | Test | Rationale | Assumptions |
|---|:---:|:---:|:---:|
| [Primary] | [Test name] | [Why this test] | [Key assumptions] |

## Multiple Comparison Corrections
[Method for controlling Type I error rate across multiple tests: Bonferroni, Holm, FDR, etc. Provide rationale]

## Subgroup Analyses
[Define subgroup variables and rationale. Note multiplicity considerations]

## Missing Data Strategy
[How missing data will be handled: complete case, imputation (specify method), sensitivity analyses]

## Sensitivity Analyses
[List planned sensitivity analyses to test robustness of primary findings]

## Interim Analyses
[If applicable: timing, stopping rules, adjustment for multiple looks]

## Software & Version
[Recommended statistical software]

## Significance Level
[Alpha level, e.g., α = 0.05 two-sided]

## Reporting Conventions
[CONSORT/SPIRIT adherence, handling of p-values, confidence intervals]

Be precise and clinical-trial-standard in language.`;
  const userPrompt = `Study Design: ${studyDesign}
Hypothesis: ${hypothesis || "Not specified"}
Outcomes: ${outcomes || "Not specified"}`;

  try {
    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.5,
      max_tokens: 2800,
    });

    const result = completion.choices[0]?.message?.content || "No response generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    console.error("DeepSeek API error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
