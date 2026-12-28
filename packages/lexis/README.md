# @oscaner-skills/lexis

[English](README.md) | [中文](README.zh-CN.md)

## What this is

Lexis is an installable plugin for AI coding harnesses (Claude Code and Pi) that carries a reader-oriented prose rulebook, a polishing workflow, and genre layers for argumentative essays, explanatory writing, short-form copy, narrative nonfiction, literary prose and the personal essay, academic papers, theses and review articles, and practical writing — official documents, transaction documents and work letters or emails. The rules cover paragraphs and transitions, connectives, reference and terms, and punctuation, with English and Chinese guidance kept distinct where the two traditions differ.

## Skills

| Skill | Description |
|---|---|
| `lexis-style` | The prose rulebook: the four rule groups, their reasons and sources, the disciplines, and the failure modes |
| `lexis-polish` | The prose polishing workflow: diagnose a passage, name the seam, and revise against the rulebook |
| `lexis-argument` | The argumentative essay layer: plan or audit thesis, skeleton, evidence, rebuttal, fallacies, register and closure, with a named review gate before polishing |
| `lexis-exposition` | The explanatory writing layer: plan or audit focus, grounding, structure, evidence, terminology, register and closure for explanatory pieces, with a named review gate before polishing |
| `lexis-copy` | The short-form copy layer: plan, draft or audit platform copy — brief, hook, message, format, proof, voice and call to action — with platform guides, language conventions and a named review gate before polishing |
| `lexis-narrative` | The narrative nonfiction layer: plan, draft or audit personal narrative, memoir fragments, people stories and narrative nonfiction — focus, sequence, scene, tension, voice and reflection — with language conventions and a named review gate before polishing |
| `lexis-literary` | The prose and personal essay layer: plan, draft or audit the literary layer of personal essays, reflective and lyric prose, prose sketches and literary nonfiction — focus, material, shape, voice, texture and closure — with language conventions and a named review gate before polishing |
| `lexis-paper` | The academic paper layer: plan, draft or audit academic papers, theses, dissertations and review articles — focus, evidence, argument, shape, voice and closure — with language conventions and a named review gate before polishing |
| `lexis-practical` | The practical writing layer: plan, draft or audit official documents, transaction documents and work letters or emails — situation, reader, material, structure, register and closure — with language conventions and a named review gate before polishing |

Migration note: the former essay-family skill name is retired and no longer available; use `lexis-argument` instead.

## Installation

Install the declared upstream package `mattpocock-skills` first, then install Lexis with the commands for your harness.

```bash
# Claude Code — mattpocock-skills, then lexis
claude plugin marketplace add mattpocock/skills
claude plugin install mattpocock-skills@mattpocock
claude plugin marketplace add oscaner/skills
claude plugin install lexis@oscaner-skills

# Pi — mattpocock-skills, then lexis
pi install git:github.com/mattpocock/skills
pi install npm:@oscaner-skills/lexis
```

| Package | Claude Code | Pi |
|---|---|---|
| mattpocock-skills | `claude plugin marketplace add mattpocock/skills；claude plugin install mattpocock-skills@mattpocock` | `pi install git:github.com/mattpocock/skills` |
| lexis | `claude plugin marketplace add oscaner/skills；claude plugin install lexis@oscaner-skills` | `pi install npm:@oscaner-skills/lexis` |

Run the commands in one cell one at a time; the separator is only for display. `mattpocock-skills` is a declared upstream dependency and comes before Lexis in the installation order.

Even when installed, the upstream drafting skills `writing-fragments`, `writing-shape` and `writing-beats` are not triggered automatically by the model. At the drafting stage the user runs each one manually (`/skill:<name>` in Pi, `/mattpocock-skills:<name>` in Claude Code) and then continues.

## License

MIT
