# Ge’or • Living Atlas

Private offline edition · 12.4 · 597 AGD

Open **Geor-Atlas-12.4.html** in a desktop browser with JavaScript enabled. The downloaded HTML includes the book and the map. The first load can take several seconds. No server is required. This edition contains the private World text, including future events. Keep it private.

## Edit the political map in 12.4

Right-click a country on the political map and choose **Create nation here**. On touchscreens choose **Edit map → Create nation**, then tap land. Enter a name. The editor suggests a color, which you can change before drawing.

- **Paint territory** with a drag, then preview the land clipped to its original owner. Enter in the name field starts this tool.
- **Trace outline** by clicking corners and pressing Enter, or drag an outline. Backspace removes a point. Enclosed territory becomes an enclave.
- **Divide with one line** across the country. The line continues to the exterior. Check the preview and use **Other side** to reverse the choice.
- **Follow river or ridge** uses a path drawn under **More tools → Artwork**. Click the line near your proposed frontier. The original illustration contains painted mountains and rivers without machine-readable centerlines. Trace them once to use them as guides.

Switch **Natural** to **Exact** for geometric borders. Check the printed area and source in the preview. **Create nation** writes the new record, ownership and automatic name together. Esc cancels a proposal. Ctrl+Z undoes an accepted edit. Look up local records in the encyclopedia or with /.

### Change an existing nation

Select land and drag a shared border, or select **Push border** to adjust the brush size first. Drag an automatic name to move it within the territory. Double-click land to rename and recolor. Right-click for capital placement, lettering, locking, holdings, unification or transfer of a disconnected island. **Expand** selects the recipient first. Click a donor and paint the land to transfer. **Unite** selects the donor first. Click the recipient and confirm the transfer. Both records remain available.

Press Space while dragging to pan, or scroll to zoom. The active plane and year appear above the map. Edits begin at that year and run through 610. Use the atlas depth and year controls before entering edit mode. Save a .geor file before moving the HTML to a new location. **Done** returns to normal navigation.

## Advanced tools

Choose **Edit map → More tools** or **Explore → Advanced map tools**. The earlier inspector still supports custom artwork, detailed journal editing, layers, project import and export. Existing 11.6 projects use the same file format.


1. In **Nations**, select a territory or choose **New nation**. Give it a name and color. Save the record before placing the capital or importing a flag or arms. **Clone** copies the descriptive fields and assigns a new ID. It leaves the new territory empty.
2. In **Borders**, choose the recipient above the date control. Outline a region with **Polygon** and press Enter or **Finish**. Backspace removes a corner and Escape cancels. **Freehand** closes on release. **Paint** adds land and **Erase** releases ownership. Mapped land is the default constraint. Turn that off for an unrestricted drawing.
3. To transfer part of another nation, choose it under **Transfer only from**. Use **Annex** for a stroke, **Split** for an outline or **Enclave** for an interior polygon. **Merge** transfers its territory while preserving both records. **Vertex** drags a corner and **Insert** drags from a segment. Select a handle to delete, smooth or roughen that corner. Three-way junctions are pinned by default.
4. In **Terrain**, raise a new island before painting it, lower land into water, or shade a biome or elevation. In **Artwork**, click to place a label or symbol. Drag with **Move**. Set a label on several lines, adjust curvature and spacing or fit it to the selected territory. Roads and rivers use control points followed by Enter. Imported symbols and emblems are rasterized locally to self-contained PNGs.
5. Use **Layers** to change stacking, visibility, opacity and locks. Choose **Clean political map** to replace the original illustrated plates with vector fills and your own lettering. Expand the date control to change elevation, preview year or inclusive dates for new edits. The historical comparison uses Studio edits when local changes are enabled.
6. In **Project**, make a checkpoint or revisit an earlier operation. Creating an edit after rewinding discards the redo branch. **Save .geor** includes undo, redo and checkpoints. **Patch JSON** exports only the current state. **View PNG** captures the visible map and **World PNG** renders the 8,000 × 4,000 overview. **Full backup & restore** also carries the other atlas journals. Add missing keeps an existing Studio journal intact. Replace uses the incoming nonempty project as a unit.

Browser storage can be cleared, blocked or scoped to a particular HTML file. Download a project before moving or updating the atlas. Images, notes and all edited records travel with the project. Separate projects can be kept as separate files. Open one with **Project → Open project or patch**.

### Build a private edition

With Python 3.10+ and Node installed, run the following from the repository root.

~~~sh
python3 src/apply_studio.py Geor.geor --check
python3 src/apply_studio.py Geor.geor --output Geor-Atlas-Studio.html
~~~

