# 🧪 অসমীয়াত ৰসায়ন — Chemistry in Assamese

An animated, chapter-by-chapter guide to higher-secondary chemistry (AHSEC Class 11–12), written in Assamese with the
English term in brackets. Installable as a web app and works offline.

**Live site:** https://xudipta.github.io/chemistry-in-assamese/

*Language: the app (navigation, buttons, labels) is in English; the subject content is in Assamese by default, and a switch in the header (অসমীয়া / English) shows chapters that have an English version.*

## Status
| Class | Chapter | Status |
|---|---|---|
| 11 | 2 · পৰমাণুৰ গঠন (Structure of Atom) | ✅ rebuilt to follow the Assamese book: 8 sections, 12 animations, 20-question quiz; Assamese + English (Part I) |
| 11 | 1 · ৰসায়নবিজ্ঞানৰ কিছুমান প্ৰাথমিক ধাৰণা (Some Basic Concepts of Chemistry) | ✅ 9 sections, 9 animations, 15-question quiz; Assamese + English (Part I) |
| 11 | 3 · মৌলবোৰৰ শ্ৰেণীবিভাজন আৰু পৰ্যায়গত ধৰ্ম (Classification of Elements and Periodicity in Properties) | ✅ 9 sections, 10 animations, 20-question quiz; Assamese + English (Part I) |
| 11 | 4 · ৰাসায়নিক বান্ধনি আৰু আণৱিক গঠন (Chemical Bonding and Molecular Structure) | ✅ 10 sections, 10 animations, 20-question quiz; Assamese + English (Part I) |
| 11 | 5 · তাপগতি বিজ্ঞান (Thermodynamics) | ✅ 8 sections, 10 animations, 20-question quiz; Assamese + English (Part I) |
| 11 | 6 · সাম্য (Equilibrium) | ✅ 11 sections, 12 animations, 22-question quiz; Assamese + English (Part I) |
| 11 | 8 · ৰেডক্স বিক্ৰিয়া (Redox Reactions) | ✅ 10 sections, 11 animations, 22-question quiz; Assamese + English (Part II) |
| 11 | 9 · হাইড্ৰ'জেন (Hydrogen) | ✅ 10 sections, 12 animations, 22-question quiz; Assamese + English (Part II) |
| 11 | 10 · s- গোষ্ঠীৰ মৌলসমূহ (The s-Block Elements) | ✅ 11 sections, 11 animations, 22-question quiz; Assamese + English (Part II) |
| 11 | 11 · p-গোষ্ঠীৰ মৌলসমূহ (The p-Block Elements) | ✅ 10 sections, 12 animations, 22-question quiz; Assamese + English (Part II) |
| 11 | 12 · জৈৱ ৰসায়ন- কিছুমান মূলনীতি আৰু কৌশল (Organic Chemistry: Some Basic Principles and Techniques) | ✅ 16 sections, 14 animations, 22-question quiz; Assamese + English (Part II) |
| 11 | 13 · হাইড্ৰ'কাৰ্বন (Hydrocarbons) | ✅ 14 sections, 14 animations, 22-question quiz; Assamese + English (Part II) |
| 11 | 14 · পৰিৱেশ ৰসায়ন (Environmental Chemistry) | ✅ 14 sections, 12 animations, 20-question quiz; Assamese + English (Part II) |
| 11 | 8–14 (Part II) | listed as "Coming soon". Chapter list now checked against the Assamese book (Part I = chapters 1–6, Part II = chapters 8–14; the book has no chapter 7 and no States of Matter) |
| 12 | 1 · দ্ৰৱ (Solutions) | ✅ 7 sections, 9 animations, 12-question quiz; terminology checked against the Assamese textbook; **also available in English** |
| 12 | 2 · বিদ্যুৎৰসায়নবিজ্ঞান (Electrochemistry) | ✅ 8 sections, 10 animations, 14-question quiz; **also available in English** |
| 12 | 3 · ৰাসায়নিক গতিবিজ্ঞান (Chemical Kinetics) | ✅ 5 sections, 10 animations, 14-question quiz; **also available in English** |
| 12 | 4 · d- আৰু f- গোষ্ঠীৰ মৌল (d- and f-Block Elements) | ✅ 6 sections, 8 animations, 14-question quiz; **also available in English** |
| 12 | 5 · সমন্বয়ী যৌগ (Coordination Compounds) | ✅ 7 sections, 8 animations, 15-question quiz — completes Part I; **also available in English** |
| 12 | 6 · হেল'এলকেন আৰু হেল'এৰিন (Haloalkanes and Haloarenes) | ✅ 7 sections, 6 animations, 14-question quiz; Assamese + English (Part II) |
| 12 | 7 · এলকহল, ফিনল আৰু ইথাৰ (Alcohols, Phenols and Ethers) | ✅ 8 sections, 7 animations, 14-question quiz; Assamese + English (Part II) |
| 12 | 8 · এলডিহাইড, কিট'ন আৰু কাৰ্বক্সিলিক এছিড (Aldehydes, Ketones and Carboxylic Acids) | ✅ 9 sections, 7 animations, 14-question quiz, Assamese + English |
| 12 | 9 · এমাইন (Amines) | ✅ 8 sections, 6 animations, 18-question quiz, Assamese + English |
| 12 | 10 · জীৱঅণু (Biomolecules) | ✅ 9 sections, 7 animations, 19-question quiz, Assamese + English |

