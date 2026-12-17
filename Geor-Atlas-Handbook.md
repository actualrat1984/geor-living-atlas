# Living Atlas • Engineering supplement

Read README.md first. It covers the current private edition. The v3 material below describes the inherited geography and its build pipeline. Current elevation rules and the supplement take precedence where v3 behavior differs.

| Component | Responsibility |
| --- | --- |
| app/atlas.js | Original camera, hit grid, deep geometry and v1 nation records |
| app/desk.js | Layer projection, drawing order, marker hit boxes and view navigation |
| src/library.py | Vault compilation, backlinks, adjacency, history and living register |
| app/reader.js | Reader, thematic filters, location anchors and evidence links |
| app/revise.js | Revision chains, point editing, geometry tests and ownership history |
| app/checks.js | Evidence checks, review queue, deadline calculations and structured report |
| tests/workshop.cjs | Offline browser coverage of v6 controls, downloads and reimport |
| app/editor.js | Date-scoped draft journal, geometry checks and shared node edits |
| app/settlements.js | Plot IDs, road graph, coordinate transforms, routing and hit testing |
| app/properties.js | Landscape, streets, gardens, roof and room rendering |
| app/promenade.js | Site index, saved observations, room selection and walk playback |
| tests/grimmel.cjs | Connectedness, geometry, browser interactions, file transfers and mobile layout |
| tests/walk-motion.cjs | Animated zoom, walking and arrival in Chromium |
| app/survey.js | Reversible local Grimmel study in printed kilometres |
| app/network.js | Source ledger, restrictions, traveler profiles, route selection, progress and validation |
| app/exchange.js | Network drawing, travel desk, goods directory, costs and saved plan comparisons |
| tests/transport.cjs | Offline end-to-end browser checks for 8.0 |
| app/journeys.js | Route graph, blocked lanes, reference distances and ruler |
| app/itineraries.js | Reviewed book journeys, validation, storage, year queries and reports |
| app/traveler.js | Playhead, moving marker, date lookup, itinerary and profile controls |
| app/journeyeditor.js | Private stop editor, companions, copies and ordering |
| tests/character.cjs | Journey creation, corrections, backup, trace and phone checks |
| tests/character-motion.cjs | Animated camera, seam route, event copies and historical return |
| app/eras.js | Age boundaries, evidence index, comparison ranges and reports |
| app/pastmap.js | Paired map rendering and date-specific point inspection |
| app/historydesk.js | Historical atlas controls, playback, filters and bookmark validation |
| app/lifeatlas.js | Dated profile references, regional event markers and private pins |
| tests/history.cjs | Offline historical atlas flows including restoration |
| app/chronicle.js | Timeline, personal events and event markers |
| app/people.js | Profile index, household charts, biographical passages, map links and relationship paths |
| app/shelf.js | Source-specific link review and local reading list |
| app/council.js | Shared nation records, imperial status, topic intersections and reference directions |
| app/sky.js | Solar time, globe projection, observer controls and bookmark validation |
| app/globe.js | Interactive globe, map lettering, ring shadows, satellites and distant planets |
| app/cosmos.js | Moon relationships and A256 orbital model |
| tests/living.cjs | DOM and canvas integration tests on the packed HTML |

The base dataset has 276 places including Baoth. The living register adds elevation, rank, article ID and neighbors. The packed copy contains 1,676 private articles. The 372 original label coordinates are in compiled/labels.json. Of these 234 have candidate single-title matches outside the mapped place records. Two additional regional approximations were considered at runtime. Complete Timeline supplies 75 dated rows and 14 entries with other date labels.

## 10.0 character geography

The five curated sequences preserve narrative order. Review each source passage and regional anchor after a book refresh. Labels for Lyrical Forest, Dragonreach and Northaxeland are approximate. Shuttil uses its later region, and Baoth its island landmark. Tino's endpoints locate the regions at either end of the crossing. Nethra's dates remain open. Her two stops are narrative evidence only.

A marker follows a succession of straight segments on the wrapped 597 reference map. The fractional playhead gives every leg 4.2 seconds at normal speed. Interpolation takes the short way across the longitude seam. The clock does not advance between stops. Entering or leaving the desk stops playback. Camera follow is optional. A shared map point may represent several stops, which remain individually accessible in the stop list.

The location query accepts an integer year between −15000 and 610. It returns dated regional facts, dated stops, explicitly named companions and optionally private pins. Date intervals include both ends. Neither an affiliation nor an undated reference asserts presence. A year can include several locations. A marker identifies a region or user pin for an event. No position persists through gaps by default.

Full backups accept an optional itineraries array. Missing arrays default to empty for older files. The storage key is geor.atlas.itineraries.1. Every journey has a unique ID, stable article UID, title and one to 128 stops. Both dates are null for undated stops. Companions use distinct profile UIDs. Check for invalid links, date order, coordinate bounds and unknown fields before merging. Private paths use detached copies and support both merge policies. The geor-character-journey-1 export describes one sequence for reading. Transfer editable journeys through a full backup.

Run npm test and the Playwright scripts tests/character.cjs and tests/character-motion.cjs. Exercise Julian's return to Baoth, companion changes, personal pins across Year 0, the longitude seam, history filters, backup round trips and phone-sized layouts. Also run the eight earlier browser scripts. A single-file repack requires only Python and the included snapshot.

## 9.0 historical atlas

The flat historical atlas and the globe share the clock. The globe remains a reference globe. Only the historical atlas evaluates a second year. The legacy timeline and point history use the existing reference map.

Each historical pane clips a common camera and translates the world by one quarter of the viewport in comparison mode. Apply the inverse offset to clicks and zoom anchors. Construct vertex corrections against the frozen survey for each date. Leave the original survey, source book and base affiliations intact. Journal ranges include both ends and use current revisions. The change list covers the interval after the earlier endpoint through the later endpoint. Reverse the list for reverse comparisons.

Review all 34 source names and the 12 age starts on a book refresh. The new age takes effect on a shared year. Negatives represent BGD. The conflict between 421 BGD and approximately 420 BGD is intentional. Before the uplift the island footprint is ground in Orion. The sky layer has no Ethimas territory then. Later sky outlines indicate the contemporary footprint only. Unlike Ethimas, Azurian has no verified surface assignment.

**Profile maps.** Follow a profile uses existing reviewed dated facts and personal entries. The regional locator table deliberately limits places. A reference to a person in a timeline entry creates a date but supplies no coordinate for that person. The territory is a locator even when the source describes an event in it. Use a separate private pin for a precise proposal. The map draws no interpolated journeys. Profile steps use the distinct start and end years of enabled entries. Hiding private entries removes their pins and dates from this sequence.

**Storage.** Saved views may carry a past object with a nullable left year, selected event key, optional stable profile UID, projection, filters, playback steps and rail state. The main bookmark holds the right year and camera. Restore starts paused. Legacy views can omit this object. The geor-history-1 report is a readable snapshot. Only the full backup transfers saved views. No native map or vault rebuild is required for an offline repack.

Run `npm test` and then `node tests/history.cjs` with Playwright and Chromium. Also run the browser, workshop, grimmel, walk-motion, transport, globe and owners scripts in tests. Check the two panes on a narrow viewport and verify **Save historical view** through a fresh backup import.

## 8.0 transportation and trade