Add --install to keep the validated project in app/compiled/studio.json for future builds. Without that switch the compiler restores any previous seed after packing. Each baked edition gets separate browser storage. Keep personal files and generated editions private. The source book, survey and original map plates remain untouched.

## Character journeys in 10.0

**Explore → Character journeys** opens Julian’s story on the first visit. Select **Play** or use the arrows and slider to move between stops. Turn on **Follow marker** to center the map on the traveler. Choose **Fit journey** to return to the full route. The speed button cycles through 1×, 2×, 4× and 0.5×.

The five book journeys follow Julian, Tino, Diana and her companions, Nethra, and Agartha. Select a stop to see its description, linked article and companions. The map uses modern regional references. The route between stops is schematic. Playback gives equal time to each leg. Distance, speed, historic border crossings and intermediate positions remain unverified. **Inspect crossings** copies the geometry to the 597 AGD tracer.

### Find characters by year

1. Choose **Who was where** and enter −528. The Lyrical Forest and Dragonreach entries show Julian's travels and the companions at Dragonreach.
2. Select a profile to narrow the results. Enter 170 for Tino’s crossing or 597 for Emrys in Grimmel. A year can have more than one entry. A missing record leaves the location unknown.
3. Uncheck **Include private journeys and event pins** to hide personal evidence. Choose **Historical atlas** to compare dates. Following the profile there includes its dated stops and links back to journeys.

All 84 people and family profiles are available. A profile may have only a biography, a dated reference or private pins. A book mention alone never supplies a location. Affiliations record a relationship with a place and are excluded from the location lookup.

### Author a journey

Choose a profile, then **New journey**. Start with an empty list, personal event pins or a saved route. **Make a copy** opens an editable version of the current sequence. Saved routes supply undated points. Personal event pins retain their dates. Editing the copy leaves the originals untouched.

- Name the journey. Choose a hub or click the map. Name the stop and choose birth, residence, education, travel, encounter, affiliation or historical event.
- Choose any companions under **Also present**. Each selection adds one. Remove a name by selecting its row. Enter both ends for an inclusive range, the first year alone for a single date, or neither for an undated stop.
- Choose **Add stop**. Select a row to edit it. Use the up arrow to reorder stops. Dated stops must be chronological by first year. Up to 128 stops fit in one journey.
- **Save journey** writes a private record in this browser. Save before closing the file. **Export journey JSON** is a readable report. To move editable records, use **Backup & restore**. Use **Add missing only** to keep local versions, or **Replace matching records** to update journeys with the same ID.

## Historical atlas in 9.0

Open **Explore → Historical atlas → Compare a turning point**. Choose **Aelefer after the quake**. Drag or zoom either side to inspect the same territory in 443 and 444 AGD. The new hatching marks the change in government. The book supplies no revised border. Select a place to inspect both dates, or open the source below the event description.

- Type any whole year from −15000 to 610. Enter −421 for 421 BGD and 0 for the Great Divergence. **Compare years** adds a fixed left pane. The timeline controls the right pane. **Swap** reverses the comparison. **597 AGD** returns to the present.
- **Time, layers & playback** controls the camera, speed, visible topics and projection. The rail moves one recorded date per step. Intervals vary. **Collapse** leaves only the date strip.
- **Browse 34 geographic changes** searches names, years, sources and descriptions. The 13 paired views include the fall of Baoth, the rise of Ethimas, the voyage to Lumina and a future birth. A tilde marks approximate dates.
- **Follow a profile** links the historical map to 84 people and families. Select Emrys to see the birth reference in Grimmel, or Aelis for Moon Wolf Island. Choose a date on the profile card to inspect a passage. A pink label places a dated event in a region. A blue label shows your own pin. Timeline mentions alone give no position and gaps remain uncharted. Profiles without dated material can receive private events. You can also start from **People & families → Follow on historical atlas**.
- **Author a map change** opens the editor. A fresh draft starts and ends in the selected year. Adjust the range before saving. Existing sketches retain their settings. Each pane evaluates current draft revisions at its own date.
- **Save historical view** stores the camera, dates, projection, steps, filters and selected profile or event. **Export evidence JSON** describes the comparison and can include private records. Use a full backup for migration.

The 597 register supplies reference geography. At that date gold marks imperial membership and stripes distinguish inferred ties. Other years use neutral land and selected modern outlines to locate documented changes. The latest recorded event for a subject gives context only. Early coastlines, annual borders, crater dimensions, the vortex and Tino’s course have no survey. Ethimas appears in 421 BGD using the present footprint. **Date evidence** preserves the timeline’s approximate 420 BGD account. Age 12 remains a projection.

