# PaperAlive

[![PaperAlive landing page with its serif wordmark on a blue, violet, and peach background](docs/readme/hero.png)](https://paperalive.vercel.app/)

**An interactive reading room for research papers.** Upload a PDF, follow an idea through a diagram, and open the passage behind it. When a sentence gets dense, highlight it and ask for an explanation alongside the original.

**[Open PaperAlive](https://paperalive.vercel.app/)** · **[Watch the three-minute demo](https://youtu.be/Q2FwtuYdeSw)** · **[Upload a PDF](https://paperalive.vercel.app/#import/pdf)**

## Inside the reading room

### Follow an idea through the paper

In the AI and science lesson, start at **Frame the question** and follow the arrow to **Understand the data**. The connection raises a practical question: which measurements would actually help answer yours? Select a concept in the **Visual atlas** to explore its role, then use the sidebar to open the relevant section.

![Visual atlas for the AI and science lesson, connecting six stages from framing a question to evaluating the scientific result](docs/readme/visual-atlas.png)

### Try the idea on a concrete example

Open **Frame your scientific question** in **Section studio**. The river illustration lets you switch between **Channel**, **Stations**, and **Estimate**. Each view asks something different of the same landscape. Locating a river bend and deciding where to take measurements call for different evidence.

![Section studio showing a river winding through a contour map, with selectable channel, station, and estimate labels](docs/readme/river-study.png)

### Check your reading against the source

In **Original paper**, choose **Select text to explain**, highlight a passage, and read the assistant’s response beside it. For practice, open **Paper assistant → Check yourself**. Choose an answer to see feedback and inspect the supporting text.

## Choose a starting point

| Prepared lesson | Something to try |
| --- | --- |
| [A thoughtful path into AI](https://paperalive.vercel.app/#paper/ai-science) | Trace how a scientific question shapes the choice of data, method, and baseline. |
| [From a ratio to a rate](https://paperalive.vercel.app/#paper/growth-maths) | Predict where four doublings will land, then change the growth ratio and inspect the curve. |
| [The gene that switches](https://paperalive.vercel.app/#paper/gene-switch) | Explore the active and inactive states of a gene in the telegraph model. |

**Bring your own paper.** Upload a text-based PDF or paste a passage. Review the extracted text, then open the atlas or an individual section. Uploaded diagrams use selected excerpts. The river illustration and the growth experiment belong to their prepared lessons.

## How it works

1. **Extract.** PDF.js reads text from the document. PaperAlive groups it by section and assigns each passage an ID so the reader can find it again.
2. **Explain.** The Node.js backend sends selected passages to Groq. Zod validates the structured response, and PaperAlive checks quoted text against the referenced passages. Readers can inspect the match and judge the interpretation themselves.
3. **Explore.** Next.js and React display the reading room. React Flow renders concept maps, and Three.js powers animated illustrations. The frontend runs on Vercel and the backend runs on Render.

## Run locally

Use Node.js 22.13 or later. From the repository root, run:

```sh
npm ci
npm run dev
```

Open the address printed by Next.js. The prepared lessons work without an API key. To enable live analysis and chat, copy `.env.example` to `.env.local`, set `GROQ_API_KEY`, and restart the server. The default model is `openai/gpt-oss-120b`. Use `GROQ_MODEL` to override it on the server.

<details>
<summary><strong>Checks and production build</strong></summary>

```sh
npm run typecheck
npm test
npm run build
npm start
```

The test suite covers PDF extraction, passage references, graph validation, and provider failures. Browser checks and scientific review notes are documented in [release checks](docs/release-checks.md) and [evaluation](docs/evaluation.md).

</details>

<details>
<summary><strong>Upload limits and privacy</strong></summary>

PDF imports support up to 10 MB, 40 pages, and 300,000 extracted characters. Scan-only pages need OCR before import. Check the preview for multi-column reading order and equations. Figures embedded in uploads are available in the original PDF viewer.

Files go to the backend for extraction. Live analysis sends selected text to Groq, and chat includes relevant passages and up to four prior exchanges. Imports, edits, and conversation stay in browser session memory and clear on refresh.

</details>

<details>
<summary><strong>Sample papers and attribution</strong></summary>

The lessons cover selected excerpts. Some mathematical notation is transcribed to plain text. The [sample manifest](src/lib/samples.ts) records coverage, references, and review status. Independent scientific review is pending.

- Crilly et al. (2025), *Ten simple rules for navigating AI in science*. Selected material from Rules 1, 3, 6, 7, and 10. CC BY. [Original publication](https://doi.org/10.1371/journal.pcbi.1013259)
- Okabe and Shudo (2020), *A Mathematical Model of Epidemics—A Tutorial for Students*. The growth lesson uses Section 2. CC BY 4.0. [Original publication](https://doi.org/10.3390/math8071174)
- Jiao et al. (2024), *What can we learn when fitting a simple telegraph model to a complex gene expression model?* Selected material from the abstract, introduction, and a figure caption. CC BY. [Original publication](https://doi.org/10.1371/journal.pcbi.1012118)

React Flow core and Three.js use the MIT license. Font packages include their licenses. The prism shader derives from the supplied visual reference.

</details>