The Trade Routes table contains 23 measured pairs, including five closed pairs. The 18 usable pairs feed links8 alongside Basilica Road, the Grimmel study, the Sky Elevator, Kutten Ice-Road and Vennerian Channel. The separate closures table includes two additional no-go pairs from the prose. Sister, Lung and Alborric lack regular external service. Demon's Horn is a distinct terminal. No measured connection to the Demon Continent reference pin is assumed. Review the Trade Routes table and road articles whenever recompiling the book. Commodity rows are parsed from the goods table. Preserve wiki aliases containing a vertical bar. Use the full Systems/Roads path for the Vennerian Channel engineering note.

route8 minimizes positive distances or travel days on permitted links. Distance ranges use midpoints and retain both bounds. Transfer delay applies once between consecutive links. The lift connects an isolated pair with unknown time and height. The solver cannot create links from a straight ruler measurement. Enabling a relay permits a search through intermediate hubs while leaving the closed edge absent. The ordinary journey tool remains a distance planner with a single editable pace and a separate labeled ruler fallback.

All windows can combine different seasons and expeditions. Seasonal access excludes expeditions. Autumn and winter permit regular service plus explicitly matching windows. Generic seasonal links lack operating months. The solver uses no fixed departure calendar. Vessel restrictions, tariffs, border bans, transfer delays and service closures belong to the scenario. Survey road sketches against the frozen surface, keeping each re-entry. Use private route review to examine geometry independently.

Intermediate provisioning calls per sea leg equal the ceiling of distance divided by range, less one. Goblin Island is an intervening call between two equal modeled halves of the 6,500 km total. The source describes two roughly 3,000 km stages. The Demonic Sea uses 6,400 km from the measured table and waterway section. The 5,500 km overview discrepancy is visible in the report. No other supply position is an asserted harbor. Progress interpolates elapsed days along the schematic segments, pauses at evenly spaced calls and transfers, and charges road border time at the leg end. Monetary totals use unrounded fractional days.

Full backups keep geor-backup-1 with an optional manifests array. Entries have id, name and plan. Only validated input values persist under geor.transport.1. The application recalculates results. Reject invalid IDs, malformed options, duplicates and invalid numeric ranges before merging. The two merge modes preserve or replace matching IDs. geor-passage-1 is a standalone report. It is not a restore format.

Run npm test followed by the four browser scripts below and node tests/transport.cjs. Use the private snapshots under build to inspect layout. Check all endpoint pairs and change a closure or range to check recalculation.

## 7.0 Grimmel pilot

The centre is the Grimmel Republic reference pin. Place the two households at offsets of −6 and +6 printed km. Local x increases eastward, local y southward. Rotate village coordinates before converting metres to km. Use villageLocal for the inverse and preserve the horizontal wrap. Both drawing and hit testing read the same plots and room rectangles. The default cutaway threshold depends on viewport size. The survey can be switched off at any time.

The west settlement has 130 plots and the east has 132. Each includes a square. All 260 principal buildings have floor plans. The two family houses have five rooms each and the 258 other buildings have four rooms each. These generated layouts are illustrations. Keep IDs h0, h1, square0, square1 and lot keys stable when adding detail. A change to block indexing, landmark IDs or numbering needs migration of existing records.

The walking graph contains 542 nodes. Each property connects to a frontage and each street includes the intermediate access points. Dijkstra minimizes the sum of nonnegative printed distances. Compression removes collinear vertices after routing. Directions retain cumulative distances. The animation, ordinary journey example and tracer read the same household route. Travel starts at building centres. The model excludes elevation, interior obstacles, rest, congestion and weather. The ordinary journey uses a daily pace and rounds up to whole days. Local playback uses hourly pace.

Full backups retain geor-backup-1. The optional fieldNotes array holds id, name, note and star. Reads reject duplicate and unknown keys, names over 72 characters and notes over 5,000 characters. Local storage uses geor.grimmel.sites.1. Saved views record the optional roofOnly flag. Coordinate-based events and copied routes stay independent from later changes to a local name.

Run npm test and the two browser commands documented below. Also run node tests/grimmel.cjs and node tests/walk-motion.cjs with Playwright. The first checks every site, round trips and playback in reduced motion. The second checks normal animation. For the next travel phase, keep local paths, sourced distances and estimated travel scenarios distinguishable in route calculations and in the interface.

## 6.0 editor and consistency engine

The draft journal uses optional backwards links in replaces. A valid successor refers to a live prior entry of the same type. Corrections apply to the whole feature. currentDrafts excludes replaced entries before filtering by year or elevation. Undo and redo operate on the ordered journal. Preserve its ordering. Reject duplicate IDs within an input, divergent successors and redefined IDs during import. A standalone linked journal uses geor-drafts-2. Legacy journals still load. Full backups retain geor-backup-1 with optional review data. Use pre-upgrade backups for older releases.

The fixed point inspector reads the regional hit grid at each elevation. Merges, affiliations and area claims are evidence at that point. The actual map also supports moves of shared vertices. Calculations use the 597 AGD surface for path intersections and parent checks. Polygon checks unwrap the longitude near the first point. New rings spanning half a sheet or more must be split. The checks use planar geometry, include containment and test shared boundaries separately. They do not constitute exhaustive topology verification. The enclave perimeter test cannot rule out a second territory wholly inside a ring. The Pinc reference pin is a targeted regression check.

Review IDs derive from the type, evidence and stable entities. Changes to the evidence can reopen a finding. The local record includes review notes and saved route day limits. Adding missing data preserves existing annotations. Replacing matches updates them. A report export contains the current findings, while the full backup preserves the user's data including annotations on findings that have since disappeared.

Run npm test. For real-browser coverage install Playwright and its Chromium runtime, then run node tests/browser.cjs and node tests/workshop.cjs. Set ATLAS_BROWSER to the local Chromium executable when needed. Each run uses a fresh disposable offline context. Test fixtures are synthetic. The browser tests store example screenshots under build or the system temporary directory.

## 5.0 roadmap and validation

The v4 book and search are available offline, including personal review and backups. The v5 hierarchy is a register of shared political IDs with an independent imperial status per holding. No new ranks, intermediate lieges or grants follow from geographic adjacency. All eight article-based map modes compare references from regional records and the world register. The comparison combines records by article ID but keeps the two sets of spatial IDs separate. The map is a 597 AGD reference with dated drafts.

The full backup keeps the geor-backup-1 envelope. The optional shelf contains stars and choices keyed by article UID and literal source key. Add missing preserves existing choices. Replace matching changes conflicting choices. Both workflows retain unrelated saved articles. An old full backup may omit shelf entirely. A bookmark may include a second subject UID, council filters or a sky snapshot. A changed article path needs UID migration. Keep pre-upgrade files and exports for rollback.

The outer sky uses astronomical units and documented orbital periods converted to 26-hour days. The projection rotates a unit sphere under the observer with a cached texture sampled from the world plate. The map and solar clock share latitude and longitude assumptions. The initial angle, equinox epoch, circular trajectories, lunar periods and display radii are model parameters. Review all of these if the creator supplies additional measurements.

For future development, the highest-value checks are a native desktop and mobile run, a reviewed source for the disputed memberships and link names, dated border evidence and confirmed sky periods. Keep all inferred details visibly separate. See validation.txt for the exact scope of this build.