For updates from 9.0, download a full backup in the previous file. In 10.0 choose **Explore → Backup & restore → Choose full backup → Add missing only**. Download a fresh backup after checking your work. Leave both copies private.

## Find places and saved work

Press `/` and choose **Places**, **World areas**, **Articles** or **Saved items** to narrow the results. Try **WD12** for **WD-012**. The world register shows the full list when more than 35 areas match. Saved items include views (with kind and year summaries), routes, travel plans and starred articles. In **Saved views**, filter by name, view or year and rename views inline. Use the arrow keys and Enter to open a result, or Escape to close search.

In **Backup & restore**, check the matching local entries before choosing **Add missing only** or **Replace matching records**. Both keep the local version of an existing saved route or view. Merges are staged before writing to browser storage and rolled back if a write fails, with **Load for this session** available as a fallback. A file with duplicate route or view IDs, unrecognized nation fields or oversized nation notes is rejected as a whole. Keep the original file for review.

In **Map editor** and **Trace a route**, press Ctrl+Z to undo a point and Ctrl+Shift+Z or Ctrl+Y to redo it. On a Mac use Command in place of Ctrl. Filter or rename saved routes in **Trace a route**. Renaming the active route updates its working name unless you have typed a different one.

When the map has focus in a sky view or **Historical atlas**, press Space to play or pause. Space still scrolls articles and activates focused controls.

## World-map owners

Colonies and outlying islands on the world map now carry their owner. Hover a Vennerian colony and every Venner piece lights up, homeland included. Open a nation's record to see its **Overseas holdings**. A name marked *unconfirmed* comes only from nearby lettering; check it before relying on it. Titles across the atlas use Aladin, the lettering of the Central Erisdar map. Run `python3 src/world_owners.py` after changing the world register or the book, then repack. `node tests/owners.cjs` checks the behaviour in Chromium (set `ATLAS_BROWSER`).

## Globe view

Choose **Globe** beside **Explore**, or open the offline file with `#map=globe`. Drag or use the arrow keys to rotate. Scroll, pinch or use + and − to zoom. Press 0 to fit Ge’or. Choose **Hide panel** for a wider view.

Select a point, then **Open on map** for the detailed atlas. The eight scale buttons open the flat map at the globe’s center. **Flat map** returns to the previous framing. **Save view** keeps the globe orientation, zoom, observer, lettering setting and clock speed. Playback starts paused when you reopen a saved view. A selected point links directly to the territory or world record when available.

For the view from a particular place, choose **Local sky** in a territory or world-area record. This uses the record’s reference pin. For an exact spot, click the globe and choose **Horizon**. You can also append `#map=horizon&place=pinc-republic` to the offline file URL. Older 9.0 builds open saved Horizon views in Daylight. In Horizon the eight scale buttons return to the flat map at the observer.

The Silver Bride appears from Year 0. Maenar and Keg orbit Ge’or and Amelia orbits Maenar. Select a moon to read its article. Zoom out to identify distant planets in view. The clock, seasons and lunar periods are shared with the other sky tabs. Display sizes and distances are compressed. Phases, inclinations, star positions and shadows are illustrative.

Rebuild from the repository root with `python3 app/pack.py Geor-Atlas-12.4.html`. Run `node tests/globe.cjs` with Playwright and Chromium for the offline interaction tests.

## Trade & transport in 8.0

Choose **Explore → Trade & transport**. The desk combines 33 endpoints, 23 links and seven closed direct pairs. It covers selected networks in the 597 AGD book. Lines connect reference positions on the map. Only links sharing a named hub can form a connection. Link distances come from the source tables unless marked as estimates.

### Try three journeys

1. **Grain to Erisdar.** Choose **Plan a passage → Calculate passage** with the defaults. The Dissenbarg shipment covers 4,900 km. At 150 km per day that takes 32.67 days under way, or 33 whole travel days. The model requires six intermediate calls at an 800 km range with even spacing. The recorded chain has gaps up to 1,200 km. Confirm additional provision points before treating this plan as viable. Move the slider to inspect progress. Set **Days at each call** to one and recalculate to add six days.
2. **Bay markets.** Set Lumina → Xeti, Merchant and Fastest. Compare with Shortest using **Save copy → Edit**. Under the defaults the sea route is faster. The two road links via Marti have a shorter midpoint distance and a toll. Choose Wagon caravan and avoid known tolls to see the access problem. The Xeti Sea → Beast's Bay canal is a separate link. A rate per 185 m cable is converted to 65 billable units for the 12 km cut. Rounding up and the entered price are assumptions.
3. **Expedition.** Under **Closed passages**, select Erisdar ↔ Tabontabar. The direct sailing remains closed. **Check indirect services** tests an illustrative relay via Dissenbarg and Merratodoni. Regular-only access rules out that relay. A chain of routes does not establish matching departure times or return service.