The Assamese text is a first draft and still needs review by a chemistry teacher.

## Features
- Language switch (default Assamese): chapters with an English version (`chapter.en.json`, `quiz.en.json`, `"langs"` in the catalog) show it; others show the Assamese text with a notice. See docs/ADDING_A_CHAPTER.md
- Chapter pages built from JSON: goals, sections, tables, formula boxes, tips, glossary tooltips, summary, quiz
- Interactive animations (plain SVG/canvas): atom builder, α-scattering, Bohr jumps and photons, quantum-number explorer,
  rotatable 3-D orbitals, step-by-step electron filling (Aufbau, Pauli, Hund, Cr/Cu exceptions)
- Progress (chapters done, quiz scores) saved in the browser
- Light/dark theme, mobile first, respects "reduce motion"
- Installable and offline (manifest + service worker, network-first)
- Self-hosted Noto Sans Bengali font (SIL OFL), so Assamese renders the same everywhere

## Run locally
No build step:

```sh
python3 -m http.server 8000   # then open http://localhost:8000
node tools/validate.js        # check all content before pushing
```

## Deployment
`.github/workflows/pages.yml` validates the content and deploys to GitHub Pages on every push to **`main`**.
One-time setup: **Settings → Pages → Source: GitHub Actions**.

## Structure
```
index.html, chapter.html     home (class tabs + chapter grid) and the single chapter template
manifest.webmanifest, sw.js  installable + offline (bump VERSION in sw.js after big changes)
assets/css/base.css          styles (light/dark)
assets/js/core/              app.js (theme, progress), home.js, chapter.js (renderer)
assets/js/anim/              engine.js (animation kit), elements.js (elements 1–36)
assets/fonts/                Noto Sans Bengali (woff2) + licence
content/catalog.json         all classes and chapters, and which are ready
content/class-1X/chNN-…/     chapter.json, quiz.json, anim.js (each chapter's own animations)
tools/                       validate.js (content checks), make-icons.js (PNG icons, needs playwright)
docs/ADDING_A_CHAPTER.md     step-by-step guide for new chapters
```

## Content and copyright
Explanations are written from scratch for this project; the textbooks are used only as the syllabus reference.
Do not paste textbook text or figures into the content files. This is an unofficial educational project and is not
affiliated with AHSEC or SCERT Assam.
