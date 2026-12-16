# BUGS

Running record of discovered bugs, hallucinated implementations, regressions, edge cases, and resolutions. Each entry: date, what happened, how it was found, what worked, status.

## Format

**[STATUS] YYYY-MM-DD — bug title**
- What happened: ...
- How found: ...
- What worked: ...
- Status: open / fixed / wontfix

## [RESOLVED] 2026-12-16 — Plan MD corrupted by PowerShell Set-Content
- What happened: an attempted shell-based edit to the assignment plan MD (path-line rewrite) corrupted the file's UTF-8 encoding (mojibake + BOM).
- How found: the Read tool surfaced `�` characters after the sed-via-PowerShell edit.
- What worked: `Remove-Item` + clean re-write with the Write tool, using the exact content from before with the two corrected work-path lines.
- Status: fixed. Lesson: use the Write/edit tools, not native shell content commands, for files with non-ASCII content.

## Entries (Day 1 → 6)

_None yet._