### Work with the map

- Select a network and a link. Choose **Plan forward** or **Plan reverse**. Select a map hub to set either endpoint. Colored strokes indicate access windows. Dashed strokes represent sea connections. Red dotted strokes indicate excluded links.
- Choose a merchant, ship captain, wagon caravan, pilgrim, mounted courier or walker. Changing traveler restores its suggested paces. Adjust speeds, sea range, supply delays and transfer time under **Speed, supply & delays**. The reference sailing pace is 150 km/day. Other speeds and vehicle eligibility model a scenario.
- Use **Border rules & closures** to exclude a territory on road sketches, apply a closure, avoid tolls or consider indirect service. **Check a saved route** applies the current road speed and border settings to paths saved in the tracer. The report retains repeated enclave entries. Water and unknown ground require review. Neither schematic lines nor the static 597 AGD register establish political permission.
- Select a report leg to focus it. **Fit passage** returns to the whole chain. The slider uses source distance and elapsed time. Its position along the drawing is indicative. **Copy sketch** sends the geometry to the existing route tracer, which measures the printed line independently. **Follow the local road** opens the detailed Grimmel walk.
- **Economy** searches 20 resources, 25 currencies, 16 guilds, 12 infrastructure articles and 28 ships. Resource cards show the goods table and link to matching segments where available. Cargo classifications and suggested routes are editable planning aids. An unusually long documented shipment can coexist with a general cargo warning.
- **Costs & trade margin** uses your prices and expenses in Vennerian Ducats. A zero toll input leaves known tolls unpriced. No exchange rate, market quote or chance of loss is supplied. Margin is sale revenue minus purchase, travel cost and entered tolls. Break-even is total cost divided by units.

### Save and compare

Calculate a plan and choose **Save copy**. Calculate a second plan, open **Compare saved plans**, then choose **Compare** beside the first plan. **Export JSON** downloads a readable scenario report. To transfer all saved inputs, use **Explore → Backup & restore → Download full backup** and import that backup in 10.0. Browser storage may differ between downloaded files. Keep the previous file and its backup for rollback.

## Explore Grimmel in 7.0

Choose **Explore → Grimmel survey**. The two households are 12 km apart in the source. I used that distance to build an illustrative route between two villages in the Grimmel Republic. The direction of travel, exact sites, buildings, occupations, street names, watercourse, bridge and room plans are proposals. **Hide draft survey** removes this layer. Local notes stay on the device.

