## Unreleased

### Tier Maker 0.3.0-beta.1

- Every tier list keeps its own placements, so an item can sit in a different tier in each list.
- Tiers no longer carry rating ranges. A rating now comes from the item's position in every list it is on, weighted by list size.
- Card badges show overall standing across all lists, with a per-list breakdown on click.
- Migration: the shared ranking becomes **All** and is copied into each saved list (trimmed to the list's filters on first open). The old database is saved as `tier-maker.sqlite3.v1-backup`; earlier versions can't read the upgraded one.
- The scene page's rank links and tier picker now appear when another plugin adds tabs to that page.

Initial release
