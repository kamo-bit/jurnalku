---
version: 1
slug: "src-components-dashboard-dashboardclient-tsx"
primary_target: "src/components/dashboard/DashboardClient.tsx"
related_targets: ["src/components/layout/AppShell.tsx","src/components/editor/JournalEditor.tsx","src/app/page.tsx"]
---

# Jurnalku UI revamp

Mode: Operate for authenticated routes; Read for journal details; Persuade for the landing page.
Scope: application shell, dashboard, editor, entry reader, friendship UI, settings, authentication, shared primitives, and landing page. Existing product facts and directional sharing remain intact. Balanced phone and laptop usability, code-led implementation, and Jernih were explicitly chosen by the user.

## Direction contract

THESIS: A legible personal writing workspace where the journal leads and every action is easy to locate. Replace floating glass cards and generic feature tiles with a clear work area and aligned journal rows.

OWN-WORLD: Off-white outer shell, white content, graphite text, soft neutral borders, and a restrained forest-green action and selection color. DM Sans carries the entire interface. Controls have quiet 10px corners and generous touch targets; content surfaces use 14px corners.

STORY: The writer sees recent entries, understands their privacy status, finds a date or phrase, and starts writing. A reader understands that access is intentional and directional.

FIRST VIEWPORT: A 224px navigation rail at desktop, main heading with one writing action, search and timeline/calendar controls directly over dated journal rows, and a compact calendar beside the list when space permits. On phones, a compact header and bottom navigation frame a single column. Signature interaction: selecting a calendar day explicitly scopes the journal list and presents a removable date selection. Loading, empty, failed, and saved states retain the layout. Motion is limited to 160–200ms state transitions; reduced-motion disables ornamental movement.

FORM: User selected the competitive monochrome product-design challenger, source digital-design-canon-monochrome-product-marketing, under seed 9b74fda0. The underlying grounded list was contemporary literary quarterly, gallery catalogue, transit wayfinding, art-house cinema programme, botanical herbarium, Indonesian woven textile grid, and dawn city windows. The selected world lends only type, palette, density, and the date-selection interaction; navigation remains standard web UI. No page comp or shipping raster is required on this code-led path.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
