# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People writing personal reflections and trusted readers invited to read shared entries. The existing PRD describes reflective writers and their close friends or family.

## Product Purpose

Jurnalku helps people write, revisit, and intentionally share a personal journal. New entries are private by default. Success means a person can write comfortably, understand who can read an entry, and find earlier writing.

The journal is presented as a yearly book: one year is one book. The current year lies open on a desk in a 3D room, earlier years stand on a shelf, and a note shows what was written around the same date last year.

## Operating Context

The user confirmed equal attention to phone and laptop use. Primary workflows are writing and editing entries in the book, turning pages, browsing by month or calendar, searching, inviting readers, and managing profile settings.

The 3D room is not required. A plain list (Daftar biasa) offers the same reading and writing. It opens by itself when 3D is unavailable and can be chosen as the start view.

## Capabilities and Constraints

Built with Next.js, React, Better Auth, Drizzle, Tailwind, and three.js. Writing uses the book's own editor, because the text must sit in the same place on the 3D page and in the editor. Formatting from the earlier editor (large headings, code, rules, nested lists) is kept intact when an old entry is opened and edited.

Sharing is directional: an invitation permits the recipient to read the inviter's unlocked entries; it does not grant reciprocal access. Do not advertise end-to-end encryption, anonymous operation, guaranteed data deletion, or individually selected recipients per entry.

## Brand Commitments

Keep the name Jurnalku and Indonesian interface language. Preserve private-by-default behavior and explicit sharing controls.

## Evidence on Hand

The product requirements are in prd.md. Existing routes and components are the source of implemented capabilities. No testimonials, audience totals, subscriptions, or commercial claims have been supplied.

## Product Principles

- Put writing and reading ahead of engagement metrics.
- Make privacy status explicit and accurate.
- Keep navigation understandable on small and large screens.
- Distinguish loading, empty, saved, and failed states.
- Never lose writing: keep a draft on the device first, and show "Tersimpan" only after the account has it.
- The first view must read as a journaling app.
