# Evaluation protocol and results

## Protocol fixed before running the evaluation
Target: ten clearly identified real paper sections across AI, mathematics and biology. This bounded prototype evaluation uses selected sections from three open-access papers, not ten independent papers and not a general scientific accuracy benchmark. Prepared analyses and live outputs must be reported separately.

Selection: AI Rules 1, 3, 6, 7, 10; mathematics Section 2 definition, continuous extension and differential equation; biology introduction reactions and abstract parameter limitations. These ten units cover workflow, argument and process explanations.

Score each unit on: (1) usable source text, (2) source reference match, (3) summary and node support under the supplied coverage, (4) graph meaning / relationship status, (5) corrections required, (6) unsupported content. Mechanical checks use the actual application schemas and resolver. Semantic review is a coding-assistant comparison to the inspected publisher text, not independent human scientific review and not an LLM-generated accuracy score. Any mismatches are recorded; no percentage confidence.

## Actual prepared-content review — 2026-11-14

Scope achieved: **ten identified sections/units from three papers**, using the existing prepared analyses. These are selected excerpts; neither ten independent papers nor ten live generations were evaluated. The comparison was performed by the coding assistant against the publisher pages below. There has been no independent expert or student review. Live analysis/chat semantic evaluation remains blocked by absent private `GROQ_API_KEY`; mocked responses are excluded from this table.

Publisher sources inspected on 2026-11-14:

- [Crilly et al. (2025), Rules 1, 3, 6, 7, 10](https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1013259), including the description of its educational ordering.
- [Okabe and Shudo (2020), Section 2, Equations 1, 3 and 12–13](https://www.mdpi.com/2227-7390/8/7/1174).
- [Jiao et al. (2024), introduction reactions, Figure 1 caption and abstract](https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1012118).

### Commands and mechanical results

Ran a Node/tsx script importing the actual `samples`, `PaperSchema`, `AnalysisSchema` and `resolveReference`. Both schemas accepted all three records. The first traversal found 37/37 reference instances. After the evidence corrections below, a fresh recursive traversal of overview, nodes, edges and questions found **39 source-reference instances, all resolving uniquely** against the correct bundled document (AI 12, maths 11, biology 16). These reference 18 distinct segments. There are 18 nodes and 14 edges. Four explicit assertions also checked the corrected references, removed wording and transcription disclosure. This proves matching to the bundled text, not verbatim fidelity to the publisher or semantic correctness. The saved final mechanical output is in `docs/evaluation-results.json`.

### Ten-unit evidence table

Every row is **prepared mode**. Counts below are unique selected segment references, not a scientific score. All text was readable in the publisher HTML; mathematical expressions required plain-text transcription. “Supported” means this assistant found the scoped interpretation consistent with the cited source, subject to the stated limitations.

| Unit / source section | Analyzed coverage and output | Citation matching | Source/meaning comparison | Relationship / playback meaning | Correction and outcome |
|---|---|---|---|---|---|
| 1 · Crilly, Rule 1 | `ai-science-s1–s2`; pipeline starting concepts / overview | 2/2 found | Question framing and data suitability support method choice. | Reading order; no algorithm execution or causal discovery. | Initially missing data evidence on overview; **corrected and rechecked**: s2 is now attached alongside s1. |
| 2 · Crilly, Rule 3 | `ai-science-s3`; existing-work concept | 1/1 found | Reusing relevant methods/software is supported. | Educational transition, not a measured pipeline. | Supported within excerpt; no correction identified. |
| 3 · Crilly, Rule 6 | `ai-science-s4`; baseline concept / quiz | 1/1 found | Baseline comparison supports judging extra complexity. | Teaching sequence only. | Supported; this is advice, not benchmark results. |
| 4 · Crilly, Rule 7 | `ai-science-s5`; controlled-scenario concept | 1/1 found | Synthetic-data tests can vary noise and size. | No real-world performance implied. | Supported; the success limitation is explanatory caution. |
| 5 · Crilly, Rule 10 | `ai-science-s6`; interpretation concept / quiz | 1/1 found | Scientific purpose and generalisation need scrutiny. | Final reading step, not proof of model validity. | Supported within excerpt. |
| 6 · Okabe/Shudo, §2 definition, Eq. 1 | `growth-maths-s1`; argument definition | 1/1 found | Fixed consecutive-term ratio gives the stated geometric form. | Conceptual exposition. | Supported; equation is transcribed, not exact original typography. |
| 7 · Okabe/Shudo, §2 continuous extension, Eq. 3 | `growth-maths-s3`; argument extension | 1/1 found | Extending the exponent to real time is supported. | Not a time-calibrated experiment. | Supported with the app’s positive-ratio limitation. |
| 8 · Okabe/Shudo, §2 proportional change, Eqs. 12–13 | `growth-maths-s6`; derivative concept | 1/1 found | Small-time limit gives proportional-rate equation. | Reading order; no numerical solver/result comparison. | Supported; plain-text notation should retain a transcription label. |
| 9 · Jiao, introduction reactions / Fig. 1 context | `gene-switch-s1–s4`; model process map | 4/4 found | On/off switching, active synthesis, and degradation/dilution are supported model processes. | Four process edges describe model relationships. They do not specify equal durations or a compulsory one-pass sequence. | Initially missing synthesis evidence and caption support for stochastic wording; **corrected and rechecked**: n2 now cites s3, and n1 stochastic wording is removed. |
| 10 · Jiao, abstract fitting / parameter limits | `gene-switch-s5–s6`; study-method and limitation concepts | 2/2 found | Distribution fitting does not make all effective parameters accurate. | Conceptual study/limitation steps; no new molecular pathway. | Supported; these concepts are outside the four-reaction process subgraph. |

### Findings and correction recheck

The two evidence-coverage gaps above were semantic findings despite successful text matching. The implementing agent corrected them in `samples.ts`; the updated references and wording were read and mechanically asserted on 2026-11-14. The table retains the initial failures and the repair outcome. No remaining content correction was identified within this bounded ten-unit comparison. This is not a guarantee for the rest of the papers or future live output. None of the prepared records claims an independent expert review.

The bundled source texts contain deliberate adaptations: equation typography is flattened, citations are omitted in some excerpts, and the Figure 1 caption omits activation/synthesis rate symbols. The relevant retained prose and equations were compared with the publisher versions. The final sample credit now explicitly states that equations/captions are transcribed or shortened, and each sample retains its original publication link. This disclosure was rechecked in all three records. A resolver match to such bundled text cannot validate a transcription.

### Animation meaning acceptance conditions

This review evaluates proposed content and ordering, not a completed Three.js runtime. Schematic focus/highlight progression may follow the stored node order if explicitly labeled educational reading order. It must not depict moving biological material, timed activation, measured rates or experimentally validated dynamics from these excerpts. AI and maths edges are stored as `explanation sequence`. Biology process edges are supported within the model, but sequential playback must not imply every gene follows on → synthesis → decay once in fixed time. The two abstract concepts need clear conceptual treatment outside that process. Renderer playback/picking/fallback must be verified separately in browser tests.

### Known negative results and remaining review

- Real full biology PDF extraction previously exceeded the 80,000-character import cap; selected excerpts remain usable. This is a supported-input limitation, not a successful full-paper import.
- No live-output evaluation is reported here. Add actual generated claims, rejected/missing references and semantic findings only after private provider access works.
- Student tasks and independent scientific review remain pending real participants. No learning improvement, scientific accuracy percentage, or general-paper coverage claim follows from these ten units.

## Runtime follow-up — 2026-11-15
The Three.js runtime now passed playback, picking, source/context, reduced-motion and context-loss checks. Motion is visibly labeled reading focus, not a scientific simulation. Actual live provider integration also passed with synthetic text/PDF inputs; see live-release-results.json. These live tests are separate from the ten-section prepared review above and are not an additional scientific accuracy evaluation.
