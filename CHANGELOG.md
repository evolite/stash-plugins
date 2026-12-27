## Unreleased

### Tier Maker 0.3.0-beta.1

- Every tier list keeps its own placements, so an item can sit in a different tier in each list.
- Each tier keeps its own rating band, which you can edit; adding or removing a tier only moves the bands beside it. A rating now comes from the tier and position in every list an item is on, weighted by list size.
- Dialogs, buttons, form controls and save messages use Stash's own parts.
- Review ratings: the list or tier you open it from is what gets written, unrated items can be filled on their own, and the highest proposed ratings come first.
- A scene, performer or studio page offers only the tier lists whose filters match it.
- "All" is calculated from your tier lists and can only be viewed; review ratings there to apply everything. A ranking made on "All" before moves to a list called General.
- Card badges show overall standing across all lists, with a per-list breakdown on click.
- Migration: the shared ranking becomes **All** and is copied into each saved list (trimmed to the list's filters on first open). The old database is saved as `tier-maker.sqlite3.v1-backup`; earlier versions can't read the upgraded one.
- The scene page's rank links and tier picker now appear when another plugin adds tabs to that page.

Initial release
