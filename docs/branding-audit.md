# EVENTS BY SOMIA branding audit

19 December 2026 · Baseline b34a247

## Website

Corrected the missing A on rental confirmation and in the HTML and PDF agreement. Standardized display casing in navigation labels, home, footer, about, gallery, FAQ, terms, privacy, photography credits and metadata. The enquiry relay has a generic subject and no branded customer email template. No form logic changed.

Canonical, social and sitemap URLs use the www host reached by the production domain’s redirect. The legacy PDF address remains a compatibility rewrite. See the [draft checklist](rental-agreement-checklist.md) for the checksum and pending registered legal name.

## Data

The public read covered 34 content sections, 7 settings, 6 categories, 10 celebrations, 49 gallery images and 42 products. The [migration](../supabase/migrations/20261219000000_public_brand.sql) changes casing in 11 fields across homepage introduction and footer, about, gallery, FAQ, terms and business_name. The management API denied the SQL preflight with HTTP 403. No remote writes were performed. The website uses local copy for those sections.

PostgreSQL 16 seed replay verified six changed sections and one setting, zero unexpected content differences, and successful repeat execution. Existing migrations retain historical values. The generator and verifier expect the updated display name.

## Validation and remaining references

- Production build passed with the existing bundle size warning. Local browser checks passed for 26 sitemap routes, canonical links, social titles, structured names, 18 draft sections and PDF checksum.
- The unchanged frontend suite passed on rerun across 12 header widths, 18 cart cases and 28 routes. The first run missed the 1920px animation deadline.
- The strict rental and database checks encounter pre-existing external images for seating:chowki and linens:brocade-runners. With only those two storage URL exceptions in a temporary test copy, all 42 images decoded on cart, quote and confirmation. Validation, mocked submission, payload, confirmation, retry and layout checks passed. No customer requests were sent.
- The repository and directory names, deployment evidence, legacy PDF rewrite, historical seed, previous reports, development logs and internal documentation retain technical or historical naming. Application storage keys, public contact addresses and infrastructure identifiers are unchanged.