1. Choose **Republic** and then **Regional road**. Select a village label or a landmark. You can also open **Interior** directly from the survey to zoom from the world map into either house.
2. Choose **Village** to inspect a settlement. Select a district or street to highlight its plots. Pick a property, then choose **Enter building**. Select a room on the map or in the panel to see its floor area. **Keep roofs on** suppresses automatic cutaways. **Property** returns to the plot.
3. Under **Private record**, save a name, note or star. Search with **/** or filter **Local register** by area and type. The local register covers 260 principal buildings, two squares and four landmarks. Sheds, stalls, roadside shelters and other background details have no separate record. Saving local records does not edit the source book.
4. Choose **Walk between households**. The proposed road measures 12.83 km, about 3 h 13 min at 4 km/h with no breaks. Change either endpoint or use **Walk here** and **Walk from here** on a site. Use **Follow walker** and **Play** to follow the route, drag the position slider or jump to a named section under **Directions**. Playback speed changes the animation alone. Pace changes travel time.
5. Choose **Copy to route tracer** to inspect, edit and save the path. The suggested daily distance assumes six hours of walking. **Pin a personal event** starts an event at the selected site. Save the event separately. Active playback, unsaved fields and the working path are temporary.
6. Use **Explore → Backup & restore → Download full backup** before changing files. Import a prior full backup with **Choose full backup → Add missing only**. Keep the old HTML and backup for rollback. Use 7.0 or later for the local annotations and roof setting.

This pilot covers the two settlements and their connecting countryside. Wider travel times, delays and the regional economy remain separate from this walking model. The rest of the atlas retains its existing level of detail.

## Features introduced in 6.0

The editor now supports corrections to saved features. The consistency report connects review candidates to the relevant map positions, articles, revisions, personal events and routes. Work stays in this browser until you download a backup.

### Edit a saved road

1. Open **Explore → Trace a route → Through the Pinc enclave**. Choose **Road** and **Save revision**. The road is a private example.
2. In **History**, open the road and choose **Edit this feature**. Select the first point, choose **Insert after** and click inside Pinc. Choose **Move** to reposition a point. **Undo point** and **Redo point** affect the current sketch.
3. **Check draft** shows the surface crossings in order and any review candidates. Lengths and areas use the printed map scale. **Save revision** records the corrected version. **Undo** and **Redo** act on saved changes. History retains previous versions until you rewind and start a new branch.
4. A correction replaces the whole date interval. To represent successive historical claims, create separate dated features using non-overlapping years. Start and end years are inclusive. To continue an unfinished sketch after leaving the panel, choose **Resume**. Save it before reloading the file.

### Inspect ownership over time

Choose **Explore → Ownership history** or open a territory and choose **Ownership at reference pin**. Click the map, select Surface, Sky or Underground and enter a year. The date buttons move to the start of a claim or the first year after it ends. The list includes current revisions, even if the draft overlay is hidden. The original register remains the 597 AGD reference. The inspector lists concurrent claims and affiliations for potential owners. It excludes changes to individual border vertices and the separate world register. Read the source before drawing historical conclusions.

### Review consistency

Open **Explore → Consistency report**. Filter by category or search by name, article path or review note. **My work** includes local features, personal events and route deadlines. The fresh snapshot has 1,078 candidates. The 791 unresolved source links, 242 border mentions, 24 duplicate titles, 11 inferred memberships, six cities without indexed coordinates and four ownership questions need context. A duplicated title may refer to distinct entities.

- Open a border finding to compare the article and the two mapped territories when available. Choose **Coordinates** to inspect a city. **Draft city location** preselects its article and any unambiguous mapped parent. Supply a position only if you have evidence.
- Overlap checks consider dates, elevation and area type. A shared edge alone is allowed. Enclave checks examine a drawn perimeter and flag changes affecting the Pinc reference pin. A city outside its assigned 597 AGD parent can be intentional in another year. A personal event preceding a documented birth may be retrospective.
- Save a private note or choose **Mark reviewed**. Use **Reviewed → Reopen** to reconsider. These decisions leave the original articles and polygons untouched. **Export report** downloads JSON. It includes private notes, names and paths, so keep it private.
- **Travel times** checks the distance of a saved route against its daily pace and an allowance in whole days. Save a deadline to include overruns in the report. Delays and terrain require separate judgment.

### Compatibility

For edits from 7.0, 6.0, 5.0 or 4.1 through 4.4, use the earlier file's **Download full backup**, then **Explore → Backup & restore → Choose full backup** here. Keep a copy of the previous application and backup. Use 6.0 or later to read linked revisions. Import refuses divergent edits to the same prior revision before applying changes. Retain both backups if that happens. A review report is separate from a restorable backup.

## Features introduced in 5.0

This cumulative release finishes the v4 encyclopedia and search work and adds the political hierarchy and comparative maps from v5. It also extends the sky study from 4.4. Open the guide in the app for a short tour. The atlas uses the 4.4 book snapshot and preserves its geography.

### Follow a political record

1. Choose **Explore → Political hierarchy**. Search **Davis**. Kennberg appears once, with one matching holding out of three. Open the record to frame the whole group and select any of its territories. Use the source articles to check how each is described.
2. Return to **All records** and clear filters. Choose **Inferred member** for the 11 inferred territories, or **Ethimas** under Location to see six sky territories. Filters apply to each territory before grouping. The counts separate the 269 shared political records from the 275 map territories. The Ruins of Baoth remain a landmark.
3. An affiliation draft changes the membership display for its active years. A local declaration of independence has its own status. The absence of a membership record alone establishes no claim to independence. The group list and shared borders use the 597 AGD baseline. The direct rule view highlights only Kennberg proper.

### Compare subjects

Choose **Map modes → Cultural**. Pick one article under A and a second under B. Gold shows A alone, teal B alone and lilac both. Expand a results group, choose a place, then open its references for source passages. A right arrow points from a subject to a place. A left arrow indicates the reverse. The double arrow indicates both directions. Use **Fit all matches** to include world areas. Select the same mode again to return to its controls. Saved views preserve both subjects.

The same comparison works in Religious, Species, Linguistic, Economic, Magical, Colonial and Infrastructure. The results include both directions of a direct link. They measure coverage in the book. A name in an article cannot establish a territorial boundary, ruler, population or majority.

### Read and resolve links

**Explore → Encyclopedia** searches the text and fields of 1,676 articles. Narrow by collection, title or alias, mapped articles, saved articles or unresolved references. Open an article and choose **Save article**. **Reading list** brings it back.

In **Link review**, search **Kent**. Inspect the source passage and each candidate path before choosing **Use here**. The diamond marks a personal choice for that name inside one article. The destination gains a personal backlink. Choose **My choices** to undo it. The original book, thematic evidence and relationships remain unchanged. The 791 cases are distinct source and name pairs, including 777 ambiguous and 14 missing references. They cover 35 different target names.

### Explore the sky

Open **Explore → The night sky**. The five tabs share the atlas year, day and time. Use the sliders, day buttons or signed playback speeds. The calendar uses 12 months of 40 days, a 26-hour day and signed years with Year 0. This model uses Year 0 for the Silver Bride, following Complete Timeline. The ring article gives a conflicting history.

- **Globe** lets you rotate Ge’or and click a point to set the observer. Change tabs to see the same time and location from the ground.
- **Horizon** shows the sky overhead. Select **Local midnight** to see the stars, step by an hour or use Play. North is at the top and east is on the left as you look up. Select a planet to inspect its orbit or a moon to read its article. The list includes objects below the horizon.
- **Moons** shows Maenar and Keg around Ge’or, with Amelia around Maenar. Try different periods. The starting examples of 36, 8 and 112 days are editable assumptions.
- **System** shows ten planets ordered by distance from Golias. Choose a planet to inspect its period, modeled separation from Ge’or and relative sunlight. The view compresses distance. Planet sizes, orbital phases and circular paths are illustrative.
- **Daylight** uses the actual map image with a 19.8° tilt. Drag to rotate, click an observer location and select **Local noon**. Change season to compare daylight duration. **Open on map** returns to that location. Longitude zero is at the sheet midpoint. The year starts at the northward equinox by convention. Rise and set use the geometric horizon without terrain, refraction, atmospheric effects or ring shadows.

Use **Save view** within the sky panel to preserve the date, observer, facing, planet selection and lunar periods. Restore it from **Saved views**. Playback resumes paused. Save a full backup before changing files or browsers.

## People and families

Open **Explore → People & families**. The index covers 82 character articles and two family articles. Some articles describe multiple people or a previous life. Search by title or alias, or filter to a particular year, dated references, places or your own events.

1. **Try the household charts.** Open **Eisenheart** and choose Emrys. Choose **Links** to see his parents, his twin and other connections. Expand **Source passages** for the text behind each link. In the Mortvagn household, children appear in birth order. The household study is a removable design, with only the 12 km separation documented.
2. **Find a connection.** Choose Annika Eisenheart and Lucien, then check **Only links with a stated role**. The shortest chain runs through Emrys. Each step shows the direction of the source statement. With the filter off, ordinary article links also count. A chain alone cannot establish kinship.
3. **Follow a life.** Open Hermes Kennensbach. Choose 557 AGD, then Later to reach his accession around 570 AGD. Life combines reviewed biography passages, timeline entries and personal events. Multiple sources can cover the same date. The tilde preserves approximate dates. Empty timelines mean the index has no linked dates.
4. **Locate a reference.** In Aelis, choose **Locate Moonfang Dominion**. In Kirivis, locate the Ruins of Baoth. Gold pins indicate places mentioned in either direction. Lettering can sit offshore. Territory pins represent an area. Neither marker establishes an exact address or proves a visit.
5. **Record personal events.** Choose **Add event** inside a profile. Its article is preselected. Choose dates, click a point on the map and save. Under **Places** you can select all personal pins or only those active in the selected year. Teal pins open the corresponding event.
6. **Sketch a journey.** With at least two distinct personal pins, choose **Trace personal pins**. It copies all pinned entries in order of start year, including dates outside the filter. Check the order, add intermediate stops, then save a copy. Only your own pins feed this action. The map uses the 597 AGD reference surface.

## Explore history

1. Select the date in the map toolbar. Enter **−421** in Exact year, then choose **Show references on map** to see the Ruins of Baoth and the rise of Ethimas together. Open Map references to focus on one pin.
2. Choose **Compare years** and enter **0**. Each list shows entries active at one endpoint only, including any personal events and dated drafts. The comparison includes all elevations. Switch between the two dates to see the map at each endpoint. End comparison restores the Add event control.
3. Use Previous, Next or the slider to step between indexed years. Each step is an event, biography or draft endpoint, or a calendar reference such as the present. Steps have equal width regardless of elapsed time. The exact field accepts any year from −15000 to 610.
4. **Search the timeline** includes 75 dated entries and 14 others, including the cosmic prelude and dates such as “500s AGD”. Try **Rustred** to see the restored entry at about 442 AGD. Follow its linked references. The original spelling and source article remain intact.
5. **Add event** accepts a title, year or inclusive range, notes, an optional article and one optional map pin. Click the map to position the pin. Save before leaving the form. To edit or delete an event, open its details. To find all your entries, select **My events** in the archive.
6. Open an article, character, territory or world record and look for **Timeline mentions**. These links come from explicit references. A linked place can be the subject of a passage without being the exact site of the event. The 597 AGD political map remains the reference. Only dated editor drafts can change its borders.

## Try the route tracer

1. Open **Explore → Trace a route → Through the Pinc enclave**. The three colored stretches show Grimmel, Pinc and Grimmel again. Click a stretch to move there. Use its book icon where available to open the linked article.
2. Move the slider or advance a day at a time. The teal section shows the distance covered at your chosen pace. The yellow section lies ahead. The white dots mark surface transitions.
3. Choose **New path**. Click the map to add up to 128 stops. Drag to pan and scroll or pinch to zoom. You can also use **Add to route** in a surface territory record. Use **Move** beside a stop and click its new position. Undo, redo, reverse and fit work on the current sketch.
4. Enter a name and select **Save a copy**. Only saved copies persist after reload and travel in the combined backup. The saved list sits below the examples.
5. To turn the path into a draft, choose **Road** or **Shipping lane**, check the dates and metadata, then select **Save revision**. To inspect a saved surface road, river or shipping lane of up to 128 points, open it in the journal and choose **Trace this path**.

Each leg takes the shortest east–west wrap. Use intermediate stops to follow a longer way around the planet. The calculation follows printed distances and the original 597 AGD surface borders even if other years or drafts are visible. Grey areas include water and missing ownership data. A line along a border is flagged separately. A drawn line does not establish travel permissions, road conditions or safe passage. See **Plan a journey** for named lore routes and documented maritime distances.

## Start with the world register

Open **Explore → World register → Tour a country** to visit Moonfang Dominion. At Worldwide, click a region to move closer. Hover and click land at the closer scales to read the entry. Use **Inspect source lettering** to see the 372 original text positions. Nearby names and guide lines are clues. An island, sea or settlement name alone cannot establish who owns a polygon.

There are 291 additional areas outside the detailed regional coverage. Choose an unlabelled area by its WD number. Add a local name, notes and an article if known, mark it reviewed when satisfied, and choose **Save record**. The original source lettering stays available. Local changes do not rewrite the map or private book.

Use **Explore → Saved views** to return to a position, zoom, year, elevation and map mode. Active journeys and temporary link highlights are excluded.

## A tour in six stops

1. Press 0 and then 2 to frame both regions. Scroll to zoom, drag to pan and use 1 through 8 for the eight scales. Press E to reveal the empire.
2. Open **Explore → Surface & sky → Ethimas**. Click a country, follow its article, then take the elevator down from Ryarion. Surface resolves those coordinates to Orion. Azurian ground ownership is open. The Underground view is an empty drafting surface.
3. Press / and search for the Sky Elevator. Article links, reverse references and place links connect the vault to the atlas. Full search lives in **Explore → Encyclopedia**. Duplicate article names retain distinct paths. A question mark opens the source link for review or a search if the key is absent.
4. Choose **Explore → Grimmel survey → Regional road**, then Village, Household and Interior. Only the 12 km separation of the households comes from the family notes. The entire layout is an optional design exercise. Use Hide draft survey to remove it.
5. In **Plan a journey**, try the Dissenbarg sailing, Basilica Road and Grimmel road. In **Timeline**, select 421 BGD, Year 0 and 597 AGD. In **The night sky**, open the ten worlds of Golias. Back to map restores your previous location.
6. Open **Map editor**, choose a feature, select an elevation and press Start. Click to place points. Drag the map between points. Save revision, then use Undo or Redo. To adjust a shared boundary, zoom deeply into a ground border and drag a displayed vertex. For Merge choose both source and target. For Transfer draw the replacement area. A county or enclave is a selectable draft polygon. Choosing Affiliation applies the selected imperial status. Draft dates are inclusive, with negative years for BGD.

## Keep your work

To move from 4.1, 4.2, 4.3, 4.4, 5.0, 6.0, 7.0, 8.0 or 9.0, download the full backup in the old atlas. Open **Explore → Backup & restore → Choose full backup** in 10.0. Choose **Add missing only** to preserve matching local records.

Before moving from 4.0, export nation records from the old book icon and the draft journal from the old Map editor. Import each with the same control in 10.0. There is no automatic migration across filenames.

In 10.0 use **Explore → Backup & restore → Download full backup**. One JSON file covers regional records, draft revisions, world cards, saved views, saved routes, personal events, saved articles, local link choices, review notes, travel deadlines, local Grimmel records, saved travel plans and character journeys. Keep the atlas HTML separately. Choose a backup to check its contents, then add missing entries or replace matching nation records, world cards, personal events, link choices, review notes, deadlines, local Grimmel records and travel plans. Both options append missing revisions, views and routes. A different local file may not see the previous browser storage. Copying the HTML alone does not transfer edits. A new operation after Undo discards the redo branch. Export the journal before rewinding. The editor never writes the Wonderdraft sources or the vault.

## How to read the evidence

- Political ownership uses the approved composite mesh with elevation-specific selection. The official regional art remains in the base layer. The projected sky footprints are inherited. The crater, lift and treatment of the linked islets are schematic. A slate patch indicates unknown ground.
- Map modes use the same camera. Direct rule highlights Kennberg, the documented personal domain. Administration uses available ranks. A grey area has no positive result for the selected filter. Religious, species, language, colonial, magical, economic, infrastructure and cultural views index explicit article relationships. They cannot establish local majorities, full jurisdictions or precise extents. Terrain mutes political pigment over the source relief.
- World label anchors are text positions. Title matches may need review. Sea and vortex markers open articles. The Venner Sea and Groom have approximate positions. No precise maritime boundary survey is included.
- The year control changes event evidence, dated edits and the ring. The underlying map stays at 597 AGD. Signed years range from 15000 BGD to 610 AGD. Future lore is visible. Character views show associations and timeline references. A reference does not establish physical presence.
- The journey network uses selected named links and shortest documented distance within the implemented graph. Dashed strokes illustrate links. Other pairs use a wrapped ruler. The local road is a design study. Printed distance assumes 6.172 km per world unit. The article estimate for the globe is 54,900 km, while the full sheet measures 49,376 km. The UI keeps the original horizontal wrap. Supply counts are planning estimates. Sailing uses 150 km per day by default. Walking and wagon examples are editable scenarios.
- The night sky illustrates the moons and ring. The system view uses a logarithmic display radius and the ten documented periods. Initial phases, circular tracks and artwork are illustrative. It is not an ephemeris.
- The consistency report identifies suspected gaps for review. Border comparisons use shared segments against linked names in Borders lines. Older names, corner contacts and cross-elevation relationships can produce discrepancies. The tool does not infer a new border from a link.

## Rebuild and verify

From the extracted project directory with Python 3.11+ installed, run the first command to repack the included snapshot. The other commands need the listed development dependencies and Node 22.13+.

```bash
python3 app/pack.py candidate.html
python3 -m pip install -r requirements.txt
npm install
npm test
```

Run `npm run pack:html` for the default 9.0 file or `npm run test:data` to pack and check the release, geometry, world and timeline. Set `PYTHON` to a Python executable if needed. The default is `py` on Windows and `python3` elsewhere.

With Playwright and Chromium installed, `npm run test:browser` runs the offline browser workflows. Set `ATLAS_BROWSER` to use a specific Chromium executable. The npm test runners print the private preview directory. Set `ATLAS_SHOTS` to choose a different folder. Keep previews out of version control.

To refresh the private text, pass the vault directory containing World. The first command replaces the compiled snapshot. Run the second to pack the result. The optional watcher recompiles when Markdown changes. Reload the HTML after it changes.

```bash
python3 src/library.py "$HOME/Documents/Lore/Lore"
python3 app/pack.py
python3 src/library.py "$HOME/Documents/Lore/Lore" --watch
```

The compiler includes only Markdown under World. It skips external symlinks and drafts. It renders a subset of Markdown and Obsidian syntax. Attachments, plugins and external resources are omitted. Article IDs are derived from the full vault-relative path. A rename needs a migration of draft links. Map IDs remain independent.

Read **AGENTS.md**, **DECISIONS.md**, **Geor-Atlas-Handbook.md** and **validation.txt** before changing this project. The older geographic pipeline remains available in rebuild.sh for work requiring the private source maps. The included compiled snapshot is sufficient for frontend development.
