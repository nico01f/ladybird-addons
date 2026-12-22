# ADR-0005: Scanner flow and triage policy

Status: accepted
Date: 2026-12-22

## Context

NVIDIA publishes a scanner flow for AI agent skills (SkillSpector, https://docs.nvidia.com/skills/scanning-agent-skills)
that checks a package before installation: static analysis, optional model-assisted semantic analysis, machine-readable
output (JSON, Markdown, SARIF), a triage table that maps findings to publish decisions, and a rule that a clean report
is not the goal if declared purpose, permissions and code disagree. Browser extensions have the same shape of risk:
the package declares permissions and a purpose, then ships code.

## Decision

`scanner/` follows that flow for browser extensions:

1. Static checks run with no credentials and never execute package code.
2. Semantic analysis is optional, uses any OpenAI-compatible chat completions endpoint through
   `SCANNER_LLM_API_KEY`, `SCANNER_LLM_MODEL`, `SCANNER_LLM_BASE_URL`, and is skipped honestly (`skipped_no_provider`)
   when unset or when `--no-llm` is passed.
3. Reports are emitted as terminal, JSON, Markdown and SARIF. CI uploads JSON, Markdown and SARIF as artifacts and
   writes the summary to the workflow step summary.
4. Triage mapping: critical or high findings and invalid signatures produce `UNSAFE` and block; medium findings produce
   `REVIEW` and require moderator judgment; low and info findings produce `SAFE` but still require approval.
5. The gate runner `scanner/scan-pr.mjs` binds packages to the submission hash and to the registry hash, and blocks on
   any gate error or `UNSAFE` verdict.

## Consequences

- The scanner stays dependency-light (yauzl, yaml, zod) and reviewable in one sitting.
- CI needs no model credentials to enforce the gates; semantic findings only appear when a reviewer configures them.
- Heuristic signatures and patterns will produce false positives and false negatives; human review is mandatory and
  documented as the limit.

## Alternatives considered

- Only `addons-linter`: Firefox-specific rules do not know Ladybird 2026.51.x incompatibilities and cannot check our
  registry or hash chain.
- Run extension code in a sandbox: heavier, needs infrastructure and still cannot prove safety.

## Exceptions and fallback

If the semantic provider is unavailable, the report says `error` with the HTTP status and the verdict stays based on
static checks. Tests mock the provider so CI never depends on it.