## 4.4 character geography

The 84 profiles are articles, including two family notes. The 4.3 compiled snapshot is unchanged. The profile index is built from article paths after reader initialization. World links are resolved at display time so a local identification can change the label or article of an area. Only Nations and Locations qualify as original lettering references in this view. The Ruins of Baoth use their landmark point.

The source snapshot supports 34 reviewed biographical entries for 31 profiles, including 18 birth references. Each entry is attached to a specific article path and a dated phrase. A missing match suppresses the entry. The 20 reviewed name references in the master timeline supplement explicit wikilinks. They use years and literal text. These annotations live in the application, outside book.json. A vault revision needs a review of the selectors and tests. The year view lists associated profiles separately from master timeline events. The two-year comparison still operates on the 4.3 timeline and draft sets.

The role index extracts specific list fields with linked subjects. There are 85 distinct pairs with at least one stated role. Path discovery uses breadth-first search over article links between profiles. Both directions are traversable. The source labels preserve the actual direction. A role in a note describes that source's assertion. Disagreements in the text remain open. Check that the shared backstory never identifies Emrys as Lucien’s former self. Mikhail and Arkady have separate records. Check household membership against the two family notes after changes.

The personal event form uses the existing article UID. Only saved personal pins are copied to a new, unsaved route. Equal starting years use the end date then insertion order. Consecutive coincident pins collapse in the sketch. The original events are untouched. No new browser storage key or backup field is needed. The 4.3 personal event format remains current.

Run npm test, including the 252 profile tab checks and export round trips. Inspect build/aelis.jpg and build/kirivis.jpg. Optional Playwright steps also cover the profile controls. Do not promote an association, household layout, date reference or route sketch to a confirmed character location without additional evidence.

## 4.3 timeline

Run python3 src/chronology.py to regenerate the two derived lists from the included snapshot without accessing the vault. The full vault compiler imports the same parser. It handles repeated leading table separators, aliased links, absent trailing separators, approximate dates and the BGD to Year 0 transition. Other dates retain the source label and order. Never invent a date for an unplaced event. The archive indexes four narrative sections. Summaries of the ages and Shadow Plan remain in the source article.

The calendar uses signed years, inclusive spans and a slider indexed by distinct endpoints. A comparison takes the difference of the two active sets in each direction. An event that begins and ends strictly between the endpoints will appear in neither result. The map displays the selected date, current elevation and visible drafts. The comparison list includes hidden drafts and all elevations. The eight inherited milestone associations remain distinct from explicit article links. Keep personal pins and article references separate.

Personal events live under geor.atlas.events.1. The optional events array in geor-backup-1 contains id, title, text, start, end, uid and point. A point is null or a pair of world coordinates. An empty uid means no article. Missing article IDs survive an import. Personal records use stable IDs rather than array positions. Add missing only preserves existing matches. Replace matching records updates them. Neither imports deletion history. Back up personal events before reverting to 4.2, which cannot display or re-export them.

Run npm test and inspect build/chronicle.jpg. Tests use a simulated DOM, native canvas, synthetic local records and mock downloads. The optional browser test below also exercises the timeline. A new edition of the private text may require reviewed changes to the expected snapshot counts.

## 4.2 route tracing

The new app/routes.js module loads after journeys.js and before boot. It captures regional shape strings before draft edits or projection changes. Each leg uses the nearest wrapped longitude and intersects native edges on the relevant sheets. Classify open intervals by their midpoints with the same even–odd rule as deep selection. Regional shapes take priority. Merge adjacent equal IDs only. A return to Grimmel after Pinc must produce a separate entry. Keep the tolerance proportional to leg length when testing collinearity. The cache holds up to 256 legs. Resolve display names at render time so local world names remain current.

The reference surface maps Ethimas to Orion and leaves Azurian ground unverified. Empty intervals include inland lakes, open sea and gaps in coverage. The 597 AGD baseline is independent of the active date and journal. Coarse boundaries and provisional extensions retain their original uncertainty. The named sailing and lift features use separate logic. A speed is an editable scenario.

Saved routes use geor.atlas.routes.1. The optional routes list in geor-backup-1 contains id, title, pace and pts in wrapped world coordinates. A 4.1 file lacking the field imports as an empty incoming list. Both merge choices preserve routes with existing IDs. Save a copy creates a new ID. The editor exchange copies coordinates. Only Save revision commits a journal entry. Do not promote these sketches into the geographic compiler without author review.

Run npm test on the packed candidate. tests/living.cjs covers geometry, wrap, retracing, edge ambiguity, stacked ownership and older backups. For the optional offline browser test, install Playwright and its Chromium headless shell in the development environment. Run node tests/browser.cjs from the project root. ATLAS_BROWSER can point to an existing headless shell. The disposable browser profile tests file URLs at 1440 × 900 and 390 × 844. Run the full browser suite with npm run test:browser. The runner prints the preview directory and respects ATLAS_SHOTS.

## 4.1 world coverage and personal data

The regional hit grid remains authoritative. The 275 political places already include the twelve sky states. The Ruins of Baoth stay outside political selection. The new reference register covers 291 more selectable footprints. Several may belong to a single polity. Never derive a count of sovereign states by adding the registers.

The Beta 0.3 world snapshot has 321 political polygons. Regional coverage supersedes 30. The remaining 291 have the following evidence.

| Evidence | Areas | Interpretation |
| --- | ---: | --- |
| Exact nation title | 115 | The lettering agrees with a nation article title. Check territorial scope independently. |
| Nation alias | 1 | An alternative source name matches. |
| Spelling candidate | 5 | Retain the original lettering until reviewed. |
| Lettering only | 7 | No reliable nation article match. |
| Multi-label | 4 | Several names fall inside the footprint. |
| Unlabelled | 159 | No qualifying label center falls inside. Keep the stable number until identified. |

Use app/compiled/world-register.csv for source polygon IDs, evidence, article paths, nearby text and pin coordinates. Use app/compiled/living-register.csv for the regional register. These exports describe the shipped snapshot. User changes travel in the JSON backup.

### Rebuilding a world revision

1. Verify sources.sha256. Compare polygon IDs, shapes and text against the previous map before accepting a new source. IDs such as wd-203 refer to indices in this particular Wonderdraft snapshot. Where indices change, prepare a reviewed ID migration for saved cards before importing old backups.
2. In rebuild.sh, src/world.py runs after src/world_labels.py and before src/library.py. It needs build/ambient.npy and build/refined.bin from earlier geographic stages. The archive includes the compiled outputs. Full regeneration needs the private map inputs.
3. Keep the coarse sheet and regional margin exclusive. The world exporter uses src/curves.py and src/weld.py for outlines and clipping seams. Do not draw a boundary between two portions of the same footprint. Run tests/world.py and inspect the joins at multiple scales.
4. app/world.js handles reference selection, source evidence and local corrections. app/backup.js handles views and validated merging. Changing a display name must preserve the key. Keep the original regional IDs and article paths distinct from world keys.
5. Run npm test. Verify export and import with a disposable record, a dated edit and a saved view. Repack and compare the HTML. Run python3 package_release.py after updating the validation log. Keep the private snapshot offline.

## Maintenance boundaries

