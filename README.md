# Knowledge Base Copilot

A local literal excerpt demo for human review of public or fictional article snippets.

**Live app:** https://ziontechgroup.com/knowledge-base-copilot/

## What the demo provides
- Literal matching and display of an excerpt from the original best article.
- An illustrative match score, not confidence or evidence.
- No generated answers, citation validation, live knowledge-base access, Slack/Teams integration or hallucination guarantee.

## Zion App Network
Part of the [Zion App Network](https://ziontechgroup.com/apps/).
Related apps: [RAG Forge](https://github.com/Zion-support/rag-forge) · [Knowledge Gap Finder](https://github.com/Zion-support/knowledge-gap-finder) · [Support Copilot](https://github.com/Zion-support/zion-ai-support-copilot) · [Docs Doctor](https://github.com/Zion-support/zion-ai-docs-doctor)

© 2026 Zion Tech Group
## Local literal excerpt demo

EN, PT-BR, ES, FR and DE are native editions. The browser matches literal query words, shows no more than the first 300 characters from the same original best article, and applies the original first-tie and capped match-score behavior. Terms over three characters count by case-insensitive substring, including repeated query terms. The fictional query ‘plan’ matches ‘planet’ and scores 70%, while repeating it four times can reach 95% with no new evidence. A match may be beyond the displayed first 300 characters. Check the complete original manually. The score is not confidence; the page does not create answers, validate citations, or read your knowledge base. Use only fictional or public snippets. No app storage, submission or remote API. Regenerate with `node scripts/build.mjs`; verify with `node scripts/build.mjs --check`.

## Review recurring support topics

A missing literal match is not proof of a gap. A person must confirm the gap before drafting another article. The separate Knowledge Gap Finder compares generic recurring support topics with coverage confirmed by your team. No snippets, questions or results are transferred between apps.

[English](https://ziontechgroup.com/knowledge-gap-finder/) · [Português (Brasil)](https://ziontechgroup.com/knowledge-gap-finder/pt/) · [Español](https://ziontechgroup.com/knowledge-gap-finder/es/) · [Français](https://ziontechgroup.com/knowledge-gap-finder/fr/) · [Deutsch](https://ziontechgroup.com/knowledge-gap-finder/de/)
