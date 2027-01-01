# Decisions

Short records of choices that shape the site. Newest first. Format:
date, decision, why, what would change it.

## 2027-01-01: Whisper pen sound, chosen by audition

The raw recording excerpt sounded too rough. Three smoother variants
were made from the same CC0 source and auditioned; the owner picked
variant 3, whisper: quieter, airier, slower envelope. Sound choices
get auditioned, not guessed.

## 2026-12-31: Docs in the repo, no GitHub Wiki

Documentation lives in `docs/`, versioned and reviewed with code.
A wiki sits outside version control and goes stale. This is the
standing pattern for every repo going forward.

## 2026-12-31: Project pages are documentation, all-projects is editorial

Detail pages use a docs layout (left rail, contents rail, meta table)
because projects deserve depth. The all-projects page uses a
vincent.build-style editorial column (large visual, stack line, title,
summary, hairline) because a list should scan fast. No top bar on
desktop; name and role live in the left rail. Mobile gets a hamburger.

## 2026-12-31: Pinned items own the homepage

Homepage shows pinned projects and posts only, controlled by one
frontmatter flag per item. Default off, so nothing lands on the
homepage by accident. CI verifies the boundary both ways.

## 2026-12-31: Real pen recording over generated sound

The signature replay sound is a real CC0 pen-on-paper recording
trimmed to exactly the writing duration, preloaded and decoded before
the click so sound and strokes start in the same tick. Generated
noise sounded inaccurate and lagged. Sound only after a click or key
press; browsers block load audio and autoplay would be a gimmick.

## 2026-12-29: No CMS, no analytics cookies, no contact form

Files in git are the CMS. Email link only, so there is no form data
to protect and no consent banner to maintain.

## 2026-12-29: Projects before Writing on the homepage

Proof first, depth second. Revisit if writing becomes the main draw.

## 2026-12-29: Domain at Cloudflare, auto-renew off

`zoraizawan.com` registered at Cloudflare Registrar. Auto-renew is
intentionally off by owner decision; domain expires 2027-12-29 and
must be renewed before then.