- The v3 projection uses the second Orion ring for Ethimas. Inspect the ring geometrically before replacing the mesh. Forward selection and artwork must be retested. The Sky and Surface tests use every sky pin at two scales.
- Editing a shared node changes the live path for every coincident neighbor. The underlying run grid, base text, source artwork, neighbor report and pin positions remain compiled evidence. Deep selection falls back to live paths during edits. Draft polygons are independent selectable overlays with latest revision priority. Their intersections are review items. Do not treat them as a validated national rebuild.
- The audit checks matched wikilinks, paths, line contacts, draft references and sampled parent membership. It does not validate every historical date, economic assertion or biography. Build a reference dataset before treating a conflict count as an error count.
- Keep static exports private. The watcher rebuilds the offline file after vault changes. Browser drafts are device-local and have their own JSON. Preserve the two export formats.
- The simulated test environment exercises real raster and vector canvas calls and emulates browser layout. Desktop and touch layout still require a browser review. Original map regeneration is a separate operation.

---

# Ge’or Atlas

**A field guide for future maintainers and AI agents**

597 AGD · Version 3 · Handoff edition · 14 December 2026

Ge’or is one continuous world. A reader should be able to start over the ocean, zoom into Erisdar, cross a border, inspect an enclave and keep travelling east until the same coast comes back into view. Every change should preserve that journey and the identity of the places along it.

This guide describes the working v3 release. **Current behavior** refers to the bundled code. **Recommended workflow** is maintenance advice. **Future work** describes capabilities that still require new data or implementation.

<!-- figure:frontiers -->

## 1. Start here

Give a new agent the complete handoff ZIP. Extract it into its own directory. Keep the last accepted release available for comparison. The bundle includes the runnable atlas, editable source, compiled layers, register, test suite, two visual references and this guide. The original Wonderdraft projects, exported source PNGs, full lore vault and personal browser edits remain separate.

**First five minutes**

1. Read `AGENTS.md`, then open `Geor-Atlas-12.4.html` in a desktop browser. The atlas works offline. Use the downloaded file if a preview viewer disables scripts.
2. Press **0**, then **2**. Central Erisdar and Grimmel should appear together. Pan south across the imperial frontier without changing screens.
3. Choose Combined, find Orion and check all six projected states. On Surface, the same footprint belongs to Orion. On Sky each nation remains independently selectable.
4. Press **E** to inspect the empire. Compare Kennberg with neighbouring nonmembers. Toggle E again. Search for **Ruins of Baoth** and click the island. No nation panel should appear.
5. Read `validation.txt` and run the checks appropriate to the task. Before changing the map, capture the affected area at two scales and record the expected owners on each side of its border.

### Choose the smallest useful build

| Task | Start with | Verification |
| --- | --- | --- |
| Open or demonstrate the release | Bundled HTML | Five-minute tour |
| Change controls, styles or record fields | `app/` frontend files | Repack, test interactions and validate the new HTML |
| Correct spelling or affiliation | Register, vault and source mapping | Confirm stable keys, aliases, membership and old imports |
| Adjust a border or join a new map | Ownership sources, transform, shared geometry | Rebuild affected data and compare topology, labels and art |
| Add finer geography | Section 10 | Prototype one small surveyed area and test its boundary |
| Restore a working copy | Extract the ZIP elsewhere | Repack and compare with the accepted HTML |

## 2. Decisions that define the project

The creator’s corrections are the highest authority for Ge’or. Preserve newer decisions in the project log so later agents can tell which earlier decisions they replace.

| Question | Evidence to use | How to handle a conflict |
| --- | --- | --- |
| Which country owns this land? | Current approved geometry and original Wonderdraft territories, paths and land mask | Inspect the surrounding countries, islands and label anchors. Flag uncertain assignments. |
| Which map wins in the overlap? | Grimmel Peninsula | Retain its registered coast and ownership throughout the common area. Reconcile Central’s approach to it. |
| Which art direction wins? | Central Erisdar and southern Grimmel | Keep the lettering, relief, paper texture and quiet shared borders. Exclude the old northern purple blanket and oversized imperial caption. |
| How is a place spelled? | Literal Wonderdraft label, user corrections and verified vault identity | Keep the original string alongside an expanded display name. Similar spelling alone cannot establish identity. |
| What is a member of the empire? | Explicit lore parent, subdivision note and documented exceptions | Distinguish documented and inferred membership. Affiliation and ownership are separate. |
| What fills an omission in the world drawing? | More detailed approved geography, then world terrain and neighbouring endpoints | Mark any extrapolated continuation as provisional. Preserve unclaimed land. |

The coarse world drawing omits small states. A missing world polygon cannot erase a country on the detailed map. The six territories projected over Orion are airborne.

When evidence is missing, preserve the last supported interpretation and record the uncertainty. If the user asks for a plausible extension, make the proposed line reversible. Avoid inventing a ruler, allegiance, name or city to finish a drawing.

## 3. Reader controls and scale behavior

The atlas has one camera. The eight controls are zoom presets. Certain views also change artwork, grid, locator and selection behavior. Only the world and part of the national geography have dedicated map content. A Citywide view can show a precise position even where no city plan exists.

| Key | Scale | Preset relative to fit | Active from | What to expect |
| --- | --- | ---: | ---: | --- |
| 1 | Worldwide | 1× | 1× | Planet, regional navigation and tiny territory markers |
| 2 | Nationwide | 7× | 2.65× | Shared political map and place records |
| 3 | Countrywide | 15× | 10.5× | A country and its neighbours |
| 4 | Duchywide | 34× | 22.5× | Groups of small states and narrow valleys |
| 5 | Countywide | 75× | 50× | Closer inspection, locator and coordinate readout |
| 6 | Regionwide | 650× | 220× | Magnified geography and measured movement |
| 7 | Citywide | 7,200× | 2,200× | Positioning for future city surveys |
| 8 | Locationwide | 200,000× | 38,000× | Fine positioning and continuous travel |

The first Nationwide jump from the centred world fits the joined drawing to the viewport. Countrywide and Duchywide from that starting view target Erisdar. Later jumps normally keep the current centre. Wheel and pinch zoom remain continuous between presets. The upper camera limit is 2,000,000× fit.

- **Move** by dragging or using the arrow keys. Scroll or pinch toward a point. East and west repeat. The poles bound north and south. Use **0** to return to the world.
- **Explore** by selecting a marked region at world scale. Once zoomed in, hover to brighten borders and click to open a record. Dragging must never trigger a selection. Respect reduced-motion preferences.
- **Find** a place with **/** or **Ctrl/Cmd K**. Arrow keys and Enter navigate results. Use the search menu for places too small to click. Escape closes the active editor, dialog or panel as appropriate.
- **Inspect** a record with Locate on map, Separate areas and Linked holdings. Capital, government, reference URL and notes belong to the shared nation record.
- **Toggle** Artwork at supported scales, Region names on the world view, Grid for the coordinate overlay and **E** for imperial affiliation. The book menu contains the guide, review lists, JSON import and export. Fullscreen appears where supported.

Useful starting positions can be appended to the HTML filename. These fragments set the opening view. They do not save the entire live camera state.

| Fragment | Destination |
| --- | --- |
| `#map=both` | Joined Erisdar and Grimmel |
| `#map=c&empire=1` | Central Erisdar with the imperial overlay |
| `#map=g` | Grimmel Peninsula |
| `#place=pinc-republic` | Pinc Republic and its record |
| `#place=ruins-of-baoth` | Landmark without a political record |

## 4. Visual language

The artwork should read like the same hand drew the whole continent. At normal scale the lettering and relief carry the character of the place. At deep magnification the boundary and owner should be immediately legible.

### Land, water and lettering

- Sample the neighbouring approved plate before choosing colours. Use muted greens, ochres, clay, slate and sea blue. Keep a visible difference in lightness or hue between neighbours. Sample interiors away from ink, relief and shorelines.
- Preserve the original Wonderdraft lettering, its curves and its alignment with the territory. Keep names free of extra strokes and badges. When a border moves, check every letter at full resolution. A valid centre point alone cannot guarantee that a word fits.
- Retain terrain detail inside the political fills. Mountains should cross political boundaries where the source relief does. Preserve rivers when removing obsolete coloured strokes. Water and unowned dry land need separate visual treatment.
- Blend new art through natural terrain. A region’s rectangular export edge must never become a coast, border or sudden change in texture.

### Border drawing

Trace a shared line once. Follow a valley, river bend, ridge or coastal approach where the sources support it. Use relief as guidance. Give long stretches a few meaningful bends and vary shorter segments gently. A succession of evenly spaced waves looks as artificial as a ruler-straight fan.

At a three-way junction, fix one common vertex. When smoothing a boundary, use the same points reversed for the neighbour. Preserve narrow passages, genuine straight sections and small islands. Every land cell at a given political level should resolve to one owner or an explicit unassigned value.

Use a fine neutral ink instead of stacked country-coloured keylines. Highlight the hovered territory with a light perimeter and brief pulse. Keep selection gold. A dark under-stroke maintains contrast against bright land. At high zoom, simplify the painted content and preserve crisp borders.

### Interface palette

| Role | Current reference | Usage |
| --- | --- | --- |
| Deep ink | `#10191d` | Main interface background |
| Panel | `#152125` | Reading and editing surfaces |
| Brass | `#daba79` | Compass, icons and restrained emphasis |
| Ivory | `#f4ebd8` | Primary text |
| Muted | `#abb8b6` | Secondary text |
| Highlight | `#fffed0` and `#ffca5f` | Hover and selection |

Use Georgia or a comparable serif for place names and headings. Keep functional controls in the existing sans-serif stack. Preserve the compass, dark panels, restrained gold, generous map area, mobile controls, keyboard access and visible focus. Check both a narrow phone viewport and a wide desktop with the record panel open.

## 5. The Erisian Empire

<!-- figure:empire -->

The empire is a federation of separately inspectable polities. Its overlay sits above ordinary territorial ownership. A click inside an imperial county must still identify that county. Do not restore the purple perimeter or create one giant country polygon over the members.

**Documented membership** covers 194 mapped entries. The vault supplies 192 explicit parent relationships. Kennberg is also named in the duchies list and Brandenberg appears in the map-recorded imperial settlements. Count entries and holdings separately from sovereign nations.

**Inferred membership** covers 11 additional labels within the historical outline. These are Et Dwarnov, Naamven, Sachso, Thurush, Murmore, Ventihelm, Mulus, Onmelta, Korthely, Plaice and Ine. Keep the hatching until an explicit ruling or verified record resolves each case.

The overlay dims nonmembers and gives the members a warm wash. Gold crowns on dark shields mark Kennberg, Mirenburg and Prassen-Albridge. Shield placement is decorative. It does not establish city coordinates. A crown in a tooltip or record indicates membership.

**Membership safeguard.** The eleven inherited inferences now use an explicit stable-key list in src/joined.py. Keep numeric exceptions, the gold key and tests aligned with the member list.

## 6. Places, ownership and saved information

The current index contains **276 named places**. Of those, **275 have selectable political geometry**. Six territorial holdings share a parent’s editable record, leaving **269 political records**. The remaining place is the Ruins of Baoth. This is a count of mapped units, which includes subordinate states.

| Identifier | Meaning | Stability rule |
| --- | --- | --- |
| Numeric array index | Value in the ownership image and row spans | Preserve existing assignments. Index zero is reserved. |
| `id` | Stable string for a specific place, used in search and deep links | Retain across spelling corrections. |
| `nation` | Stable string joining holdings to editable records | A change requires an explicit record migration. |
| `name` | Display name | May expand a verified source abbreviation. |
| `source` and `polygons` | Raw labels, source coordinates and project indices | Retain the originals for audit. |
| `vault`, `review`, `extension`, `empire` | Evidence and uncertainty | Update alongside the underlying decision. |

### Examples that prevent costly mistakes

- **Venner** has one mainland plus islands. Aelefer (Venner) and Venner Melior link to `vennerian-trade-republic`. Clicking each holding should preserve its local identity while editing the same nation.
- **Kennberg** links Davis and Erenberg. **Suslan** links Geli. **Prassen-Albridge** links Albridge. These complete the six shared holdings.
- **Limese League** has geographically separated pieces with one place ID. A disconnected polygon does not automatically imply another country.
- **Orion** is a ground duchy below the Ethimas sky nations. A hole in the combined painting represents the floating island projection. The Surface view fills that footprint with Orion. The Sky view selects the six countries separately.
- **Ruins of Baoth** is a geographic landmark. Preserve index 249, `id=ruins-of-baoth`, `nation=null`, the label and the search point. Exclude it from political paths, ownership, hover and national forms. The distinct New Baoth entry remains separate. Older notes under the landmark key survive JSON round trips.

### Data persistence

The atlas stores user edits locally under `geor.atlas.records.v1`. File origins can change with the filename, browser or profile. Export from the old release before moving, then import into the new one through the book menu. The source ZIP cannot contain edits that exist only in someone’s browser.

The accepted JSON envelope remains version 1. This empty example is valid in structure.

```json
{
  "version": 1,
  "records": {
    "grimmel-republic": {
      "capital": "",
      "government": "",
      "link": "",
      "notes": ""
    }
  }
}
```

Import merges by nation key. Matching entries are replaced after confirmation, including any fields omitted from the incoming record. A file over 15,000,000 bytes or one with unknown record keys is rejected. Notes are limited to 32,000 characters and other fields to 2,000. The cleaner keeps known string fields. Reference links accept HTTP and HTTPS. Keep escaping user text before inserting it into HTML.

When adding a field, update the editor, cleaner, length policy, JSON round-trip tests and guide together. Test with a synthetic record, a holding and a previous export. Keep a backup before migration. A future wiki connection should use stable IDs and retain an offline fallback.

## 7. How the map is built

Paths in this guide are relative to the extracted project root. The compiled data can reproduce the standalone atlas without access to the original PC.

| Stage | Files | Purpose |
| --- | --- | --- |
| Source extraction | `src/decode.py`, `wonderdraft_reader.py`, `godot_var.py`, `raw.py` | Decode GCPF and Godot data, masks, labels, paths and vertices. |
| Native reconstruction | `src/reg.py`, `export.py`, `layers.py`, `build.py`, `imp.py` | Align exports, assign labels, clip water and split the Grimmel imperial envelope into 29 divisions. |
| Native registration | `src/combine.py`, `plate.py`, `plate.cjs`, `atlas.py`, `context.py`, `palette.py` | Produce the calibrated native inputs in `app/data/`. |
| Global placement | `src/survey.py`, `layout.py`, `extend.py` | Read coarse claims, position the region and connect incomplete edges. |
| Boundary refinement | `src/frontiers.py`, `relax.cpp`, `curves.py` | Draw specific junctions, preserve connected pieces and generate shared linework. |
| Assembly | `src/joined.py`, `swatch.py`, `pigment.py` | Build indexed ownership, place metadata, vector data, sampled inks and the register. |
| Artwork | `src/plain.cjs`, `paint.cpp`, `publish.cjs` | Transfer ink and relief, shade shores, generate the overview, poster and tiles. |
| Runtime | `app/index.template.html`, `atlas.css`, `atlas.js` | Controls, camera, lookup, painting, selection, search and records. |
| Packaging | `app/pack.py` | Inline the data, styles, scripts and 83 image payloads into one offline HTML file. |

Use `rebuild.sh` for the exact execution order. The table groups work by purpose. The native and final datasets describe different stages of the project. Editing the packed HTML directly makes it easy to lose work on the next build. A manual patch to compiled data also disappears if the source generator is left unchanged.

### Coordinate reference

All raster coordinates start at the upper left, with Y increasing south. Use the exact transform from `app/compiled/earth.json` for code. The planet spans 8,000 × 4,000 world units.

| Frame | Dimensions | Placement |
| --- | --- | --- |
| Central native | 7,994 × 3,997 | Starts at (3,200, 2,240) in the merged grid |
| Grimmel native | 3,890 × 5,790 | Resampled to 3,674 × 4,770 with nearest-neighbour ownership |
| Registered Grimmel | 3,674 × 4,770 | Starts at (4,182, 2,412) in Central or (7,382, 4,652) in the merged grid |
| Extended political grid | 13,440 × 9,600 | 129,024,000 single-owner cells |

For a merged grid point `(i, j)` and world point `(u, v)`, the current transform is

```text
u = 3935.930736  + 0.08569352 × i
v = 888.0053632  + 0.09709582 × j

i = (u − 3935.930736) / 0.08569352
j = (v − 888.0053632) / 0.09709582
```

Use the cell centre when testing a specific cell. For example, merged (3,200, 2,240) maps to world (4,210.15, 1,105.5). The slightly different X and Y scales are intentional. A uniform resize shifts borders. All 5,823,290 overlapping cells use the registered Grimmel assignment, including water.

The camera stores screen offsets and a scale `z` in CSS pixels per world unit. Wrap horizontal coordinates modulo 8,000, choose the nearest repeated copy for flights and clamp latitude. Keep device-pixel scaling separate from pointer coordinates. The coordinate readout uses the world centre as its zero point. The scale uses an approximate 49,376 km circumference. Treat it as a navigation aid.

### Files the browser uses

- `app/compiled/places.json` contains the indexed identities. `register.csv` is the readable crosswalk. Its provisional cell counts apply only outside the original footprints.
- `earth.json` contains the transform, bounds, pins, paths, regional destinations and row spans. `owners.png` is the independent 16-bit audit image. Never save this index image through a colour converter or resample it with a smoothing filter.
- Row spans encode little-endian unsigned 16-bit pairs of exclusive end column and ID in base64. Each row ends at the grid width. Zero means no selectable political owner. The intermediate compiler also distinguishes unclaimed terrain, political context and sea.
- `planet.webp` covers the world. `atlas.webp` and `political.webp` supply regional overviews. The painted tiles form 10 columns by 8 rows. Each nominal tile is 1,344 × 1,200 cells with four extra pixels at interior edges. The renderer reads visible tiles on demand and limits concurrent loading.
- At ordinary scale the runtime searches spans. Above `z = 12` it checks precise polygons. At deep zoom it clips geometry before projecting it onto the screen. The absolute `z` value differs from the zoom multiplier displayed in the footer. Preserve both conventions.
- The panel lists jumps for disconnected areas of at least 80 cells. Smaller features remain selectable. Use an interior pin or pole of inaccessibility because a visual centroid can land in water or inside another country.

## 8. Building and recovering the project

### Reproduce the supplied HTML

Only Python 3 is needed for packaging. Run from the extracted directory.

```bash
python3 app/pack.py candidate.html
```

On Linux, compare the repack with the supplied candidate using `cmp Geor-Atlas-12.4.html candidate.html`. See SHA256SUMS for the release hashes.

### Prepare a development copy

The geographic toolchain targets Linux, Bash, Python 3.12, g++ with OpenMP and a recent Node.js. Use the dependency versions in `requirements.txt` and `package.json`. Allow several gigabytes for intermediates. Install dependencies in the working copy if missing.

```bash
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
npm install
```

### Rebuild geographic outputs

Work in a separate copy. These scripts regenerate assets and can overwrite the existing release filename. A normal rebuild needs the original world project. A native rebuild additionally needs both regional projects, the PNG exports and the lore vault.

```bash
export MAPS="/mnt/newvolume/Map/Downloads-Map"
export VAULT="$HOME/Documents/Lore/Lore"
project="$PWD"
(cd "$MAPS" && sha256sum -c "$project/sources.sha256")
```

The checksum command checks all six source files for a full rebuild. When investigating a newer map, record the new revision and compare its IDs before accepting it. A different hash signals a different input. Verify intended changes instead of blindly replacing the checksum.

| Build | Command | Inputs |
| --- | --- | --- |
| Interface or bundled data only | `python3 app/pack.py candidate.html` | Enclosed assets |
| Regenerate joined geography | `bash rebuild.sh` | Enclosed native assets and external World Beta 0.3 |
| Recreate native plates as well | `bash rebuild.sh --native` | All original inputs and vault |

The recorded Wonderdraft paths are `Central erisdar map/Beta 4.wonderdraft_map`, `Grimel peninsula/Grimmel peninsula beta 3.wonderdraft_map` and `World map/Beta 0.3.wonderdraft_map`. Preserve the spelling of the directory **Grimel** when locating files. The displayed peninsula name is **Grimmel**.

The reference exports are `centralerisdarmap updated.png`, `Grimmel peninsula.png` and `Continents only Map.png`. The vault root must contain `World/Nations`. Useful lore entries include the Erisian Empire Subdivisions note under Central Erisdar and the Ruins of Baoth under World/Locations. The creator’s site is [worldofgeor.com](https://worldofgeor.com/). Treat publishing and repository changes as separate work requiring the owner’s direction.

If external originals are unavailable, keep the enclosed calibrated data intact. Interface work, packaging, record inspection and the standard tests can proceed. State which source-level verification remains outstanding.

## 9. How to make common changes

### Correct a name or affiliation

1. Find the stable key in `app/compiled/register.csv`. Compare its raw strings, label indices, original coordinates, vault path and related holdings.
2. Decide whether this is a display spelling, a source alias, a territorial reassignment or a change of political identity. A spelling correction should leave the stable key unchanged.
3. Update the source mapping and regenerate. Watch `src/build.py`, which derives slugs from names. Preserve the prior slug explicitly where needed. Keep the literal label unchanged for audit.
4. For imperial membership, check the vault and the original perimeter. Update the explicit decision, key counts, search, tooltip, panel and layer test. Confirm nearby independent countries remain outside.
5. Open an old deep link and import a synthetic old record. Confirm it reaches the same nation.

### Repair a gap

First locate the error in the data. Turn Artwork off, move the pointer across the gap, then compare the owner values to the vector paths.

| Symptom | Likely cause | Action |
| --- | --- | --- |
| Colours disagree but the tooltip switches correctly | Obsolete printed strokes | Inspect the source ink mask and `paint.cpp`. Preserve text and relief. |
| A third owner appears along a sliver | Hand-drawn polygons did not meet | Inspect both sides and establish whether the corridor is intentional. Build one shared arc if the gap is accidental. |
| A straight line follows an export edge | Region coverage leaked into political ownership | Match outgoing endpoints, interpolate through adjoining terrain and compare paired edge cells. |
| A country disappears inside another | Hole or draw order was lost | Inspect source IDs, ring orientation, even-odd fill and hit testing. |
| A tiny island vanishes after a resize | Ownership was interpolated or filtered | Restore the native ID mask and resample by nearest neighbour. |
| Clicking changes with zoom | Raster, vector or projection disagreement | Check the same world point on both sides of the precise lookup threshold. |
| A name appears twice at a join | Both source plates supplied lettering | Choose one ink source for that area and retain both source labels in metadata. |
| A new state appears imperial without evidence | v3’s missing-vault fallback | Replace the fallback with the reviewed membership list. |

### Reproduce the Orion repair

The six states float above Orion. The shared arcs from src/frontiers.py define the printed projection. Preserve both the aerial outlines and continuous ground ownership.

For a comparable future repair, write down the intended neighbours first. Fix junctions, trace complementary boundaries, inspect the political mask, then transfer the lettering. Compare the island count and the smallest corridors. If the requested change deliberately alters connectivity, record the exact exception and add a regression test for the new arrangement.

## 10. Extending the planet

**Recommended workflow for a new national map**

1. Inventory the newest owner-approved Wonderdraft project, matching export, location reference and lore. Check dimensions, orientation and revision. Save a hash and preserve the old inputs.
2. Decode territory vertices, label strings, paths and land separately. Catalogue duplicate labels, source polygons without names and labels placed over water. A distant island can belong to a nation with a mainland label.
3. Register the map using distributed coastline bends, river mouths, lakes and islands. Hold back several landmarks for independent checks. Record residuals and inspect both ends of every shared border. Never stretch the image merely to fill a rectangle.
4. Resolve ownership priority explicitly per overlap. Replace a provisional extension when the authoritative drawing reaches it. Keep existing stable keys where the same state appears on both maps.
5. Add geometry without erasing holes. Generate common linework and the selection field together. Use the same projection for art, hit testing and hover. Inspect the seam with both overview and detailed rendering.
6. Update the registry, locations, links, search, navigation, review flags and tests. Compare every unaffected part of the prior map. Deliver a candidate and identify any ownership calls needing a ruling.

**Scaling beyond Erisdar.** The current high-resolution grid is local to the joined region. A distant new continent should have its own registered footprint and tile set inside the same camera. For distant regions, introduce a region catalogue with world bounds, transforms, priority, tile metadata and lookup references. Route a click to the finest available surveyed footprint. The current code contains a single `earth` object, fixed regional destinations and assumptions about indices 1–276. Generalize these before importing large numbers of new places. Across the world seam, query both wrapped copies.

**Future local surveys.** Prototype a single county before adding a continent’s worth of fine geography. Store stable feature keys, parent links, surveyed footprint, local-to-world transform, scale range, source revision and status. Keep political ownership distinct from roads, settlements, buildings and points of interest. A person clicking a city should still be able to reach the parent nation. When a finer survey stops, retain the underlying map and make the coverage boundary understandable.

Avoid allocating a planet-sized Locationwide bitmap. Keep a sparse tile hierarchy, cull invisible geometry, bound decoded image memory and test repeated zooming. Revisit the 16-bit row format before either a grid dimension or an owner ID exceeds 65,535. Preserve the self-contained HTML edition while practical. Discuss any change to hosting or offline availability with the owner.

## 11. Acceptance checks

Run the following on an extracted working copy with dependencies installed. Choose an output name that preserves the reference release.

```bash
python3 app/pack.py candidate.html
python3 tests/geometry.py
node tests/render.cjs
python3 tests/release.py candidate.html
```

The topology audit `python3 tests/topology.py` requires intermediates and a compiled helper created by the geographic rebuild. The packaged-data tests work without the private originals. The two suites answer different questions.

| Baseline | Expected v3 result |
| --- | --- |
| Political selection | 275 selectable territories and 269 shared political records |
| Landmark | Baoth index 249 absent from all ownership pixels and political shapes |
| Registered overlap | 5,823,290 cells, zero mismatches |
| Extended grid | 129,024,000 cells decoded identically to the audit image |
| Former cuts | North 7,994, west 3,997, east 3,997 and south 4,182 paired cells with zero ownership changes at the cuts |
| Shared lines | No unmatched segment away from unowned terrain |
| Imperial layer | 194 documented and 11 inferred entries |
| Extensions | 20 records with provisional cells |
| Release | Eight controls and 83 embedded WebP payloads |

The early native checks in `validation.txt` still mention 276 places and 270 shared records including the landmark. The final political layer excludes Baoth. Keep both historical input coverage and current output semantics clear.

### Manual browser review

The canvas harness simulates browser elements. It cannot prove native layout, touch behavior, fullscreen, local storage or file import on the user’s browser. Record real-browser results separately.

- Open the standalone file without a network connection. Check the compass, scale rail, search, guide and controls with a narrow and wide viewport. Open and close the panel while zoomed.
- Pan from Central through Suslan into Grimmel. Inspect Darkne, Venner’s south coast and the small offshore chain. Check the eastern junction near Kosled, Talis and Sperdia.
- Visit Orion, Doetinch, Hajlas, Pinc Republic and both halves of the Limese League. Hover across a shared edge slowly. Verify only one owner opens and dragging never opens a record.
- Toggle E. Check the three shields, an inferred member, a documented member and an independent neighbour. Click a county under the overlay. Confirm Baoth remains a destination only.
- Cycle through all eight scales. Cross the longitude seam both ways at high zoom. Verify the wheel stays anchored, the locator follows the centre and the grid does not jump across the seam.
- Export a synthetic note, reload, import it into another copy, check a linked holding and cancel an overwrite. Confirm the saved-status message reflects the result.

When totals intentionally change, explain the reason and update expected values only after inspecting the geographic difference. A passing count alone cannot detect a swap between two countries.

## 12. Open decisions and continuity

**Four ownership questions remain visible for review.** Kimel has the strip west of Mulr. Miwat has the unlettered pocket east of the river. Auvbach includes the west bank below its name. Cherryglade includes an offshore island based on Central’s colour. Preserve these assignments until better evidence arrives.

**Twelve names lack exact vault titles.** Eleven are listed under inferred imperial membership. The twelfth is Brandenberg, for which the subdivision note provides imperial evidence. Keep its displayed spelling unless the owner confirms a correction.

**Twenty provisional extensions** currently affect the Vennerian Trade Republic, Fezzanite Republic, Mercur, Erisian Theocracy, Pilferhorn, Matterbleak, Loren, Kent, Cossiland, Sperdia, Yabel, Lemer, Cragsad, Astrofod, Venkradian Republic, Darkne, Starsh, Kosled, Talis and Magna. Only the cells beyond the source drawings are provisional. Venner’s southern offshore chain is real terrain with inferred ownership. Darkne’s northern junction is a designed continuation.

### Handoff checklist

For each release, include a working offline HTML, editable source, updated register, verification results, before-and-after views for affected regions and a short change log. Preserve a known-good copy and identify the rollback path. Never package tokens, personal exports, unrelated vault contents, temporary binaries or development caches.

Use this entry format in `DECISIONS.md` so a later maintainer can reconstruct the decision.

```text
Date and release
Requested outcome
Places and stable IDs affected
Evidence and source revisions
Decision and remaining uncertainty
Geometry, artwork and data changes
Compatibility and migration
Automated results and real-browser observations
Files delivered and rollback reference
```

### Prompt for the next agent

> Continue the Ge’or atlas from the supplied project. Read AGENTS.md, Geor-Atlas-Handbook.md and DECISIONS.md, then inspect the current source and tests. Preserve the continuous world camera, Grimmel’s canonical overlap, every separate holding and the stable nation keys. Check both artwork and ownership before changing a border. Keep the ruins of Baoth nonpolitical. Distinguish confirmed lore from provisional geography and inferred imperial membership. Work on a copy. Run the relevant checks, inspect the affected places at several zoom levels, and deliver the updated offline atlas with source, results and a record of any remaining uncertainty. The owner’s current request follows.

## 9.0 globe and local sky

Use Globe beside Explore or add `#map=globe` to the offline file URL. Select a point to see its reference name and coordinates. Open on map takes the observer to the detailed map. Flat map returns to the old camera. Drag to turn, pinch or scroll to zoom, and press 0 to fit. Hide panel expands the scene. Zoom in for map titles or out for planet names. Select land to inspect the available territory or world record. A moon opens its book article. The clock supports signed playback, seasons and the Year 0 transition.

The globe samples the combined political plate. Detailed tiles, edits, elevation layers and historical evidence remain on the flat map. The reference name uses the compiled regional grid before the coarser world grid. The globe uses the map title placements and local world names. Overlapping titles and those near the horizon are hidden. Original inscriptions remain in the world register. A label alone does not confirm ownership. The view stores optional globeZoom from 0.4 to 8 in the sky bookmark. Older sky views default to zoom 1, lettering enabled and one day per second. Restoring a view pauses playback.

Horizon uses the selected observer. You can also choose Local sky in a world-area or political record to use its reference pin. The centre of the chart is the zenith and the outside circle is the geometric horizon. The internal circles mark altitudes of 30° and 60°. With north up, east is to the left. The list shows signed altitudes and compass bearings measured clockwise from north. Select a row even when an object is below the horizon to open its article or orbit.

The clock at the top uses the atlas reference meridian. Local time depends on longitude. One hour advances the clock by 1/26 of a day. Local noon and midnight use the current reference day. The chart plots centres above the horizon regardless of daylight glare, terrain, refraction or ring obstruction. Moon directions and phases use the globe’s illustrative distances and positions. The star field is synthetic.

Lighting uses the solar model from Daylight. The equatorial ring casts an approximate shadow. The scene uses compressed distances, illustrative orbital planes and phases, procedural moon surfaces and a synthetic star field. Distant worlds use the circular A256 orbits. These positions are for exploration and do not predict eclipses.

Repack with `python3 app/pack.py Geor-Atlas-12.4.html` and run `node tests/globe.cjs` with Playwright and Chromium. Use ATLAS_BROWSER to select a browser executable.

## 12.4 • Offline Studio

The release concatenates studio.js, geometry11.js, paint11.js and workspace11.js into a single private Studio scope. The packer also embeds the MIT-licensed polygon-clipping 0.15.7 library and worker source. No network fetch or native rebuild is required. Long brush strokes run their union in a blob worker. Polygon differences, scene composition and PNG generation still run on the main thread.

Stable references prefix regional and world records with r- and w-. A new object uses an s- identifier. The geor-studio-1 journal stores ordered transactions, each containing replacement records or explicit removals. A cursor selects a prefix of those transactions. Read and validate every entry before replay. Checkpoints refer to cursor positions. IndexedDB stores the active project. A localStorage fallback and manual downloads cover environments with reduced storage.

A claim consists of closed multipolygon rings in wrapped world coordinates, a layer, a target or neutral owner, an elevation plane and inclusive years. Brush and polygon tools split seam-crossing geometry into periodic copies. Visible claims resolve in journal order. A shared-edge change transfers the difference on both sides of the new line in one transaction. The scene merges repeated strokes before drawing. Layer order controls appearance, while the last active claim determines ownership. The original plates include lettering and boundaries baked into pixels. Use the clean map for a fully vector political background.

The compiler installs a validated project seed for the viewer. It preserves the underlying survey, native Wonderdraft files, route distances, historical source evidence, original register and lore. The existing draft editor remains available with its independent review history. A capital point marks a focus and a city symbol. Elevation and biome strokes are illustrative. They do not calculate drainage or alter the physical globe mesh. Existing records are edited as a single dated override. Create separate dated claims for successive boundary changes. Large paths, deep undo histories and many imported pictures can increase memory and storage use. Keep independent .geor backups.

Run npm test and npm run test:browser. The Studio workflows use real offline Chromium contexts, generate disposable records and export into ATLAS_SHOTS. Exercise the compiler on a disposable project and open the output with fresh browser storage before distributing a new edition.

### 12.0–12.4 • Direct political editing

The native12 module owns the temporary gesture, recipient, source and preview. Committing a new nation adds its record and claim in one transaction. The from12 reference identifies the donor. The original 11.6 inspector remains available for layer and project management. Artwork paths include Ridge and River. Frontier placement samples their cubic curves. The connector extends an open line to a closed mask, divides one connected polygon, and retains other land parcels.

The cartography12 module recomputes affected outlines from active claims. Both sides of a changed frontier use the same coordinates. Brush booleans use a local integer grid before converting back to world units. Pin shared corners whenever the neighboring owner changes. The push tool bounds displacement to a fraction of its radius. Use repeated drags to move a frontier farther. Authored claims remain dated overrides. The reference route survey stays fixed.

Local lettering uses the bundled Aladin font and candidate axes through the largest remaining land parcel. Rotated scan lines estimate the interior width across multiple letter heights and exclude holes. Manual anchors, angle, size and curvature override fitting. Small labels are culled at distant zooms. Automatic labels avoid one another and known capital and city markers where space allows. They cannot detect every detail baked into the pixel artwork.

The new political rendering uses tinted fills, ink, edge shading and subtle grain. It redraws changed countries and keeps the original backdrop elsewhere. Local details baked into a changed country's plate can be covered. Source paths, historical records, text and the 95 compiled files are unchanged. Natural displacement is a drawing aid, not recorded topography. The printed area uses the route ruler's scale and is not a geodetic measurement.

Use tests/native12.cjs for outline creation, undo, division, border movement, capital placement, immediate reload, encyclopedia, protection and export. Use tests/native-tools.cjs for paint, direct renaming, style, transfers, unification and ridge-guided division. Test project imports from the prior release and check the compiled seed in a fresh profile.
