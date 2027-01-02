# Site guide: how The Controls Exchange is built

Reference for anyone (Claude or a person) changing the site. It is kept up to date with every edition; the last full read-through was at edition 6.21 (December 27, 2026), edition 6.22 added the red band, edition 6.24 the objects of the main folders, edition 6.25 the pictures of the empty places, edition 6.26 the 3D icons, edition 6.39 the menu bar with two signal lines and the sun and moon. Update this file when the architecture changes. Picking the project up again? Read `START-HERE.md` first.

## 1. What the site is

A free, independent directory of BAS (building automation) training: videos, playlists and public documentation for Niagara AX/N4/N5, Honeywell Optimizer/IRM, Classic Spyder, Spyder Model 5/7, CIPer Model 10/30/50, JCI Facility Explorer/CCT, Distech EC-gfxProgram, Carrier i-Vu, Automated Logic WebCTRL, iSMA CONTROLLI, Schneider Electric EcoStruxure, Siemens Desigo and APOGEE, Trane Tracer, Delta Controls, KMC Controls, VYKON Pro and general BAS learning. It links to the original creators and never rehosts their material.

- Live site: https://albertmontilla472-creator.github.io/the-controls-exchange/
- Hosting: GitHub Pages, published from the **`main` branch, repository root**. Whatever is on `main` is live. There is no build step on the server (`.nojekyll` is present, so every file is served as-is).
- No backend, accounts, ads, trackers, embeds, web fonts or third-party scripts. The one exception is the visit counter (section 7t).

The interface is modelled on a **Niagara / Honeywell Optimizer Workbench** (menu bar, Nav tree, Learning palette, tabs, Properties inspector, status bar), restyled in the site's own red, charcoal and white. The tree mirrors Workbench: `My Host → Platform` and `My Host → Station (The Controls Exchange) → Home / Config / Files`.

## 2. Files

| File | What it is |
| --- | --- |
| `index.html` (~4 MB) | The whole learning workbench app: inline CSS, an inline JSON data block with every resource, and one inline app script. |
| `collections.html` | Index of the 19 shareable collection pages. |
| `bas-fundamentals.html`, `communication-protocols.html`, `niagara-ax.html`, `niagara-4.html`, `niagara-5.html`, `honeywell-optimizer-irm.html`, `honeywell-classic-spyder.html`, `honeywell-spyder-model-5-7.html`, `honeywell-ciper.html`, `jci-fx-cct.html`, `distech-gfx.html`, `carrier-ivu.html`, `alc-webctrl.html`, `isma-controlli.html`, `schneider-ecostruxure.html`, `siemens-desigo-apogee.html`, `trane-tracer.html`, `delta-controls.html`, `kmc-controls.html` | **Pre-rendered** static collection pages (work without JavaScript). Each has its own small CSS and a tiny search script. |
| `privacy.html`, `terms.html` | Static notices. Their text mirrors `publicSite.privacy` / `publicSite.terms` in the data (keep both in sync). Since 5.48 their `<style>` is `the-controls-exchange/tools/codex/legal.css` (only the rules these pages use, about 6 KB). No scripts. |
| `404.html` | Workbench-style "not found" page that GitHub Pages serves for any missing address. Links are absolute (`/the-controls-exchange/…`) and the CX mark is inline because the page can appear at any depth. Its only script is the theme head script (edition 5.59), so it opens in the visitor's look and mode. |
| `*-worksheet.html`, `*-workbook.html`, `*-checkout.html`, `*-checklist.html` | Printable pages for each `downloads/*.md` worksheet, made by `the-controls-exchange/tools/render-worksheets.py` (run it after editing a worksheet or bumping the edition). |
| `controls-exchange-mark.svg`, `-logo.svg`, `-icon.svg`, `favicon.svg` | Brand artwork (the red "CX" mark, Home logo). |
| `controls-exchange-share-2.jpg` | The picture for shared links, 1200×630 (light gray wall since 6.38, Albert does not want a red background): our own render of the control panel, made with `tools/panel-model/card.py`. `share-card.mjs` pins its size and checksum. A changed picture needs a **new file name**, because LinkedIn and others keep the old one by address. Keep it under 300 KB. The four worksheets carry the preview tags too. |
| `controls-exchange-logo-dark.svg`, `controls-exchange-mark-clear-dark.svg` | Light-gray twins of the Home logo and the clear mark, shown only in the dark theme (edition 5.48). The red X stays the same. |
| `icons/` | Local logo files: `creator-*.png` (128×128 creator logos), `brand-vykon.png`, `ec-gfxprogram.png`, `facility-explorer.png`, `niagara-generations.webp`, and the renders of the Home panel (`control-panel-*.webp`, section 7e). Fingerprints are pinned in `the-controls-exchange/icons-manifest.json`. |
| `downloads/*.md` | Four original study worksheets (signal path, BACnet point checkout, programming practice, LON FT-10 and Spyder field checklist). |
| `README.md` | Public project description. Each release appends an "Edition X.YZ" paragraph. |
| `SECURITY.md`, `robots.txt`, `sitemap.xml` | Security policy, crawler rules, and the list of public collection pages. |

Earlier editions used a separate local Codex source tree. Public-safe rendering modules and a public-data adapter are now in `the-controls-exchange/tools/codex/`; see **Codex tooling** below. The hosted site still has no server build step.

## 3. Content Security Policy: the #1 way to break the site

Every page has a `<meta http-equiv="Content-Security-Policy">` that allows inline code **only by SHA-256 hash**:

- `index.html` pins **two** script hashes, in document order: the JSON data block (`<script id="library-data" type="application/json">`), then the app script. It pins one style hash.
- Collection pages pin their one script and one style.
- `privacy.html` and `terms.html` have `script-src 'none'` and pin the shared style hash.
- `style-src-attr 'none'` and `script-src-attr 'none'`: **no `style="..."` attributes and no `onclick=` handlers anywhere.** Use classes and `addEventListener`.
- `img-src 'self'`: images must be local files (or inline SVG). No remote images.
- `connect-src 'none'`: no fetch/XHR.

If you change a single character inside any inline `<script>` or `<style>` (including the resource data), the hash changes. A wrong script hash makes **the whole page blank** (the app script is blocked). After any such edit run:

```bash
python3 the-controls-exchange/tools/check-site.py --fix-hashes
```

Privacy and terms use `legal.css` (edition 5.48); the generator writes it and its hash. If a change to the main CSS should also show on those two pages, update `legal.css` to match.

## 4. The data model (`index.html` → `<script id="library-data">`)

One JSON object. It round-trips byte-for-byte with:

```python
json.dumps(data, ensure_ascii=False, separators=(",", ":"))
```

Always write it back that way (compact, real Unicode characters such as ’ and ·, no `\u` escapes). Never put `</` inside a string.

Top-level keys:

| Key | Purpose |
| --- | --- |
| `groups` (15) | One per track: `niagara`, `optimizer`, `spyder`, `jci`, `distech`, `ciper`, `bas`, `isma`, `carrier`, `alc`, `schneider`, `siemens`, `trane`, `delta`, `kmc`. Name, intro, main source, note. |
| `items` (411) | Every learning resource (see below). |
| `sessions` (7) | Beginner study sequence blocks (Home "New to BAS?" route). |
| `programming` (6) | Programming paths: `kitcontrol`, `niagara-program-objects`, `irm`, `classic-spyder`, `cct`, `gfx`. Each lists resource ids in order. |
| `recommended` | `publishers` (all credited creators; `check-site.py` prints the number): name, channel, website, focus, description, access, scope. |
| `news` | Dated BAS news & references (18 items on December 28, 2026) plus review date. |
| `niagara5` | Release watch cards. |
| `software` (8), `downloads` (4) | Free tools and the original worksheets. |
| `sources` (10), `learningCards` (3) | Sources & updates page and Home cards. |
| `niagaraGenerations` (3) | `ax`, `n4`, `n5` labels and descriptions. |
| `collectionPages` (19) | Static page file → workbench folder id. |
| `release` | `version`, `updated`, `changes` of the current edition. |
| `maintenance` (65) | Full release history, newest first: `version`, `date`, `review`, `changes`. Shown on Sources & updates. |
| `publicSite` | Brand, title, description, repo URLs, `updated`, and the privacy/terms text. |
| `security.approvedHosts` | Allowlist of link hostnames. **A URL whose host is not listed renders as `#`.** |
| `retiredResourceIds` | Ids that were removed. They are reserved forever so old saved notes never attach to a different resource. |

### A resource record (`items[]`)

```json
{
  "id": "N90", "track": "niagara", "title": "…", "url": "https://…", "source": "https://…",
  "type": "Video | Supporting documentation | Playlist | Video library | …",
  "duration": "12 min | PDF reference | …", "minutes": 12,
  "focus": "What to learn from it (one sentence, imperative).",
  "note": "Scope, version caveats, licensing context.",
  "metadata": { "provider": "…", "tool": "…", "generation": "…", "stage": "…", "version": "…",
                "format": "…", "topic": "…", "niagaraVersions": ["n4"], "publishedAt": "2020-11-12" },
  "provider": "…", "tool": "…", "generation": "…", "stage": "Foundation | Next | Advanced | Reference",
  "version": "…", "format": "Tutorial | Lesson | Reference | Webinar | Class recording | Podcast | Feature demo | Playlist | Collection | Overview",
  "topic": "Programming | Graphics | Commissioning | …",
  "trackName": "Niagara training",
  "access": "Public link", "accessLabel": "Public link",
  "checked": "October 30, 2026",
  "added": true, "addedEdition": "5.35",
  "cue": "…", "publicFree": true, "accessDisplay": "Free public resource", "newInEdition": false,
  "practiceAccess": "Learning material is free to view. …"
}
```

Rules:

- **Ids are permanent.** Prefix by track: `N` niagara, `H` optimizer, `S` spyder, `C` ciper, `J` jci, `D` distech, `B` bas, `V` carrier (i-Vu), `A` alc (Automated Logic WebCTRL), `I` isma (iSMA CONTROLLI), `E` schneider (Schneider Electric EcoStruxure), `G` siemens (Siemens Desigo / APOGEE), `T` trane (Trane Tracer), `L` delta (Delta Controls), `K` kmc (KMC Controls), then a number. Use the next free number (`check-site.py` prints them). Never renumber, never reuse a retired id. Browser study notes are keyed by id.
- The **flat fields duplicate `metadata`** (`provider`, `tool`, `generation`, `stage`, `version`, `format`, `topic`, plus `niagaraVersions`, `ciperModels`, `serviceModules`, `platformSections`, `publishedAt` when present). Keep both identical; the checker enforces it.
- `trackName` must equal the matching `groups[].name`.
- `checked` is the date the link was verified, written like `October 30, 2026`.
- `addedEdition` must be an edition in `maintenance`; that is how Home's "Recently added learning" dates appear. Use the true addition edition and don't change it later.
- `format: "Reference"` means documentation (listed under Documentation / PDFs, document icon). Everything else is a video or collection.
- `cue` is derived from format: videos use "Watch and explain the signal path, then note one thing you would test at the equipment."; references use "Find the matching task in this reference and check its documented release and hardware scope."; playlists/collections use "Use this collection to choose a lesson that supports the sequence or problem you are working on."
- `practiceAccess` default: "Learning material is free to view. Repeating vendor-tool demonstrations may require licensed software and compatible hardware." (BAS track and VYKON Pro have their own wording; copy from a sibling record.)
- Track-specific fields: Niagara needs `niagaraVersions` (`ax`/`n4`/`n5`); CIPer needs `ciperModels` (`30`/`50`); VYKON Pro uses `serviceModules: ["vykon-pro"]`; Platform lessons use `platformSections` (`commissioning`, `software-manager`, `tcp-ip`, `backup`, …); PLC lessons use `plcs` (`honeywell-qronox`), in both the flat fields and `metadata`; wall-module resources use `wallModules` (`honeywell-tc500`, `honeywell-tr100`, …), also in both.
- Only **free, public** material. No paid courses, enrollment catalogs, partner-only or login-gated material, no affiliate links.

## 5. How the Nav tree is built (automatic)

The app script builds the folder tree from the data at load time (`addFolder(...)` calls). You rarely edit the tree directly:

- `Drivers` → `Communication protocols` (first; see below), `Niagara` (→ AX / N4 / N5 → Videos & collections → per-tool → per-topic folders, plus Documentation), `Honeywell` (→ Optimizer/IRM, Spyder, CIPer → Model 10 / Model 30 / Model 50, then Wall modules, then I/O modules last), `JCI`, `Distech`, `Carrier i-Vu`, `iSMA CONTROLLI` (edition 5.57, directly below Distech), `Carrier i-Vu`, `Automated Logic WebCTRL` (edition 5.57), then the edition 5.58 US brand folders in this order: `Schneider EcoStruxure`, `Siemens Desigo / APOGEE` (one folder with Desigo and APOGEE tool subfolders), `Trane Tracer`, `Delta Controls`, `KMC Controls` (Albert's placement: below Automated Logic), and `PLC` (always last; see below). Each brand folder uses the manufacturer's official logo (`icons/creator-<brand>.png`) and a `trackSearch` label so search finds it by brand and product names. Each distinct `tool` in a track gets its own folder, and a tool folder gets topic subfolders when its resources span more than one `topic`. (For Niagara, tool folders are built from videos only and sit under each generation's Videos & collections.)
- `Services` → Alarms, Histories, Schedules, Security, Tags / queries (by `topic`), and VYKON Pro (by `serviceModules`).
- `Platform` → Commissioning Wizard, Software Manager, TCP/IP Configuration, Backup & restore (by `platformSections`), Documentation.
- `Communication protocols` (first under `Drivers`) → Wireless (LoRaWAN, LoRa radio, LumenRadio), BACnet (General, IP, MS/TP), Modbus (General, TCP, RTU), Lon (General, FT-10, IP-852) N2 and OPC UA (last, edition 5.52; flat like N2, protocol value `opcua`, icon `protocol-opcua` = the OPC Foundation's square "OPC" site-icon mark, also used as the OPC Foundation creator icon). Membership comes from `protocols` (the family) and `protocolSections` (one of `wireless-lorawan`, `wireless-lora-radio`, `wireless-lumenradio`, `bacnet-general`, `bacnet-ip`, `bacnet-mstp`, `modbus-general`, `modbus-tcp`, `modbus-rtu`, `lon-general`, `lon-ft10`, `lon-ip852`). `*-general` holds resources that cover both connection types or don't say which. Each folder lists its resources directly, videos first; a section folder appears only when it has resources. N2 has no sections. Every protocol folder uses the protocol owner's mark (`nodeIcon` fixed map). Old `protocol-*-videos` / `-docs` links redirect to their protocol folder. Shared lessons retain one id.
- `PLC` (last under `Drivers`, edition 5.46) → `Honeywell QronoX` (`plc-honeywell-qronox`, Honeywell mark; the folder icon `plc` is an original Lucid DIN-rail PLC). Membership comes from `plcs` (like `protocols`); `plcsOnly`/`plcFamily` in `folderAllows`. PLC lessons live in track `bas` with their own `tool` (`QronoX PLC`, `IEC 61131-3 programming`), so they stay out of BAS fundamentals/advanced and `bas-fundamentals.html` (`excludePlcs`). QronoX material comes first; general IEC 61131-3 / CODESYS lessons follow and are labeled general in `generation`, `version` and `note` (Albert, November 14, 2026). The search label is `QronoX PLC (Honeywell, Saia PCD3.M6893)` so plain “QronoX” finds the folder first. A new PLC family needs a new `plcs` value, a folder in the app and the `security.mjs` allowlist.
- `Wall modules` (last under `Honeywell`, edition 5.65; Albert, December 22, 2026) → one folder per model: TC500, TC300, TR100, TR120, TR70/TR71/TR75 (Zio), TR40/TR42 (Zio Lite), TR50 (IAQ sensor), TR21–TR24, T7460 (legacy). Container id `honeywell-wall-modules` (`wallModuleBrand:'honeywell'`), model folders `honeywell-wall-<model>` (`wallModule`, `expandResources`, full `searchLabel`); the model list sits in the app next to the folder. Membership comes from `wallModules`, like `plcs`. New wall-module resources live in track `bas` with tool `Honeywell wall modules` and topic `Wall modules`, so they stay out of BAS fundamentals/advanced and `bas-fundamentals.html` (`excludeWallModules`). Existing Spyder and Optimizer wall-module resources keep their places and also carry `wallModules`. Folder icon: the Lucid `wall-module` icon. Search folds “TC 500”, “TR-50” into `tc500`, `tr50` (`searchName` / `search-matching.mjs`). A new model needs a model entry in the app list and its value in the `security.mjs` allowlist. Albert wants the same Wall modules and I/O modules structure for the other brands (confirm brands and models with him first).
- Brand `Wall modules` and `I/O modules` folders (edition 5.66; Albert, December 22, 2026: same structure as Honeywell for the other brands, JCI and Distech first). Items use the brand's own track (`jci`, `distech`), tool `Wall modules` or `I/O modules`, and topic = the model folder name, so the normal tool loop builds `tool-<track>-wall-modules` / `tool-<track>-i-o-modules` with one topic folder per model (`tool-<track>-wall-modules-<slug(topic)>`). They sit last in the brand folder because the items are appended last. The `modelFolders` map in `app.js` (just above `addFolder('honeywell',…)`) gives each of those tool folders its description, full `searchLabel` and the model order with per-model descriptions; tool folders without an entry keep alphabetical topics. To add another brand: add items with that track and tool, add a `modelFolders` entry, and add spelling variants to the shared normalizer. Models with no free resources get no folder (left out in 5.66: JCI XT-9100/XP, Distech EC-Smart-Sensor). JCI portal guides with several revisions need the versioned URL (e.g. `/J`, `/15.0`): the unversioned link asks visitors to log on. Distech documents link the `docs.distech-controls.com` viewer pages (`/v/u/en-us/<file>.pdf` or `/r/<doc>`); `www.distech-controls.com` refuses automated checks and `docs-be` is not public.
- Honeywell `I/O modules` (edition 5.67; Albert, December 23, 2026: right after Wall modules) works like Honeywell Wall modules: items use track `bas`, tool `Honeywell I/O modules`, topic `I/O modules`, and an `ioModules` list (`honeywell-optimizer-advanced`, `honeywell-panel-bus`, `honeywell-ciper30`, `honeywell-sylk`; allowlisted in `security.mjs`). Container `honeywell-io-modules` (`ioModuleBrand:'honeywell'`), model folders `honeywell-io-<model>` (`ioModule`), `points` icon; existing Optimizer, CIPer and Spyder records can carry `ioModules` too (H07, H22, C23–C25, C27–C30, S10). Excluded from `bas-fundamentals.html` (`excludeIoModules`). Honeywell hosts the legacy Panel Bus module documents only under the CentraLine brand (CLIOP); XF-branded copies exist only on distributor sites. PUC5533-EM2 / PUC6002-EM2 belong to Honeywell China's PUC/PEC series, not Optimizer Unitary, so they were left out; no free video covers Honeywell's I/O modules beyond the Broudy Precision lessons already listed.
- Siemens and Schneider `Wall modules` and `I/O modules` (edition 5.68; Albert, December 23, 2026) follow the edition 5.66 brand pattern with tracks `siemens` (`G` ids) and `schneider` (`E` ids). Two additions: a model in `modelFolders` may be `[description, searchLabel]`, so searching a part number (UI-16, TXM1.8U, SXWS, 421A) finds its folder; and a resource with a `moduleFolders` list (allowlisted in `security.mjs`) also shows in that module folder while it keeps its own tool and topic (G25 in TX-I/O, E07 in SE8000). Siemens documents link to `sid.siemens.com/v/u/<number>` (public, no login; some are MP4 tutorials). Schneider documents link to `download.se.com/files?p_Doc_Ref=<reference>`, which always serves the newest revision, so check the version label now and then. Schneider's WebHelp answers plain requests but refuses headless browsers; don't work around that.
- Trane, Delta Controls, KMC Controls, iSMA CONTROLLI, Carrier and Automated Logic `Wall modules` and `I/O modules` (edition 6.5) follow the same pattern (`T`, `L`, `K`, `I`, `V`, `A` ids). New in this edition: the tool loop always puts `Wall modules` and then `I/O modules` last in a brand folder, whatever the item order; `moduleFolders` also works across brands (Carrier guides V14, V15 and others show under Automated Logic, because both sell the same ZS sensors and touchscreens; `resourceMatches` lets a shared item pass the track filter); and two old iSMA folder ids redirect to `tool-isma-i-o-modules-mini-mix-and-max-modules`. Delta Controls keeps data sheets behind a license screen and wiring guides behind a partner login, so its folders are short: link to its product pages, never to the gated PDFs. Carrier PDFs come from `www.shareddocs.com` (public; the server answers 404 to range requests, a plain request works). Check the footer before listing a Carrier manual: some are marked proprietary and confidential and stay out. Trane documents carry the revision letter and date in the file name, so an update has a new address.
- General BAS Learning `Panel and field wiring` (edition 6.6, folder `general-bas-wiring`, last child of `general-bas`) holds brand-neutral wiring lessons: track `bas`, tool `Panel and field wiring`, ids from `B195`, one subfolder per `topic` (`general-bas-wiring-<slug>`), made in the block marked Edition 6.6 in the app script. Lessons of brand folders join with `moduleFolders` (ids allowed in `security.mjs`), and the folder lists its own lessons first. `bas-fundamentals.html` shows them too. When a video's length is unknown, `duration` is `Length not listed` and `minutes` stays null. Add a new lesson to the topic folder it fits, with a neutral note, and keep brand wiring videos in their brand folder with a `moduleFolders` entry.
- Official Tridium videos (edition 6.7, `N136` to `N239`, format `Tutorial` for PRO TIPS and `Webinar` for TridiumTalk). Titles and lengths come from Tridium's public YouTube playlists (PRO TIPS, TridiumTalk, Niagara Cloud Suite); summaries come from Tridium's event pages (`www.tridium.com/us/en/services-support/events/...`) and Tridium University's public course pages. YouTube answers many page requests in a row with a rate limit: read playlist pages, not every watch page. Left out on purpose: product spotlights of other companies, sales talks, translated copies and talks that a newer one replaces. New topic folders come from `tool` and `topic` as before: tool `Niagara Cloud Suite` (four topics), topics `Analytics` (also under Services), `Access control` and `Containers and licensing`. `niagaraTopicText` in the app script holds the sentence on top of each N4 topic folder, and the block marked Edition 6.7 before the quick index adds search words per folder (`searchAlso`). Quick search ranks whole words (`wholeWords`) before parts of words, so "COV" comes before "Discovery".
- Written guides (edition 6.8, `N240` to `N276`, `B230` to `B250`, `I60` to `I97`). Forest Rock (`docs.forestrock.co.uk`, a British distributor, robots.txt allows all) has no dates on its pages, so the version says `No date shown`. Left out on purpose: how to get into a station or platform without its password, thin pages, sales and news pages, and write-ups of PRO TIPS videos that are already listed. iSMA CONTROLLI manuals come from `icdocs.ismacontrolli.com`; the revision in the address changes with each new release, so check these links when the maker updates a manual. `niagara-n4-docs` has subject folders `niagara-n4-docs-<topic>` for each station topic with two or more documents, plus `-platform` and `-vykon-pro`; the parent still lists everything, and `niagara-n4-network` keeps the Niagara Network guides. `modelFolders` in the app now also gives the iSMA tool folders an order and a sentence per subject. Search words that a title does not have go in `lessonWords` (resource id to words) next to `searchAlso` (folder id to words).
- How-to articles (edition 6.9, `N277` to `N319`, `B251` to `B271`, `I98` to `I105`). Innon Energy (`know.innon.com`, a distributor in the UK) answers one practical question per article. Most pages have no date, so the version says `No date shown`, with the Niagara version when the article names one. Left out on purpose: reprints of Tridium and Niagara Central pages, password and passphrase recovery, sales pages, quick starts for the distributor's own software and fixes for versions that are long replaced. `niagara-n4-docs-px` and `niagara-n4-docs-workbench` collect the documents of the tools `Niagara PX` and `Niagara Workbench`. `docsText` in the app holds the sentence of each subject folder.
- Order of the top search (editions 6.9 and 6.11): exact name, folders that start with the words, then up to two folders that contain the words, then lessons that start with the words, then everything else by name. Without this rule a growing number of lessons pushed the folder about a subject down.
- HVAC control sequences (edition 6.10, `general-bas-sequences`, `B272` to `B365`). Built like Panel and field wiring: tool `HVAC control sequences`, one folder per `topic`, id `general-bas-sequences-<slug>`. Lessons of other folders join through `moduleFolders` (the ids are listed in `security.mjs`), and the folder shows its own lessons first. The re-tuning guides and courses are from the Pacific Northwest National Laboratory (`www.pnnl.gov`, 10 seconds between requests). Universities change the addresses of their standards when they publish a new version, so check those first when a link fails. Left out on purpose: the site of Lawrence Berkeley National Laboratory for buildings and the site of ASHRAE (their rules do not allow automated reading), Trane newsletters on chilled water (the addresses on Trane's own list do not open), and documents without a clear owner.
- Networks and cybersecurity (edition 6.11, `general-bas-networks`, `B366` to `B412`; `B413` to `B431` went to the BACnet folders and BAS advanced). Built like Panel and field wiring: tool `Networks and cybersecurity`, one folder per `topic`, id `general-bas-networks-<slug>`. BACnet/IP and BACnet/SC lessons also carry `protocols` and `protocolSections`, so they show under Drivers > Communication protocols > BACnet > IP. A subject folder shows the lessons of its own topic first. Only papers from bacnet.org without a notice against distribution are linked one by one. The ASHRAE Journal reprints there carry such a notice, so only the bibliography page is linked. Left out because the sites do not allow or answer automated reading: CISA, the main WBDG site, the Optigo help center, the KMC blog and the download pages of Schneider Electric.
- Projects and service and Hands-on labs (edition 6.12, `general-bas-projects` and `general-bas-labs`, `B432` to `B600`; from `B546` on the lessons went to Panel and field wiring, HVAC control sequences, ASHRAE, BAS fundamentals and BAS advanced). Built like Panel and field wiring: the tool has the name of the folder, one folder per `topic`. The topic `Troubleshooting` has the tool box icon everywhere on the site since then. The columns of Steven R. Calabrese carry his name as a search word. Wake Tech lab sheets are under CC BY-NC-SA 4.0, we only link to them. Left out because the sites refuse automated reading or need an account: OSHA, CDC/NIOSH, the PNNL report server, ATE Central, HeatSpring and the FEMP course. The page of PNNL about variable speed drives answers 403.
- `Niagara N4` → `Niagara Network` (`niagara-n4-network`, edition 5.51, after Videos & collections and Documentation): every N4 resource with topic `Niagara Network` (JACE-to-Supervisor connections), videos first, then guides. The auto topic folder for that topic under the Niagara station tool is skipped so it appears once. Search label "Niagara Network: JACE to Supervisor"; the search normalizer joins "Niagara network" and "NiagaraNetwork".
- `General BAS Learning` → `BAS advanced` (track `bas`, tool `General BAS learning`, newest `publishedAt` first) and `BAS fundamentals` (tool `BAS fundamentals`).
- `Controls Standard` (folder id `controls-standard`, edition 5.58) sits directly below `General BAS Learning` under Config, as its own folder (Albert: "Below General learning"). It holds the `ASHRAE` folder (folder id `general-bas-ashrae` kept from edition 5.57 so links and notes still work; track `bas`, tool `ASHRAE standards and guidelines`, in id order: Guideline 36 videos, then other standards, then documents). Uses ASHRAE’s official logo (`icons/creator-ashrae.png`). Only free explainers and public documents; ASHRAE’s standards and guidelines themselves are paid and never linked. Search maps Guideline 36, Standard 36, GL36 and G 36 to `g36`.
- Home tiles (`homeSystems` in the app, look in section 7e): Niagara, Optimizer/IRM, Classic Spyder, JCI, Distech, Communication protocols, PLC, Documentation, Program Simulators (counts its simulators) (edition 5.48 added the two Drivers sections; container tiles show their resource totals).
- Topic folders Wall modules, Backup / restore and Software modules have their own icons (`wall-module`, `backup`, `software`); brand subfolders keep their owner's mark.
- `Programming` → one folder per `programming[]` path (six since 5.46; `Niagara Program Objects` sits directly below kitControl at Albert’s request and uses the Niagara mark).
- `Program Simulators` (edition 5.69; Albert, December 25, 2026) sits under Station, right below Config and beside it, not inside it: one container folder per brand (`simulator-honeywell`), then one folder per tool (`simulator-honeywell-irm`, and `simulator-honeywell-spyder`; since edition 5.70 `simulator-schneider` > `simulator-schneider-ebo`; since 5.72 `simulator-niagara` > `simulator-niagara-kitcontrol`; since 5.73 `simulator-carrier` > `simulator-carrier-snap`, shown as Carrier/ALC > Snap/EIKON since 5.74; since 5.76 `simulator-jci` > `simulator-jci-cct`; since 5.77 `simulator-distech` > `simulator-distech-gfx`; since 5.78 `simulator-siemens` > `simulator-siemens-ppcl`; since 5.79 `simulator-honeywell-qronox` under `simulator-honeywell`). A tool folder has `page: '<file>.html'`; clicking it leaves the workbench for that page, Ctrl-click opens a new tab, and a direct `#library/simulator-…` link shows its parent folder. `searchAlso` holds extra search words. Shortcuts: a Home tile and a Learning palette link after Beginner study sequence. See §7d.
- `Files` → Documentation, Recommended resources, Software & worksheets. `History` → Controls news, Release watch, Sources & updates.

So a new `tool` or `topic` value creates a new folder. Reuse existing values unless a new folder is intended. Folder icons come from `nodeIcon` (topic → tool → keyword fallbacks).

Deep links are `index.html#<view>/<folderId>`, e.g. `index.html#library/niagara-n4`. Static pages link to these. **Don't rename folder ids.**

Count badges show immediate contents. They are computed, never hand-typed.

## 6. Icons and logos

- Interface/function artwork is original: 3D pictures from our own models since edition 6.26 (section 7e, "Icons that move"), addressed in `iconArt`; reviewed manufacturer/protocol marks identify their learning subjects. Local logo files are pinned separately.
- **Design tokens and readability** (edition 5.48): shared colors live as `--cx-*` custom properties in `:root` (brand red, menu red, accent red `--cx-accent` #a82821 for links, buttons and focus rings, charcoal, slate muted, surfaces, lines). Near-identical hex values were merged (perceptual difference under 2.3, invisible), cutting 268 distinct colors to 140. Use a token or an existing value instead of a new hex. Every text color meets WCAG AA 4.5:1; the menu red is `#e12f23` so its white labels pass. No visible text below 10px; main-pane captions are 11px; tree counts and chrome keep the compact 5.41 sizes. Numbers use tabular figures. The readability rules are one commented block at the end of the stylesheet.
- **Home graphic is our own 3D control panel** (edition 6.0; a line drawing from 5.48 to 5.79). See section 7e. Don't put manufacturer names or logos on it. Brand red belongs to the CX mark.
- **Nav tree builds on demand** (edition 5.48): only My Host and Station are built at load. Every other folder is a `<details data-lazy>` whose contents `openBranch()` builds the first time it opens (arrow, keyboard or `renderFolderChrome` revealing ancestors top-down). Home also skips building the hidden lesson list. Home went from about 17,500 to 3,500 page elements. Test helpers that open folders must open them in order and let each build.
- **Interface icons are Lucid-style** (edition 5.42). Since edition 6.26 they are small 3D objects in the same colors. The marks that are still drawn (Honeywell controllers, Spyder) are original inline SVGs that fill with shared gradients `url(#cxl-*)` (gray metal, gold, blue, red, paper, folder yellow…). The gradients are defined once per page in `<svg class="icon-defs">`: at the top of `<body>` in `index.html`, and via `ICON_DEFS` from `tools/codex/icons.mjs` in collection pages. Never put gradient definitions inside an individual icon (repeated ids break when an icon is hidden). Product drawings (Optimizer, IRM, Spyder, CIPer, controller, lineup) and the Honeywell mark are not part of the Lucid set. Redrawn with more detail in 6.1; how they move is in section 7e.
- **Optimizer Workbench colors and shapes at compact sizes** (edition 5.43): one desktop-only block at the end of the stylesheet (`@media(min-width:651px)`) sets colors and shapes only: #f3f3f3 title bar, inset red menu bar (#ec3125, rounded bottom corners), #ebebeb toolbar, #6d6e77 location bar, charcoal #333 frame and status bar, tabbed "▾ Nav" headers. All sizes are the edition 5.41 ones from the older rules (22/30/30/26px chrome, 24/26px pane headers, 25px tree rows at 12px, 260px default Nav width). Albert rejected larger sizes; measure against 5.41 before changing any size. Phones keep the mobile rules.
- **Desktop scale** (edition 5.53): screens 1200px and wider draw the workbench at 112.5% (`@media(min-width:1200px){body.learning-workbench{zoom:1.125;height:calc(100dvh / 1.125)}}`), matching the old 90% view at 125% browser zoom, at Albert's request. 651–1199px keep the 90% rule below; phones (under 651px) have no zoom. Pointer math reads the computed zoom (`uiZoom`), so no other code depends on the number.
- **90% scale on desktop** (edition 5.44, now 651–1199px only): `@media(min-width:651px){body.learning-workbench{zoom:.9;height:calc(100dvh / .9)}}` makes the default view match 90% browser zoom (sizes above are the unscaled CSS values). The height compensation keeps the docked layout full-height. Pointer-based resizing divides mouse distances by `uiZoom()`; keep that if you change the dividers. Phones are not scaled.
- **Brand mark files:** `controls-exchange-mark.svg` (white rounded tile) is the favicon; `controls-exchange-mark-clear.svg` (same mark, transparent) is used on the page: title bar, Nav selector and collection-page header.
- **Change history** (Home, bottom): rendered from `maintenance[].publicSummary`; editions without one are not shown.
- **Nav tree and Learning palette scrolling** (edition 5.42): rows keep their full names (`width:max-content` on the top-level rows, no ellipsis on `.folder-name`), so `.track-nav` and `.palette-body` scroll horizontally with thin gray scrollbars (`scrollbar-color` plus `::-webkit-scrollbar` for Safari). Folder counts are `position:sticky; right:0` so they stay visible while scrolling.
- **Every folder opens in the tree** (edition 5.43): `treeMarkup` lists a folder's own resources (videos first, then documents) whenever it has no visible subfolders and is a `library` or `docs` view, as well as for folders marked `expandResources`. Only Home stays a plain row. Count badges are unchanged by this.
- **Current-folder marker** (edition 5.63): the Nav tree row of the folder open in the main pane (`aria-current=page`, set in `renderFolderChrome`) shows a 3px inset accent bar and a darker, semibold name, with no fill (Albert's neutral-selection rule from 5.21 still holds for the Learning palette and list rows). Light rule after the "neutral selection" block in the stylesheet; look and dark twins are generated, with hand dark rules for the bar color (link tint of each look).
- **Expanding is arrow-only** (edition 5.45): `openFolderEvent` calls `preventDefault()` for clicks on a folder `summary` outside its `[data-disclosure]` triangle, so the native `<details>` toggle only happens from the triangle. A `keydown` handler on `#track-nav` maps ArrowRight/ArrowLeft to expand/collapse. Tree lessons open Properties in any folder that lists them (`folderAllows`, not `expandResources`).
- Wide wordmarks (Modbus, LoRaWAN, LoRa) are 192×72 files shown in a 40×18 slot via `.wb-icon-protocol-*` CSS rules; square marks use the normal 16×16 slot. White-only official marks sit on their owner's background color (LoRaWAN on LoRa Alliance blue #009FE3, LoRa on dark).
- Video rows show the **creator's logo** via `creatorIconByProvider` (provider name → icon key). The key is either an `iconArt` entry or `icons/<key>.png`. Documents always show the document icon. Unknown or unverified creators show the generic video icon. Don't guess a logo.
- New logo: verify it is the creator's real mark, save it as a 128×128 PNG in `icons/`, add the mapping, then run `check-site.py --write-icon-manifest` to pin it.
- Manufacturer marks (Honeywell, Niagara AX/N4/N5, Facility Explorer, EC-gfxProgram, VYKON, JCI, Distech, Carrier, Automated Logic) are used only to identify products. Terms & notices says they imply no endorsement.

## 7. Browser storage (never break it)

| Key | Holds |
| --- | --- |
| `albert-controls-study-v1` | Saved lessons, studied marks, notes (by resource id). |
| `albert-ame-controls-study-v1` | Legacy key, read as a fallback when the current key is empty. Cleared together with it. |
| `controls-exchange-sidebar-width-v1` | Sidebar width preference. |
| `hvac-smarty-pants-explorer-split-v1` | Tree/palette split (legacy name, kept on purpose). |
| `controls-exchange-theme-v1` | `dark` when the visitor chose Dark mode (edition 5.48); removed when they switch back. Read by the head script on every page. |
| `controls-exchange-look-v1` | `lucid`, `zebra`, `distech` or `indigo` when the visitor chose that look under Tools > Theme… (edition 5.59); removed for CX Original, the default. `distech` is shown as Evergreen since 6.26. Indigo had another value until 6.26, and the head script turns any unknown value into `indigo`. Read by the head script on every page. |
| `controls-exchange-irm-sim-v1` | IRM simulator (edition 5.69): the practice program with its points, the taught program, values written to points and objects, hand-set inputs, the last snapshot, and the open tabs and panes. Written only after the visitor starts using the simulator; File > Erase Saved Work removes it. |
| `controls-exchange-ebo-sim-v1` | EBO simulator (edition 5.70): the practice server with its programs, points, values, schedules, alarms, bindings and binding templates, unsaved drafts, the user's macros, and the open windows and pane sizes. Written only after the visitor starts using the simulator; File > Erase Saved Work removes it. |
| `controls-exchange-spyder-sim-v1` | Spyder simulator (edition 5.71): the practice device with its program, the downloaded program, forced values, hand-set inputs, the visitor's library, Watch Window, simulation settings, and the open tabs and panes. Written only after the visitor starts using the simulator; File > Erase Saved Work removes it. |
| `controls-exchange-kitcontrol-sim-v1` | kitControl simulator (edition 5.72): the practice station with its program, overrides, sensor values and status set on the I/O tab, the clock, and the open tabs and panes. Written only after the visitor starts using the simulator; File > Erase Saved Work removes it. |
| `controls-exchange-snap-sim-v1` | Snap/EIKON simulator (edition 5.73): the open control program with its undo-free last state, input values, favorites, options and panes. Programs saved before the redraw of 5.74 still open; only their zoom, grid and palette family start new. Written only after the visitor starts using the simulator; File > Erase Saved Work removes it. |
| `controls-exchange-cct-sim-v1` | CCT simulator (edition 5.76): the open system with its controller, the systems saved by name in this browser, custom modules, simulation options, break conditions, favorites and pane sizes. Written only after the visitor starts using the simulator; File > Erase Saved Work removes it. |
| `controls-exchange-gfx-sim-v1` | EC-gfxProgram simulator (edition 5.77): the open project with its device, resources and I/O settings, projects and pieces of code saved by name in this browser, watch list, view options and pane sizes. Written only after the visitor starts using the simulator; File > Erase Saved Work removes it. |
| `controls-exchange-ppcl-sim-v1` | PPCL simulator (edition 5.78): the field panel with its devices, points, programs and clock, unsaved text, editor settings and pane sizes. Written only after the visitor starts using the simulator; Setup > Start over removes it. |
| `controls-exchange-qronox-sim-v1` | QronoX simulator (edition 5.79): the project (programs, modules, tasks, libraries), input values, watch lists, breakpoints and window sizes. Written only after the visitor starts using the simulator; File > Start Over removes it. |

Never rename these keys. Nothing is written just by browsing, only when the visitor saves something.

## 6a. Keep pages light (edition 5.50)

Albert wants each page to carry just the right amount of information. Since 5.50 these data fields stay in the library data but are **not shown**: news `why` ("For your work"), software `lab` ("First lab"), programming `exercise` ("Practice it"), `niagara5.study` and `niagara5.resources` ("What to study now"), creator `access`, `scope` and `checked`, resource `practiceAccess`, and event `topics`. "Report via Gmail" appears only in a resource's Properties, not on every list row. Properties shows `accessDisplay`, `access` only when it says more than "Public link", and the resource's own `note`. Home news cards show brand, title, date and status. Don't bring these back without asking Albert. New entries may still fill the fields (validation expects them), but keep new on-page text short.

## 7a. Dark theme (edition 5.48)

- **Tools > Dark mode** (named Dark theme before 5.59) toggles it, as does the Dark switch in the title bar (`data-command="theme"`, `aria-pressed`, "On" when active). Search finds it as "Dark theme" (also "dark mode", "theme"), and choosing that result toggles it.
- **The dark rules are generated, never hand-written.** `tools/codex/theme.mjs` reads the light stylesheet and writes a twin rule under `:root[data-theme="dark"]` for every color declaration, after the marker comment `/* Dark theme: generated … */`. Colors are mapped by job: backgrounds go dark, text goes light, lines go mid-gray; saturated colors used as backgrounds (menu red, red buttons, selection blue) stay as they are; colored text gets a lighter tint of the same hue. The generator runs it for `index.html`, the collection pages and privacy/terms; `render-worksheets.py` calls `tools/codex/theme-cli.mjs` for the worksheet pages. `404.html` is static: if its CSS changes, rebuild its style with `node the-controls-exchange/tools/codex/theme-cli.mjs dark` and run `check-site.py --fix-hashes`.
- **Every border, background, outline, box-shadow and text-color declaration gets a dark twin** (edition 5.49), including ones with no color such as `border:0` or `background:none`. The twins carry more specificity than the light rules, so a later light "reset" with no twin would lose to an earlier rule's twin. That is what drew boxes around the tree arrows in 5.48.
- **Dark surfaces** (5.49): grays share one cool tint (hue 255°). Pale light-theme surfaces step up from the page (`#1e2023`), so headers, hover and selection read clearly. Pale blue tints keep their blue, so search, menu and list highlights look selected. Dark-only polish lives at the end of the light source as `:root[data-theme="dark"] …` rules: rounded logo tiles, softer link underlines and a slightly dimmed Home graphic.
- **Edit only the light CSS.** To fix one color in dark, add an entry to `DARK_OVERRIDES` (`'role:#light': '#dark'`). Rules whose selector mentions `data-theme` or matches `DARK_KEEP` (white backings behind creator logos, the Home graphic) are skipped. Extraction strips the dark block, so the source `styles.css` stays light-only.
- **No flash:** a tiny head script (`THEME_BOOT`, `<script id="theme-boot">` in `index.html`) sets `data-theme` before the page paints; its hash is in every page's CSP.
- **Logos:** images that are charcoal on light have a `theme-light`/`theme-dark` pair; CSS hides the one that doesn't match.
- **Check both themes** after any visual change: the axe pass must be clean in light and dark (set the storage key to `dark` before loading to test dark).


- **Tools menu holds settings only** (edition 5.60): Theme… and Dark mode, nothing else. Albert's rule: Tools is for things that change the website itself, not shortcuts to lessons. Programming paths, the Beginner study sequence and Software & worksheets are reached from the Nav tree (Config > Programming, Config > Beginner study sequence, Files > Software & worksheets), the Learning shortcuts and the top search.

## 7a2. Looks: Tools > Theme… (edition 5.59)

- **Five looks, each with a regular and a dark mode:** CX Original (the default, saved as no value, called Optimizer until 6.25: red menu bar, light gray panes), Lucid (classic Niagara Workbench: khaki panes, blue highlights), Zebra (white and gray panes, dark drop-down menus, blue highlights), Evergreen (value `distech`, called Distech until 6.25: slate bars, navy location field, green) and Indigo (indigo rounded menu bar with the crimson-to-orange stripe, purple frame; lavender accent in dark). Albert's rules: no other looks for now, icons stay the same in every look, the CX logo stays in every look, and Evergreen is colors only. The names CX Original and Evergreen came with 6.26. Indigo had the name and the logo of a company until then. Albert wanted both gone and the design kept, so **no theme names a company or shows its logo**.
- **Where:** Tools > Theme… opens a small dialog (Look and Mode); Tools > Dark mode and the **Dark** switch at the right of the title bar toggle dark in any look. Search "lucid theme", "zebra theme" and so on switches looks; "dark mode" still toggles dark.
- **How it works:** the head script sets `data-look` on `:root` from `controls-exchange-look-v1` (Optimizer sets none) and `data-theme="dark"` as before. `tools/codex/theme.mjs` holds the `LOOKS` table (each look's colors and how dark mode tints them) and writes a light and a dark twin for every color rule, as it does for dark mode: light `:where(:root[data-look="x"]) …`, dark `:where(:root[data-look="x"]):root[data-theme="dark"] …`. Hand rules for a look go in `styles.css` as `:root[data-look="x"] …` (frame, location field, tabs, the pills and gradient of Indigo); their dark twins are made automatically. A one-off dark fix goes as `html:root[data-look="x"][data-theme="dark"] …`. Indigo's `darkAccentChroma` keeps its accent text lavender in dark.
- **Check every look** in both modes, desktop and phone, after any visual change. `404.html` carries the look CSS: after changing `theme.mjs`, rebuild it and run `check-site.py --fix-hashes`.

**CIPer Model 10 (edition 6.40).** Honeywell lists it as EDGE-10. Its folder `ciper-10` shows CIPer lessons with `ciperModels: ["10"]` and, through `moduleFolders`, the Niagara Edge 10 videos, which keep their place under Niagara 4.

## 7b. BAS coming up (edition 5.48)

- A Learning palette page (`#events/events`, folder `events` under History, calendar icon) listing upcoming shows, conferences and live training. Data lives in `events` in the library data: `reviewed`, `reviewedISO`, `schedule`, `intro` and `items`.
- Each item: `id` (`EV-…`, permanent), `title`, `organizer`, `start`/`end` (`YYYY-MM-DD`), `time`, `format` (`Online`, `In person` or `Hybrid`), `location`, `cost` (as the organizer states it, e.g. "Free with registration", "Paid"), `topics`, `summary`, `url` (the organizer's own page, on an approved host), `checked`. Optional `sessions` (title, date within the event, time, room, type) with `sessionsLabel`, and `links` (`[name, url]` pairs). `security.mjs` validates all of it.
- **Past events drop off by themselves**: the page, Home and search only show items whose `end` is today or later in the visitor's own time zone; past sessions inside an event drop off too. Old entries can be pruned in the weekly review.
- Dates are tear-off calendar pads since edition 6.40: `icons/calendar-pad.webp`, an own 3D model (`tools/calendar-model/`) with four steps of the lower corner. Month and day are real text on top. The corner lifts once when you point at an event (280 ms, not with less motion). The pad is paper in every theme and in dark mode, so `event-date` is excluded from the color rules in `tools/codex/theme.mjs`.
- Home shows the next three events with such pads in the section "Coming up" (`#home-coming-up`, since 6.41). Each one opens the original page. Search finds the page ("BAS coming up", "events", "webinars", "calendar", "trade shows") and every upcoming event by title and, since 6.55, by organizer, topic and kind ("Siemens webinar").
- **The weekly check** runs Mondays at 5:37 a.m. Eastern as a scheduled task that resumes Albert's main Claude session, which has this repository attached. The first version started a fresh session without the repository and could not push (November 30, 2026), so keep it bound to a session with the repo. Its full instructions are in `weekly-events-check.md`.
- Only dates read on the organizer's own page go in. If a page shows no date, leave the event out. Since December 16, 2026 the weekly check publishes without waiting (Albert: "These updates you can publish without asking"): once `check-site.py`, `generate-public.mjs --check` and `smoke-test.js` pass, it opens the pull request, merges it, checks the live site and then sends Albert the screenshots and a summary. Every other change still waits for "publish".


## 7c. Search (edition 5.56)

One shared pair of functions drives every search box (top "Find by name", folder filters, collection pages): `normalizeControlsSearch` and `controlsTermMatches` in `the-controls-exchange/tools/codex/search-matching.mjs`. The same source is copied into `index.html` and each collection page; edit the module and the copies together (`generate-public.mjs --check` reports drift).

- The name of a brand alone ("Trane", "Metasys", "EC-Net") puts the folder of that brand first (edition 6.56, `brandNames` in `app.js`). Add a new brand there and in `test-search.js`.
- Every typed word must match (any order). Spelling variants (MSTP, Cipher, Niagara 4 → n4 and so on) live in the normalizer.
- The keys for matching are made lazily (edition 6.16): `QuickEntry` normalizes its words on first use, and `prepareSearch` does it in small pieces while the browser is idle. `resourceMatches` returns early when nothing is typed. Don't normalize all words while the page loads; that took half of the start time.
- Small filler words are dropped on both sides: a, an, the, to, how, do, does, doesn't, don't, I, my, is, isn't, not, won't, can't, for, of, with, what, why, when, where, which. Don't add words that are real BAS terms (for example "IT", "on", "in").
- Word forms (Albert, December 11, 2026): a word of four or more letters that doesn't match as typed also tries its base form as a whole word (heating → heat, alarms → alarm, boxes → box, batteries → battery, trending → trend). Short codes such as VAV, IRM, CCT and IO still need an exact word.

## 7d. Program simulators (since edition 5.69)

### Names, notice and marks (edition 6.2)

- **One source:** `tools/codex/simulators/notice.mjs` holds the name, short name and makers of every simulator. The page title, heading, header line, description and notice of all pages come from there. A new simulator gets an entry in `SIMULATORS` first.
- **Name:** "Practice simulator for Honeywell IRM (unofficial)" in the browser tab, the header, the notice, search (`searchLabel`) and the folder list. Short form "IRM (unofficial)" in the Nav tree and on phones. The Home buttons show only the tool ("IRM") with the full name as tooltip. Old folder names stay in `searchAlso`. In the search results a simulator is sorted under its tool (`entry.order`, "EBO program simulator"), not under P for "Practice".
- **Notice:** `notice.css` and `notice.js`. It opens on every visit, not on a reload or with the Back button, stores nothing, and closes with its button or Escape.
- **Words visitors read** (descriptions, Help, About) never say that a simulator looks like, copies or follows the look of the maker's tool. Say what it does, which public guides the functions follow, and where it is simplified.
- **Marks:** no company logos here. Each brand folder has an animated programming icon of our own that fits its tool: `prog-wires` (Honeywell), `prog-braces` (Schneider), `prog-blocks` (Niagara), `prog-gate` (Carrier/ALC), `prog-states` (Johnson Controls), `prog-loop` (Distech), `prog-terminal` (Siemens). They play one after another when the Program Simulators folder opens (`showOff`) and when pointed at. A new brand gets a new one, never a plain folder. Simulator icons are our own drawings too (`irm-sim` is the IRM chip without the H). The learning folders under Drivers keep the owner's mark.
- **Test:** `node the-controls-exchange/tools/codex/simulators/test-notice.js`. The other simulator tests close the notice before they start.

### Light and dark, and the icons in the Nav trees (edition 6.84)

- **Switch (Albert, December 31, 2026):** all nine simulators have the sun and moon switch of Home in the header. It comes from `tools/codex/mode-switch.mjs`. A new simulator takes it from there.
- **Nav icons (Albert, December 31, 2026):** "I would also like the nav icons to match the controls exchange motion icons … That only applies to nav items that are in both sites". `own-icons.js` and `own-icons.mjs` put the moving icon of Home on Station, Config and Drivers, and under the IRM controller on Alarms, Schedules and Config. They use the five files `icons/icon-station.webp`, `-config`, `-drivers`, `-alarm` and `-schedule` (section 7aa). Everything that Home does not have keeps its own icon. Only the simulators with a Niagara Nav tree have them: IRM, Spyder and KitControl.

### Honeywell IRM

- **One page per simulator**, as close to the maker's tool as possible (Albert). `honeywell-irm-simulator.html` is generated from `tools/codex/simulators/`; never edit the root file by hand. `irm-page.mjs` joins the files into one script under the usual strict CSP. Page URLs and storage keys are permanent.
- **Files:** `engine.js` (brand-neutral: editing rules, controller, teach differences) · `irm-models.js` (controller models, their terminals, Onboard IO presets, moving a program to another model) · `irm-blocks.js` + `irm-blocks-more.js` (101 blocks, palette order) · `irm-bench.js` (inputs set by hand, outputs) · `irm-station.js` (BACnet objects of the taught program, Discover, points, priorities) · `irm-programs.js` (empty program, the six preset programs) · `irm-help.js` (Help pages) · `irm-menus.js` (right-click menus per object) · `irm-views.js` (property sheets, Control Manager, Point Manager, Terminal Assignment) · `irm-panel.js` (right side: I/O, BACnet Points and Help tabs) · `irm-ui.js` (tree, tabs, wire sheet, menus, Reorder) · `irm-icons.js`, `irm-route.js`, `irm-sim.css`, `irm.css`. `irm-sim.css` is shared by eight simulator pages, so a look that belongs to the IRM page alone goes into `irm.css`. A new brand reuses `engine.js`, the router and the page pattern with its own block library.
- **Block behavior follows Honeywell's public guide.** Change a block only against the guide, and keep its Help page true. Where the guide is unclear, the Help page says what was approximated. Wording and drawings are ours; never copy text, images or icons from the maker.
- **The reference is Albert's recording of the real tool** (December 25, 2026). Match names, menu order and window layout to it, with our own drawings and wording. Menu entries that belong to the real tool but do nothing here stay in the menu, greyed out. Never put frames of the recording or names from his job in the repo.
- **Rules that are easy to break:** right-clicking never changes the open page (`nodeMenu` works on the object that was clicked); Ctrl+click, middle click or Ctrl+Enter opens a new tab; Discover reads the program in the *controller*, so nothing shows before a teach; blocks run in the order of the Reorder window, and a block that runs before the block that feeds it is one cycle behind; opening the page stores nothing. Terminal counts come from Honeywell's public data sheets. The RS3N has no public sheet, so it works like the RS4N and says so.
- **What the real tool doesn't have stays out** (Albert, December 25, 2026): an empty wire sheet is empty, with no text or buttons on it, and there is no Teach button, menu entry or shortcut. Teaching is right-click on IRM Program > Actions (Teach To Controller, Teach Full Application To Controller) or Teaching Mode Immediate.
- **Preset Programs** is the second list of the palette, next to honIrmControl. Each preset is an IrmFolder with finished logic and composite slots to link to On board IO; it can be dropped on a wire sheet or on a folder of the tree. To add one: write it in `irm-programs.js` (blocks in execution order, `slots` = number of composite slots), and give it a plant test in `test-programs.mjs`. The Help page, search and palette pick it up.
- **Icon colors:** the objects of the Nav tree keep the shapes of the tool, and each kind has its own color (`--k-*` in `irm-sim.css`, light and dark). Toolbar icons stay gray, and function blocks on the wire sheet keep the dark badge of the tool.
- **Scroll bars** of the wire sheet are decided in `layout()` from the size of `#sheet-view`, never from the bars themselves. When they depended on each other they flickered at some window sizes and zoom levels. The `bars` test checks this with real scroll bars.
- **Selecting (edition 6.84, Albert, December 31, 2026):** a selected block has two small handles instead of a frame, and all its links and link marks get a red glow around the gray core (`paintWires`, `grips`). Ctrl, Shift or Cmd with a click adds a block or a link, anywhere on the block, also on a slot row. `st.sel` holds blocks, `st.wires` holds links. Plain click goes back to one. Delete removes both kinds together. Dragging a handle saves the width as `b.w`. Spyder and KitControl got the same rule for links and Ctrl+click in `wb-ui.js`, and they keep their red frame.
- **Left panes (6.84):** the triangle opens a menu with Close, the button at the right maximizes the pane. Nav has Sync Tree, a list of every place opened with Go Into, and the boxed X that takes one off the list. The palette has Open Palette, Close Palette and Preview (`look`). Bookmarks and Recent places work. Every one of these does something.
- **Menu of an empty place (6.86, Albert's picture of January 1, 2027):** `sheetMenu` in `irm-ui.js`. It has no Views and no Actions. Order: New | Cut, Copy, Paste, Paste Special, Duplicate | Delete (Delete), Delete (Ctrl+Delete), Edit, Tags, Rename | Arrange, Select All | Reorder, Composite. The entries of New have an underlined letter that makes the choice. The keys stand in a column of their own and turn gray with their entry. It works on the selected blocks. Gray because nobody has told us what they do: the second Delete, Edit and Tags. Composite is gray on the fixed sheets, because the simulator builds composites on folders only.
- **Arrange (6.86)** is our own way of placing blocks (`arrange`): a column for each step of the links, loops cut where they close, blocks without a link below. The public guide does not describe the real one. Ask Albert before changing it, and follow the tool when he shows it.
- **Around the controller (6.86):** `STATION` in `irm-menus.js` holds NiagaraNetwork, Local Device, Bacnet Comm, Monitor, Tuning Policies, HonBacnetDeviceConfig, Apps and Files. They only explain themselves. `IP Settings` (`ip:true`) is there for the IP models only (`deviceOf`), between Config and Rename Bacnet Objects. The tree scrolls to the open page once, when the simulator opens.
- **State above the sheet (6.86):** Unknown before the first teach, Controller is empty after Clear Controller (`emptyState`).
- **Composite (6.84):** opens the Composite Editor, slots on the left and the list on the right, where a slot can be renamed, removed and moved.
- **Save As Template (6.84):** follows the steps of the guide. Files are kept in `st.files` under the same storage key and are read with `readFiles`, which sends each one through `sanitize`.
- **Teach (6.84):** the window has two choices, overwrite the BACnet values in the controller or keep them (`#teach-option`). A moved block counts as a change, and every sheet needs its own Error block.
- **IrmSubFolder (6.84):** only inside an IrmFolder (`place()` in `irm-blocks.js`). Names of folders have at most 20 characters.
- **Block behavior (6.84, top priority for Albert: he tests real logic here):** the reference is the public *IRM Function Block User Guide* EN2B-0415GE51 of April 2022 and the tool guide of the same date. Order of trust: Albert's own screenshots, then the pictures of running blocks and property sheets in the guide, then its text, then the edition of 2021. Every rule in `irm-blocks.js` and `irm-blocks-more.js` comes from there, and `test-blocks.mjs` holds the numbers of its examples. Where the guide contradicts itself, follow the picture, say it on the Help page of the block and ask Albert to try it in the real tool. Open points for the real tool: NumericSwitch with Offset, Aia between its two speeds, Cycler timing, the speed of DigitalFilter, a BacnetBooleanOutput without Feedback Value or with reversed Polarity, GreaterThan with Hyst 0 when both inputs are equal, Pid when Operation changes while it runs, and what a fresh Floating block shows. Two fresh AI readers compared every block with the guide a second time (December 31, 2026). They found no wrong result in the arithmetic, selection, logic and timer examples, and their sixteen and thirteen remarks are built or listed here.
- **Numbers (6.84):** with `single:true` in the library the engine rounds to 32 bits like the controller, and a result that is too large gives null and error 2. Rows show two decimals, and a tie goes to the even digit.
- **Slot flags (6.84):** `quiet` is a row that only completes the property sheet, `old` is a setting that shows only where an older program uses it, `when` shows a setting only for certain choices, `text` has the words for false and true, `tone` is the color of the dash when it differs from the type, `group` puts several settings under one gear. A time row takes `unit:'s'`, and a setting that may be empty takes `nan:true`.
- **Old programs (6.84):** a program stores only what was changed, so a new default would change saved programs. Programs carry `rules:2` now. `before684` in `irm-models.js` writes the former defaults and rows into every older program before it opens. Do the same for any later change of a default or of a fresh row, with `rules:3`.
- **Limits (6.84):** 32 folders and 2,000 blocks for the room and compact VAV controllers, 100 folders and 6,000 blocks for the IP and MS/TP VAV controllers, 100 blocks in a folder. The Help page names these, and the simulator itself stops only at 6,000 blocks. A program runs at most 8 Floating and 32 Alarm blocks (`most`).
- **Not in any public source:** the entries of the Wire Sheet menu, whether a frame must touch or enclose a block, the two last buttons of the wire sheet toolbar and the text of the status line. What the simulator shows there follows Albert's recording or is our choice. Guides that are marked confidential or for licensees only stay unread.
- **Tests** (run all of them after any change in that folder, together with the site checks):

```bash
node the-controls-exchange/tools/codex/simulators/test-blocks.mjs
node the-controls-exchange/tools/codex/simulators/test-programs.mjs
node the-controls-exchange/tools/codex/simulators/test-ui.js
```

  `test-ui.js` drives the built page with mouse, keyboard and phone, and adds light and dark accessibility checks when `CONTROLS_EXCHANGE_AXE` is set. `CX_FLOWS=select,panes` runs only those parts while you work on them. `serve-page.js` is its small web server, which also gives the page its icons.
- **Not simulated:** alarms, schedules, trends, Master Sync, Out Save, network points from other devices, and the 23 blocks listed in Help as not simulated (the CO Terminal is not in Honeywell's public guide). There is no simulated room: the visitor sets every input on the I/O tab. Albert had the practice room and the guided exercise removed.

### Schneider EBO (edition 5.70)

- `schneider-ebo-simulator.html` is generated by `ebo-page.mjs` from the `ebo-*` files in the same folder. It models the classic Function Block Editor and Script Editor plus the parts of WorkStation a programmer needs: System Tree, Bindings, binding templates, IO modules, values, schedules, alarms, Watch.
- **Files:** `ebo-expr.js` (expression blocks) · `ebo-blocks.js` (blocks and operators) · `ebo-program.js` (diagram rules, compile, one cycle) · `ebo-script.js` (Script: check, run, debug, colors) · `ebo-station.js` (server objects, tasks, IO, schedules, alarms) · `ebo-binding.js` (what binds to what, paths, template patterns) · `ebo-programs.js` (macros, example server) · `ebo-examples.js` (worked example and small diagram for every block, run by the engine itself) · `ebo-help.js` (Help) · `ebo-core.js` (menus, dialogs, tabs, dividers) · `ebo-ws.js`, `ebo-bind.js`, `ebo-fbe.js`, `ebo-se.js`, `ebo-side.js` (the windows) · `ebo-draw.js`, `ebo-icons.js`, `ebo-sim.css` · `ebo-app.js` (start, saved work, checking files). The wire router `irm-route.js` is shared with the IRM simulator, so test both after changing it.
- **Sources:** only what Schneider and its community publish openly. The Menta technical manual is for licensed users and was not used; blocks known only from it are left out. `sure:false` on a block or parameter adds a note to its Help page that no open source confirms every detail. When a source turns up, correct the block and remove the note.
- **Rules that are easy to break:** a program writes the *Requested value* of an output point (`id|req`), and Value differs while the point is forced; inputs read Value. Only one program writes a value. Every input of every block must be connected, or the program does not compile. Blocks count weekdays from Monday = 1, Script from Sunday = 1. A loop needs DELB, DELI or DELR. A new diagram is empty, with no text on it.
- **A new block needs** an entry in `ebo-blocks.js`, an example and a diagram in `ebo-examples.js`, and a text in `ebo-help.js`. The tests stop when one is missing.
- **Tests:**

```bash
node the-controls-exchange/tools/codex/simulators/test-ebo-blocks.mjs
node the-controls-exchange/tools/codex/simulators/test-ebo-script.mjs
node the-controls-exchange/tools/codex/simulators/test-ebo-ui.js
```

- **Not simulated:** Type Binding Templates, more than one on period a day in a schedule, the BACnet interface, graphics, trends as server objects, and real `.AUT` or export files (practice files are JSON). There is no building behind the points: the visitor sets the inputs on the I/O tab.
- **Wires.** Both simulators use `irm-route.js`. The EBO diagram passes `clear`, which keeps wires of different outputs from touching at corners or running end to end, and moves all wires of one output together so they keep one trunk. The IRM wire sheet does not pass it, so its drawing is unchanged. `test-ebo-blocks.mjs` fails if any sample, macro or Help diagram has touching wires.

### The shared Workbench shell (`wb-*.js`, edition 5.71)

Simulators of tools that run inside Niagara Workbench share one shell, so a new one only needs its block library and its own windows. The IRM page is older and stays separate.

- `wb-core.js` (dialogs, menus, forms, splitters) · `wb-ui.js` (Nav tree, palette, tabs, wire sheet, copy and paste, undo, Reorder, Pin Slots, Composite, saved work) · `wb-side.js` (right side: clock, I/O tab and Help pages with a worked example that the engine runs) · `wb.css` on top of `irm-sim.css` · `wb-page.mjs` (joins the files into one page) · `wb-test.js` (browser test harness).
- A tool calls `Workbench(wb => T)` and returns `T`: block library, storage key, views, menus, palettes, what a row shows, and what happens when a program is opened or changed. The list of what `T` must have is at the top of `wb-ui.js`. `T.locked()` returns a text when the program may not be changed.

### Honeywell Spyder (edition 5.71)

- `honeywell-spyder-simulator.html` is generated by `spy-page.mjs`. **Files:** `spy-models.js` (21 controller models, sensor types, units) · `spy-blocks.js` (57 types, terminals, validation) · `spy-programs.js` (library applications and macros) · `spy-dialogs.js` (Configure Properties, Schedule, wall modules, Force Values, download, calibrate) · `spy-views.js` (device views, objects and NVs) · `spy-side.js` (inputs set by hand) · `spy-help.js` · `spy-icons.js` · `spy-ui.js` (menus, toolbar, modes, practice controller).
- **Source:** Honeywell's public Spyder User Guide 31-00089 (S10). Help pages give its page numbers. The guide does not show the Configure Properties window of function blocks, so that window is our own layout of the same settings; “About this simulator” says so. Correct it when Albert can show the real one.
- **Rules that are easy to break:** a new device opens empty in Engineering Mode; a program can only be changed in Engineering Mode; Force Values work on the running simulation or controller and leaving asks what to do with overridden ones; an unconnected input is not the same as an invalid one, and each block says what it does with both; a point without a terminal is a warning, not an error.
- **To add a library item:** write it in `spy-programs.js` in execution order, and give it a test in `test-spy-programs.mjs`.
- **Tests:**

```bash
node the-controls-exchange/tools/codex/simulators/test-spy-blocks.mjs
node the-controls-exchange/tools/codex/simulators/test-spy-programs.mjs
node the-controls-exchange/tools/codex/simulators/test-spy-ui.js
```

- **Not simulated:** Flow Balancing, network management (Discover, commissioning, bindings to other devices), alarms sent to a station, Spyder Model 5 and 7 as a separate tool, and real `.bog` or library files.

### Niagara kitControl (edition 5.72)

- `niagara-kitcontrol-simulator.html` is generated by `kit-page.mjs`. **Files:** `kit-engine.js` (the practice station: values with status flags, links that convert types, events and timers) · `kit-blocks.js` (139 blocks) · `kit-plan.js` (schedule rules) · `kit-programs.js` (Examples palette) · `kit-help.js` (Help and worked examples) · `kit-views.js` (Property Sheet, Config Facets, action windows) · `kit-schedule.js` (Weekly Scheduler) · `kit-side.js` (I/O tab) · `kit-icons.js` · `kit.css` · `kit-ui.js`.
- **How it runs:** there is no teach, download or simulation mode, because a station is always live. A block runs when one of its inputs changes or its own timer is due, so there is no execution order; Reorder only sorts the Nav tree. Two blocks that chase each other stop with a message.
- **Sources:** Tridium's kitControl guide is behind a login and was not used. The blocks follow open guides from Honeywell, Tridium, Schneider, iSMA and Forest Rock. `sure:0` on a block adds a note to its Help page that no open source describes it in detail; `since:1` marks a block of Niagara 4.15 and later. `DigitalInputDemux` and `StringSwitch` are left out because nothing open describes them. When Albert can check a block in Workbench (slot names, defaults, the Tstat band, Execute Time of LoopPoint), correct it and remove the note.
- **Rules that are easy to break:** an input without a link uses the value on its Property Sheet, or null; plain properties never hold null; a null result comes from the calculation, not from Propagate Flags; Set writes Fallback, Override In8, Emergency In1, and minimum times hold level 6; extensions only go inside a point of the right kind; only action slots accept several links.
- **A new block needs** a definition in `kit-blocks.js`, an icon in `kit-icons.js` and a page in `kit-help.js`. The tests stop when one is missing.
- **Tests:**

```bash
node the-controls-exchange/tools/codex/simulators/test-kit-blocks.mjs
node the-controls-exchange/tools/codex/simulators/test-kit-programs.mjs
node the-controls-exchange/tools/codex/simulators/test-kit-ui.js
```

- **Not simulated:** drivers and proxy points, histories, the alarm console, tags, relations, templates, Program objects, Calendar references in schedules, and real `.bog` files.

### Carrier/ALC Snap/EIKON (edition 5.73, redrawn in 5.74)

- `carrier-snap-simulator.html` is generated by `snap-page.mjs`. **Files:** `snap-engine.js` (program, error check, execution order, one calculation, trends and alarms) · `snap-ocl.js` (the OCL language) · `snap-blocks.js` (157 microblocks in 14 families, plus figures, labels and custom ports) · `snap-draw.js` (block drawings, palette pictures, pixel letters and wire paths) · `snap-programs.js` (16 programs) · `snap-help.js` (Help and worked examples) · `snap-state.js` (open program, undo, saving) · `snap-board.js` (workspace) · `snap-props.js` (right side) · `snap-dialogs.js` (windows) · `snap-ui.js` (menus, toolbar, palette, simulator bar) · `snap.css`.
- **How it runs:** the program is edited, then simulated. Any error keeps the simulator closed. Microblocks calculate in the order of Edit Order; a wire that goes back uses the value of the last calculation. The workspace stays black in both themes, like the real tool.
- **Names:** Carrier's Snap and Automated Logic's EIKON are essentially the same tool, so the folder is Carrier/ALC and the tool Snap/EIKON (Albert, December 26, 2026). Folder ids, the page address and the storage key keep their old names.
- **Look:** every microblock is a drawing of ours in pixels that follows the shape, colors, short text and nib rows of the real one. `snap-draw.js` holds the bevels, pills, icons and two sizes of pixel letters. Everything sits on a grid of 8; the first row of nibs is 12 below the top of a microblock and the next rows are 8 apart. The workspace opens at 200 %. A new or changed microblock must be compared with its picture in the reference first.
- **Sources:** Carrier's public Microblock Reference v10.0 (resource V09), the public guides on www.shareddocs.com and Automated Logic's free EIKON 3.02 educator manual. Older references marked confidential and EIKON or LogicBuilder material with a licence limit are not used. On a Help page, `c` means checked against the reference, `m` that the reference gives no numbers and the model is ours, `e` that it comes from EIKON 3.02. Left out: the Display microblocks, U Flow and LSTAT. The About page says all this.
- **Rules that are easy to break:** wire ends and joints use their own classes (`loose`, `joint`), because the shared styles already use `free`, `face`, `line` and `two`; a finger scrolls the workspace and moves a microblock only after a tap has selected it; two microblocks may share a display name but not a reference name.
- **A new microblock needs** a definition in `snap-blocks.js`, a drawing in `snap-draw.js` and a page in `snap-help.js`. Type ids and nib ids never change, because saved programs use them; a microblock that leaves the palette gets `gone:true` and still opens. The tests stop when one is missing.
- **Tests:**

```bash
node the-controls-exchange/tools/codex/simulators/test-snap-blocks.mjs
node the-controls-exchange/tools/codex/simulators/test-snap-programs.mjs
node the-controls-exchange/tools/codex/simulators/test-snap-ui.js
```

- **Not simulated:** downloads, a real i-Vu server, graphics, `.equipment` and `.logic-symbol` files, and network devices (their values are set on the I/O tab).

### Johnson Controls CCT (edition 5.76)

- `jci-cct-simulator.html` is generated by `cct-page.mjs`. **Files:** `cct-lib.js` (logic blocks, enumeration sets, palette folders) · `cct-stage.js` (sequencers and stagers) · `cct-expr.js` (the short text language the modules are written in) · `cct-engine.js` (one second of a system) · `cct-fsm.js` (state machines) · `cct-build.js` (lays out a drawing) · `cct-modules.js` (57 library modules) · `cct-systems.js` (wizard and sample systems) · `cct-draw.js` (diagram) · `cct-help.js` (Help and worked examples) · `cct-icons.js` · `cct-state.js` (open system, undo, saving) · `cct-ops.js` (connect, delete, terminals) · `cct-control.js`, `cct-logic.js`, `cct-features.js`, `cct-details.js`, `cct-dialogs.js` (the parts of the window) · `cct-ui.js` (menus, simulation, I/O) · `cct.css`.
- **How it runs:** once per second, in the order inputs, setpoints and other, state generation, output controllers, outputs. Last Value modules run at the end; when one changes, the logic runs again in the same second, at most 25 times. State tables rank from top to bottom: `*` passes to the next table, `X` can't be changed. An unreliable input keeps its last value.
- **Modules:** the logic inside each module is written by us from Johnson Controls' public descriptions, in the text language of `cct-expr.js`. Autocalibration and the pulses of the Multi-State Controller are our own models; their Help pages say so. PRAC tuning, the Box Flow Test and the second pickup gain are not included.
- **Look:** the steel title bars, tan module rows, the state table with its green winning cells and the block shapes follow the pictures in the public help. The tool has no undo and no tabs, so Ctrl+Z works without a menu entry and Ctrl+click opens nothing. Entries that exist in the tool but do nothing here are gray.
- **Sources:** the free Controller Tool Help on docs.johnsoncontrols.com, plus the CCT records in the library. Nothing is copied from it.
- **Rules that are easy to break:** a click redraws the list, so double-clicks are read from `event.detail`; `find` and `name` are also window functions, so helpers need other names; type ids, port names and enumeration set ids never change, because saved systems use them.
- **Tests:**

```bash
node the-controls-exchange/tools/codex/simulators/test-cct-blocks.mjs
node the-controls-exchange/tools/codex/simulators/test-cct-programs.mjs
node the-controls-exchange/tools/codex/simulators/test-cct-ui.js
```

- **Not simulated:** Commission and Sideloop, transfers, the Display and Advanced tabs, printing, N2 mapping, packages and the other system types of the wizard. They are shown in gray.

### Distech Controls EC-gfxProgram (edition 5.77)

- `distech-gfx-simulator.html` is generated by `gfx-page.mjs` (`distech-gfx.html` is the older collection page of Distech records). **Files:** `gfx-engine.js` (projects, links, checks, one scan) · `gfx-blocks.js` (119 block types in 15 families, devices, resources) · `gfx-draw.js` (the look of the blocks) · `gfx-icons.js` · `gfx-programs.js` (preset programs and the VAV project) · `gfx-help.js` (Help and worked examples) · `gfx-state.js` (open project, undo, saving) · `gfx-board.js` (the sheet) · `gfx-panels.js` (Toolbox, Properties, Project Explorer, I/O, Help, output panes) · `gfx-dialogs.js` (Resources Configuration and the other windows) · `gfx-ui.js` (ribbon, search, debugging) · `gfx.css`.
- **How it runs:** a scan every 0.25 s. Sheets run in the order of the Project Explorer; on a sheet a block runs after the blocks that feed it, else from top to bottom; in a feedback one block uses the value of the scan before. A custom block runs its whole code at its turn, a For Loop up to 500 times. Points have 16 priorities; the program writes at 16 and an override uses 8.
- **Our own rules:** null handling, the exact order and the math inside the blocks are not published by Distech Controls. The Help pages say that these are the rules of the simulator, and say how sure the ports of each block are.
- **Look:** the slate title bar, the green File button, light docks with their tabs at the bottom, the ribbon groups and the colors of the block families follow public pictures and videos. The sheet stays white in the dark theme.
- **Sources:** free guides and videos of Distech Controls and its partners, plus the Distech records in the library. `docs.distech-controls.com` doesn't allow automated reading, so it is only linked. Nothing is copied.
- **Rules that are easy to break:** block type ids, port names and resource kinds never change, because saved projects use them; moving the focus from code must not change the selection (`V.quiet`); every constant has its own number.
- **Tests:**

```bash
node the-controls-exchange/tools/codex/simulators/test-gfx-blocks.mjs
node the-controls-exchange/tools/codex/simulators/test-gfx-programs.mjs
node the-controls-exchange/tools/codex/simulators/test-gfx-ui.js
```

- **Not simulated:** real controllers, .gfx files, Work Offline, nLight, wireless sensors, notification classes, the LCD screen, Toolbox Builder and Configuration Assistant. They are gray or not shown.

### Siemens PPCL (edition 5.78)

- `siemens-ppcl-simulator.html` is generated by `ppcl-page.mjs`. **Files:** `ppcl-lang.js` (words, statements, reader with error texts, colors) · `ppcl-engine.js` (points, priorities, one line at a time) · `ppcl-programs.js` (the panel a visitor starts with, 20 examples) · `ppcl-help.js` (Help and worked examples) · `ppcl-term.js` (terminal menus) · `ppcl-icons.js` · `ppcl-state.js` (saving) · `ppcl-edit.js` (code editor: a transparent text field over a colored copy) · `ppcl-assist.js` (PPCL Assist and small windows) · `ppcl-points.js` (Point Commander, Point Editor, terminal view) · `ppcl-right.js` (I/O, Examples, Help) · `ppcl-ui.js` · `ppcl.css`.
- **How it runs:** all enabled lines of all programs run in turn. Lines saved into a field panel start disabled, lines of a PTEC start enabled. A program writes at its own priority (16, PTEC 15); @OPER 8, @SMOKE 10, @EMER 12, @PDL 14.
- **Our own rules:** the math inside LOOP, the time-of-day, PDL and TIMAVG statements, the pace of the scan and the proof delay are our model. Their Help pages say so. DC, DCR, SSTO, SSTOCO, ADAPTM, ADAPTS and STATE are accepted but do nothing, because the free guides show only their names.
- **Look:** follows the public pictures of the PPCL editor in the BACnet Field Panel Web Server guide: black gradient bars, light blue frame, white and gray buttons.
- **Sources:** free Siemens guides and a college instructor's introduction, all linked from Help. Nothing is copied. Documents whose notice forbids use (Desigo CC help, PXC.A PPCL guide) are only linked.
- **Rules that are easy to break:** `#paint` and `#source` must keep the same font, size, padding and tab width; the clock saves with `store(1500)`, so a pending save must never be pushed back.
- **Tests:**

```bash
node the-controls-exchange/tools/codex/simulators/test-ppcl-blocks.mjs
node the-controls-exchange/tools/codex/simulators/test-ppcl-programs.mjs
node the-controls-exchange/tools/codex/simulators/test-ppcl-ui.js
```

- **Not simulated:** real panels, trends, schedules, graphics, reports, notification classes. Their bars and tiles are gray.

### Honeywell QronoX (edition 5.79)

- `honeywell-qronox-simulator.html` is generated by `qx-page.mjs`. **Language and controller:** `qx-types.js` (data types, literals) · `qx-parse.js` (reads declarations and Structured Text) · `qx-lib.js` (timers, counters, PID and the other library blocks) · `qx-graph.js` (FBD, LD, CFC and SFC) · `qx-compile.js` (names, types, messages; turns programs into closures, because the page allows no `eval`) · `qx-io.js` (modules, channels, scaling) · `qx-plc.js` (tasks, resets, forcing, breakpoints, exceptions).
- **Window:** `qx-ui.js` (menus, tree, tabs, lists) · `qx-text.js` (text editor: a transparent field over a colored copy) · `qx-nets.js` (FBD and LD) · `qx-cfc.js` · `qx-sfc.js` · `qx-decl.js` (table of variables, online values) · `qx-device.js` (device pages, Plug Device) · `qx-assist.js` (Input Assistant, Auto Declare, Add Object) · `qx-find.js` · `qx-online.js` · `qx-right.js` (I/O, Examples, Help) · `qx-programs.js` · `qx-help.js` · `qx-icons.js` · `qx-state.js` · `qx.css`.
- **How it runs:** the interval of the task sets the cycle. Inputs are read, the program runs, outputs are written. With a breakpoint in a program the page uses a second, stepping version of it. An endless loop stops with an exception.
- **Our own rules:** channel names, module dialogs and the scaling of analog values are simplified, because the maker doesn't publish them. The page About this practice tool says so.
- **Look:** follows public pictures of CODESYS V3, on which QronoX ECS is based. New boxes show `???` at their pins as in the real tool. Menu entries without a function here are gray.
- **Sources:** the public QronoX pages and flyer, open CODESYS slides and examples. The CODESYS, Schneider, Beckhoff and ifm manuals were not used, because their notices don't allow it. Nothing is copied.
- **Rules that are easy to break:** toolbar, ToolBox and tree wait with drawing while a button is held down (`wait` in `qx-ui.js`), otherwise a click gets lost; the toolbar belongs to one editor object, and Undo makes a new one; naming and declaring are one Undo step (`joined` in `qx-assist.js`); text field and colored copy need the same font, size and padding; on phones the lists and the ToolBox start closed (`dock`).
- **Tests:**

```bash
node the-controls-exchange/tools/codex/simulators/test-qx-engine.mjs
node the-controls-exchange/tools/codex/simulators/test-qx-programs.mjs
node the-controls-exchange/tools/codex/simulators/test-qx-help.mjs
node the-controls-exchange/tools/codex/simulators/test-qx-ui.js
```

- **Not simulated:** visualization, trends, alarms, BACnet, Modbus, user management, extra libraries. Their entries are gray.

## 7e. Home panel and motion (edition 6.0)

- **Pictures:** `icons/control-panel-720.webp` and `-1440.webp` (open box, lights off), `-door-720` and `-door-1440` (open door), `-front` and `-inside` (door faces for the swing), `-parts` (connectors pulled and breakers off, empty elsewhere). They come from the 3D model in `tools/panel-model/` (its README tells how to render again). `codex/icons.mjs` pins size and checksum; `alpha: true` marks the transparent ones.
- **What is in the box** (rebuilt in 6.36 after photos of real temperature control panels): light wire duct, pairs of white and black wires with red for 24 V, a printed sleeve on every wire with its point name or terminal number, a class 2 transformer with a steel core and a reset button, 21 numbered terminals (red 24 V, black common, gray signal, green and yellow ground), a steel divider and yellow labels for the 120 V side, field cables with a colored jacket (orange for the room sensor, a red stripe where 24 V runs along) and a service outlet with its own conduit. The door has an engraved name, a data label and latch rods. All lights, plugs and dials stayed where they were.
- **Live layer:** the `homePanel` block near the end of the app script. An SVG over the picture (viewBox 360 x 372, one unit = `--u`) holds lights, token, T35 screen and knob mark. Positions (`AT`) come from the model. Transparent buttons lie over the parts.
- **The network** is one generator (`network`): each `yield` is a wait or a dot that travels. Addresses: 0 = CX-9000, 4 = CX-F18, 9 = CX-T35, 12 = CX-U24. It follows MS/TP masters: token to the next higher address, one retry, then the next controller; Poll For Master lets a controller join; after silence the lowest address makes a new token. Without the supervisor the ring goes on, only the reads stop. The addresses on the tapes, DIP switches and dials of the picture match. F18 FAULT stays dark.
- **When it runs:** only while Home is on screen, the tab is visible, the door is open and nobody paused it. Under 200 px wide (phones) the picture stands still (`is-small`) and one tap opens it large in `#panel-dialog`; the same element moves there and back. In the small view the parts are out of the Tab order; in the large view every part works with the keyboard.
- **First visit:** the door starts closed and swings open. Not on a reload, not when coming from our own pages, not with less motion. The swing is CSS 3D with two flat faces; at the end the render of the open door takes over.
- **Click motion** (`clickMotion`, `revealTheme`): the clicked icon moves to the page heading, the red bar in the Nav tree slides, branches push the rows below, menus and search open with a short fade, buttons press, the dark switch opens the new colors as a circle. Pages of simulators fade in (`@view-transition`). It listens from outside, so navigation works without it.
- **Motion rules:** under 300 ms (door and dark switch are the exceptions), no bounce, no scroll effects, nothing for keyboard actions (`event.detail` is 0), nothing with `prefers-reduced-motion`. New motion goes inside the same media query.
- **Simulator buttons:** `simulatorRow` builds them from the `program-simulators` folder. A new simulator shows up by itself; give it a short name in `simulatorNames` if its folder name is long.
- **The large view teaches** (edition 6.4): `TEACH` in the app script holds twenty-two parts in five groups (Controllers, Power, Network, Wiring, Devices), each with a text, an "On the job" tip, lesson ids from the library and sometimes a folder. `SPOTS` places the click areas in units of the picture, `stateLine` tells what the visitor changed (plugs, breakers, setpoint). The list beside the picture (`#panel-index`) reaches every part with the keyboard; the click areas themselves are for mouse and touch. On Home nothing changed: the click areas show only in `#panel-dialog`. Keep texts to two or three short sentences, check facts, and when a lesson is retired pick another id (the test fails on an unknown one).
- **Test:** `node the-controls-exchange/tools/test-home.js` (about 40 seconds).

### The tiles and the lists on Home (edition 6.41)

- **Order on Home:** control panel and logo with the folder tiles, "Explore in 3D" (the building), "Learn from the people who made it" with "New to BAS?", "Coming up", "Why I built The Controls Exchange", "Recently added learning", BAS news, "About the creator", study progress, Change history.
- **The building** is the large one of edition 6.71, see section 7ad.
- **Tiles:** icon, name, short description and the number of lessons. The word behind the number is in the tooltip and for screen readers. Between 901 and 1380 px the descriptions are left out so that every tile keeps the same height.
- **Recently added** takes the newest lesson of each brand first (`recent` in the app script), so that one brand does not fill the list.
- Home text uses no dots between words, no arrows on links and no capitals for labels. Albert does not want it to look made by AI.
- **Test:** `node the-controls-exchange/tools/test-building.js`, together with the building.

### The menu bar: two signal lines that cross like the X (edition 6.39)

- **Albert chose this from five ideas** (December 27, 2026) in place of the circuit board of editions 6.22 to 6.38, and wants the same drawing in every theme. The old board, its pictures and its model are in the git history (commit `793fb42` still has them).
- **One drawing:** `#menu-signals` holds one SVG with the C and the two lines. `menuSignals` in the app script sets their points from the real width of the bar and the right end of the last menu, so names are never covered. The lines fade in after the last menu. On phones the C and the X move closer to the edge. Only where nothing fits (Indigo at 320 pixels) the bar stays plain.
- **Colors:** `--bar-line`, `--bar-c` and `--bar-signal` in the styles, for each look and its dark mode. The size, the menus and the color of each bar are as before. Evergreen and Indigo keep the colored line at the bottom of their bar, so the drawing ends 3 px higher there.
- **Signals:** a click that opens a menu, or a click that opens a page, sends one light along both lines (at most 0.9 seconds, and it blocks nothing). Nothing for the keyboard, nothing with less motion, and nothing by itself, also on Home.
- The drawing is `aria-hidden` and never takes a click.

### The switch for dark mode is a small sky (edition 6.39)

- **Albert:** "I dont like the dark switch, give me a nice motion sun and moon" (December 27, 2026). He had seen a selector switch of a control panel, which was never published.
- **How it works:** one inline SVG (`.sky`) in the button of the title row. The sun rolls to the right, folds in its rays and becomes a full moon, a shadow turns it into a crescent, and four stars come out one after the other. The way back is the same. Everything is CSS on `:root[data-theme="dark"]`, so a dark page opens with the moon at once and nothing moves.
- With less motion the change is immediate. The button keeps its name "Dark mode" and `aria-pressed`.
- **Test for the bar and the sky:** `node the-controls-exchange/tools/test-menu-signals.js` (about 25 seconds).

### Main folders show their icon as a real object (edition 6.24)

- **Where:** beside the text at the top of thirteen folder pages: My Host, Platform, Station, Config, Services, Drivers, Programming, General BAS Learning, Projects and service, Hands-on labs, Controls Standard, Program Simulators and Files. A folder that already has a 3D scene gets none, and neither do the brand folders.
- **One picture per folder:** `icons/folder-<name>.webp`, 288 x 3072, holds sixteen steps of 288 x 192 under each other. The last step is how the object rests. `folderObject` in the app script knows which folder has which (`OBJECTS`), and loads a picture only when its page opens.
- **Movement:** once (960 ms) when a click opens the page, there and back when a mouse rests on it or a finger taps it. Nothing for the keyboard, nothing with less motion. It is decoration: `aria-hidden`, no Tab stop.
- **Size:** 144 x 96, on phones 96 x 64. The list below must stay in view, so do not make it bigger.
- **Model:** `tools/folder-model/` (its README tells how to render again).
- **Test:** `node the-controls-exchange/tools/test-folder-objects.js`.

### Places with nothing to show have a picture (edition 6.25)

- **Where:** a search or filter without a result, Saved lessons and Study notes without an entry (`#empty-object` in the empty box, `emptyObject` in the app script), and the page for a wrong address (`404.html`).
- **Pictures:** `icons/empty-<nothing|saved|notes|lost>.webp`, 384 x 4096, sixteen steps of 384 x 256. The app script moves them with the same helper as the folder objects (`object3d`). `404.html` has no script, so CSS steps through the picture once, and again under the mouse.
- **Address on the 404 page:** it is shown under any wrong address, so its picture has the full path `/the-controls-exchange/icons/...`. Test servers map that path to `icons/`.
- **Test:** the last part of `test-folder-objects.js`, and the 404 part of `test-motion.js`.

### Icons that move (editions 6.1 and 6.26)

- **3D pictures:** since edition 6.26 the interface icons (Nav tree, folders, menus, toolbar, palette, simulators) are small renders of our own models in `tools/icon-model/`. `icons/nav-icons.webp` holds all of them at rest, eleven in a row, 64 x 64 pixels each, with two empty pixels around it so that a neighbor never shows. `icons/nav-icons-<n>.webp` holds the twelve steps of twenty icons and loads the first time one of them moves.
- **One address, three places:** an icon is an `<svg class="i3">` with an `<image>` that shows one cell of the sheet. It lives in `ICON_ART` of `codex/icons.mjs` and in `iconArt` of the app script; toolbar, menu and palette icons are also written out in the page itself. Change all of them together. The number of an icon is its place in `ORDER` of `icon-model/pack.py`, so new icons go at the end.
- **Manufacturers:** their marks and controllers (`honeywell`, `optimizer`, `ciper-30`, `ciper-50`, `irm`, `spyder`, every `creator-*`, `protocol-*` and `niagara*` logo) are not 3D and stand still (Albert, December 27, 2026). `STILL` in `livingIcons` and in `codex/icon-motion.mjs` names the drawn ones.
- **How it moves:** `steps3d` lays the sheet with the steps over the resting picture, runs it once in 0.96 seconds and takes it away again. Every movement starts and ends in the resting position.
- **Rules for what the page still draws** (hands of the Release watch, date of BAS coming up, date tiles) are in `codex/icon-motion.mjs`, once in the workbench stylesheet and once in the collection pages. `generate-public.mjs` stops when the two differ. Their parts carry an `i-...` class.
- **When:** `livingIcons` adds `is-live` for a moment when a mouse rests 70 ms on a row, card or button, on a tap, and on the page heading after a clicked page change. A click that opens a branch of the Nav tree moves the icons in it one after the other. Not while scrolling, not for the keyboard, not with less motion.
- **Real values:** `--cx-hour` and `--cx-minute` on the root turn the clock of Release watch; `.i-day` gets today's date as drawn digits (paths, so the text of a row stays clean).
- **By itself:** only the simulator buttons, the logo and the visible icons of the Nav tree take turns, only on Home and only while the control panel runs, so its pause button stops everything that moves alone. Keep it that way for new idle motion.
- **Other movement:** saved star (`keep`), status lamp and address (`rewrite`), Properties, subfolders and filters, arrows of outgoing links, date tiles in BAS coming up, the CX mark on the 404 page.
- **Tests:** `node the-controls-exchange/tools/test-nav-icons.js` (every icon has its picture, moves and comes back; marks stand still) and `node the-controls-exchange/tools/test-motion.js` (about 20 seconds; run it alone, not next to other browser tests).

## 7f. 3D scenes: air handler (edition 6.13, rebuilt in 6.28), VAV box (6.14, rebuilt in 6.31), chilled water plant (6.15, rebuilt in 6.30), MS/TP bus (6.16, rebuilt in 6.33), control loop (6.17, rebuilt in 6.32), inputs and outputs (6.18, rebuilt in 6.34), building network (6.20, rebuilt in 6.35) and hot water plant (6.21, rebuilt in 6.29)

**Shared part** (`scene3d` in the app script, classes `.scene-*`): picture, canvas, air streaks, readings, parts to click, explanations, large view, pause, less motion. A scene calls `scene3d({id, link, name, scene, width, height, home, places, prefix, files}, build)`. `build` gets the tools (`at`, `put`, `strip`, `tint`, `air` and more) and returns its model and words: `step`, `settle`, `sentence`, `paint`, `TEACH`, `PARTS`, `TAGS`, `alarm`, `after`. Element ids start with the scene id (`ahu-`, `vav-`). A new scene also needs a line in `SCENES`, a line in the search list next to it, a card and a dialog in the template, and its tag positions in the styles. A part can lead to another scene with `scene: [link, text]`. Since edition 6.16 the parts of the control panel on Home can do the same (bus connector, token, zone temperature, supply air, duct pressure).

**Walk and addresses** (edition 6.46): `partWalk` puts a row on top of the side column in all nine large views ("21 parts, Show me around", then "Part 5 of 21"). `indexParts` puts every part of `TEACH` in the top search, behind lessons with the same name. A part has an address: `index.html#air-handler/belt` opens the scene at the belt. The key of a part is permanent once shipped. `tools/test-parts.js` checks all of them.

### Air handler

- **Where:** a card (`#ahu-card`) at the top of HVAC control sequences and its folders AHU and air handlers and Economizers and outdoor air (`places`). "Open the large view" or a click on a part opens `#ahu-dialog`. Its pictures load only when the card shows. Home stays as it is.
- **Direct links:** `#air-handler`, `#vav-box`, `#chilled-water-plant`, `#mstp-bus`, `#control-loop`, `#inputs-and-outputs`, `#building-network`, `#hot-water-plant` and `#control-panel` (`SCENES`, `openScene`). The scenes are in the search with their own words (`scene`), after the folders and before single lessons.
- **Pictures:** `icons/air-handler-*.webp`, renders of our own model in `tools/air-handler-model/`. `-1000` and `-2000` are the whole unit without its panels and with the outside and relief dampers almost closed; `-panels-1000` and `-panels-2000` are only the doors and panels, everything else in them is transparent; `-dampers-*` hold 19 positions from closed to open, `-wheel` eight steps of the wheel and a blurred one, `-hub` and `-hub-motor` the turning sheaves, `-filter` the loaded filter, `-belt` the fan without belts.
- **Panels on and off** (edition 6.28, Albert's wish): the unit opens closed, as it stands in the mechanical room. `#ahu-panels` takes the panels off and puts them back. The panels lie above the canvas in `#ahu-cover`, three copies of one picture cut into left, middle and right (`clip-path` at the seams of the cabinet), so they come off one after the other. `TEACH` entries with `inside: true` take the panels off when somebody opens them from the list or the search; `PARTS` with a last value `true` can only be clicked with the panels off. The panels change no reading. Any scene can do this: give it a `-cover` and a `-panels` element. The words of the button and of the spoken message are in its `data-` attributes.
- **Drawing:** one canvas above the picture. `scene.M` is the camera of the model, `at(x,y,z)` gives the place in the 800 x 362 picture, so air, needles, lamps and click areas (`PARTS`) use the measures of the model.
- **Model of the unit** (`aim`, `step`): return air 74 °F, minimum outside air 25 %, free cooling up to 70 °F outside, supply setpoint 55 °F from 60 °F outside and 65 °F below 30 °F, fan heat 1.5 °F, duct pressure 1.5 in. The low limit trips below 38 °F at the coldest spot and needs a reset. Tags show what the program commands, the picture shows where the damper really stands. The status sentence explains the state in plain words.
- **Rules:** no manufacturer names. It has a pause button, stops when it is out of sight, and with less motion it waits and jumps to the final state after each change. Every part has a tip and at least two lessons (`TEACH`).
- **Small motions of the same edition:** folder rows show how many lessons you studied (only after the first one), sorting and filtering by mouse moves the rows to their new place, Back comes from the left and Forward from the right, the slash key goes to the search.
- **Test:** `node the-controls-exchange/tools/test-air-handler.js` (about 40 seconds).

### VAV box

- **Where:** a card (`#vav-card`) at the top of Zones and VAV boxes, large view `#vav-dialog`, address `#vav-box`. The supply duct leads to the air handler, and the duct pressure of the air handler leads back.
- **What it shows** (rebuilt in 6.31): the space above a lay-in ceiling, 6.4 units to the inch. Lined duct from the shaft, wrapped round duct, flow cross, damper with its actuator on the shaft, box with control enclosure and 24 V transformer, one row of coil with hoses, strainer, balancing valve and ball valves, flexible duct with a hand damper, wrapped elbow, diffuser. Hangers, conduit and network cable as on a job.
- **Pictures:** `icons/vav-box-*.webp`, renders of our own model in `tools/vav-box-model/`. `-1000` and `-2000` are the opened box, `-covers-*` hold the wrapped duct, the casing and the cover of the control box (see Panels on and off above), `-damper` holds 19 positions from closed to open, `-tube`, `-lamp` and `-sun` lie above the picture and are transparent where nothing changes. The covers have holes for the actuator and the dial of the valve, because the page draws those.
- **Model of the box** (`step`): one second is one minute in the room. Supply air 55 °F, 200 to 800 cfm, up to 400 cfm for heating, 1,050 cfm with the damper wide open at 1 inch. Setpoint 72 °F with 1 °F to each side, 65 and 80 °F when nobody is there. Two PI loops for the room. Heating warms the air to 90 °F first and gives more air after that. The room load goes from -8,000 to 16,000 Btu/h, and about 15,500 is the most the box can take.
- **Faults:** low duct pressure (0.15 in.), damper stuck at 30 %, tube off the flow sensor (reads 0, the damper opens wide), reheat valve leaks, room sensor next to a floor lamp (4 °F too high). After 8 seconds below 70 % of its airflow setpoint the box shows an alarm.
- **Drawn live:** the display of the room sensor, the trend on the screen in the room and the larger one below the picture (`curve`), snow and night in the window when the room loses heat, sunlight when it gains heat, hot water in the pipes. Cold air sinks into the room, warm air stays at the ceiling.
- **Test:** `node the-controls-exchange/tools/test-vav-box.js` (about 50 seconds).

### Chilled water plant

- **Where:** a card (`#plant-card`) at the top of Chilled water plants, large view `#plant-dialog`, address `#chilled-water-plant`. The cooling coils of the plant and of the air handler lead to each other, so the three scenes form a chain from the room to the tower.
- **What it shows** (rebuilt in 6.30): a real layout in inches. A water-cooled centrifugal chiller with two shells, base mounted pumps on inertia bases with springs, suction diffusers on legs of strut, air separator, expansion tank, flow meter and bypass. On the roof a counterflow tower with a ladder and handrails, and one of several air handlers. Labels on the pipes point the way the water flows.
- **Pictures:** `icons/water-plant-*.webp`, renders of our own model in `tools/water-plant-model/`. `-1000` and `-2000` are the opened plant. `-covers-*` hold the closed tower, air handler, shells and pipe jackets, see Panels on and off above. `-tower-fan` and `-supply-fan` hold eight positions and a blurred one.
- **Model of the plant** (`begin`, `advance`, one second is one minute): 500 tons, 1,000 gpm chilled water at 44 to 56 °F, 1,500 gpm condenser water, at least 400 gpm through the evaporator. The power of the chiller follows the temperature lift and the part load, about 0.55 kW per ton at design. With resets the supply water goes from 44 to 50 °F, the pressure from 15 to 6 psi and the tower setpoint follows the wet bulb. Without them all three are fixed (44 °F, 15 psi, 75 °F). `compare` runs a second copy of the model with the other setting for the mark on the power bar.
- **Start and stop:** chilled water pump, condenser pump after 2.5 seconds, start command after 5, compressor after 8. At the stop the pumps run 6 seconds longer.
- **Faults:** tower fan stopped (trips above 109 °F condensing), dirty condenser tubes, three-way valves (350 gpm go past the coils), bypass stuck closed (trips below 300 gpm), humidity sensor 9 °F too high. A trip stays until Reset chiller.
- **Drawn live:** water in the windows of the pipes (`scene.runs`, only the pieces that nothing hides, color by temperature with `WATER_COLORS`), everything inside the shells and the tower through `scene.open` (the model works out what stands in front), boiling and condensing refrigerant, rain, basin and fog of the tower, air, displays, needles, both fans and the couplings of the pumps.
- **Test:** `node the-controls-exchange/tools/test-water-plant.js` (about 60 seconds).

**What every scene has in common** (edition 6.16, `test-scenes.js`):

- One large view at a time (`closeLarge`). It closes when the page changes, so Back never leaves it over another folder.
- The readings stand in the picture when it is at least 600 px wide (`@container`), otherwise below it. New readings need room at 1366 x 768 and at 1200 x 800.
- The dialog never gets smaller than 900 px, or the width of the window. A low window scrolls.
- `put` skips a picture that is not there, and the model runs on. After four seconds a scene starts even when pictures are missing.
- Sliders and fault lists have `autocomplete="off"`. Without it the browser puts old values back, and the model does not know them.
- `show` reads a new alarm out (`say`), because trips come by themselves.
- Every scene and the Home panel end their list of parts with "More in 3D", links to all the others (`otherScenes`, edition 6.17). A new scene needs its name in `SCENE_NAMES`.
- `codex/theme.mjs` makes dark twins for rules inside `@container` too. Before, a background in there stayed white in the dark theme.

### MS/TP bus

- **Where:** a card (`#bus-card`) at the top of BACnet MS/TP, RS-485 and MS/TP wiring, and Find network faults. Large view `#bus-dialog`, address `#mstp-bus`.
- **What it shows** (rebuilt in 6.33): a test panel in inches. A steel plate on strut posts with a touch screen supervisor, an air handler controller, two VAV controllers with the actuator on a damper shaft, a pump drive and a power meter on DIN rail, a 24 V transformer with its breaker, and wire duct above and below. On the bench: oscilloscope, differential probe, multimeter, tablet, cable and resistors. The bus goes from plug to plug through the lower duct, one cable in and one cable out.
- **Pictures:** `icons/mstp-bus-*.webp`, renders of our own model in `tools/mstp-bus-model/`. `-1000` and `-2000` are the whole panel with its covers on. `put` lays patches over it: `-lower` and `-upper` are the opened ducts, `-broken` the cut cable in the open duct, `-noend` and `-third` the end resistors. `-close` is a strip of ten close-ups for the tablet (`closeUp`).
- **Covers on and off:** `#bus-panels` as in the other scenes, but without a `-cover` element, because the open ducts are drawn on the canvas. With the covers on, `stream` leaves out everything inside the duct (`lid`).
- **The cable** (`pieceOf`, `ends`, `resistance`, `idle`, `wave`): 120 ohm line with the bias resistors in the supervisor. `wave` adds up the echoes of a real 55 FF start and returns the voltages for the oscilloscope and `margin`, the voltage of the weakest bit. `risk` turns the margin into the share of damaged messages. Quiet bus: 0.28 V with both terminators, 0.53 V with one, 0.19 V with three. Power off: about 60, 120 and 45 ohms.
- **The messages** (`life`, `newRing`, `runRing`): token, poll for master, request and reply, search at the start, collisions. Lengths follow the baud rate, shown 150 times slower. A broken wire makes two rings. After a change of the power or the fault the devices are found again one by one. `bytes` builds the real header with its checksum.
- **Faults:** `noend`, `third`, `swap` (VAV-2), `broken` (between VAV-2 and the pump drive), `same` (VAV-2 has address 2), `baud` (drive stays at 9,600), `max` (drive asks only up to address 4).
- **Drawn live:** signals along the cables with their echo in red, token, lamps, displays, oscilloscope, multimeter with its dial, the close-up on the tablet, the leads of the probe and of the multimeter, the breaker, and the strip of messages in `#bus-frames` (own colors for light and dark, damaged messages are hatched).
- **Test:** `node the-controls-exchange/tools/test-mstp-bus.js` (about 60 seconds).

### Control loop

- **Where:** a card (`#loop-card`) at the top of Resets and control loops, Outputs and actuators, and Sensors and inputs. Large view `#loop-dialog`, address `#control-loop`.
- **What it shows** (rebuilt in 6.32): a real installation in inches. A lined duct on a trapeze of strut with a hot water coil, a 1 1/4 in. bronze globe valve with its actuator on a yoke, strainer, balancing valve, insulated 2 in. copper pipes on strut brackets, two duct sensors and a control panel on the wall. The fault `big` puts a 2 1/2 in. iron valve with flanges in its place.
- **Pictures:** `icons/control-loop-*.webp`, renders of our own model in `tools/control-loop-model/`. `-1000` and `-2000` are the opened scene without the plug. `-covers-*` hold the closed duct, the box over the coil pipes and the jackets, see Panels on and off above. The valve is never in the cover: `-valve` is the whole valve, `-valve-large-cut` and `-valve-large` are the large one, and the page draws the one it needs. `-plug` and `-plug-large` have 16 positions of plug, stem and pointer on a clear background. The water is drawn below the plug, in the rooms that `cavity.py` cuts out of the castings (`scene.rooms`).
- **The model** (`loopStep`): one step is half a second in the building, and the page runs 15 times faster. PI controller with a gain in % per °F and an integral time in seconds. The integral stops at 0 and 100 %, so it can wind up. With the integral off a fixed 50 % takes its place. Actuator 90 s, equal percentage plug (`flowOf`), coil 40 s, air from the coil to T1 12 s and to T2 45 s, probe 30 s. `GAINS` and `TIMES` are the positions of the two sliders.
- **What the last minutes look like** (`judge`): `hunting` (three swings in a row that do not get smaller), `offset`, `steady` or `moving`. The sentence below the picture uses it.
- **Faults:** `big` (Cv 74 instead of 19), `stick` (the stem waits and jumps), `far` (the controller uses T2), `reverse` (wrong direction), `cold` (no hot water, which shows windup).
- **Drawn live:** water in the windows of the jackets and through the valve, the plug, air with the temperature it has at every place (`now.trail`), signals along the three cables, the needles of the thermometers, lamps and switch of the panel, its screen with its trend and the bar of both parts, the name plate of the valve, and the trend in `#loop-trend` (own colors for light and dark).
- **Test:** `node the-controls-exchange/tools/test-control-loop.js` (about 70 seconds).

### Hot water plant (edition 6.21, rebuilt in 6.29)

- **Where:** a card in `general-bas-sequences-hot-water-plants`. Ids begin with `hot-`.
- **Calculation:** `advance(set, now, seconds)` moves the whole plant one step: reset schedule, burner stages, water temperatures, flow, bypass, room, condensate and pressure. The building needs 1,000 MBH at 0 °F and nothing at 65 °F. Each boiler gives 120 to 600 MBH. Real minutes pass in seconds.
- **Gas bar:** `compare()` runs the same plant a second time with the other reset setting. The mark is only shown while both plants keep the rooms warm, because a cold room also saves gas.
- **What it shows:** a real layout in inches. Condensing boilers with vertical fire tubes, a primary loop with a bypass, a vertical in-line pump that hangs in the pipe between frames of strut, air separator, expansion tank, water fill with backflow preventer, gas line, flues and intakes through the roof. The room has finned-tube baseboard below the window (never a steam radiator, see the maintainer profile).
- **Pictures:** `icons/hot-plant-2000.webp` and `-1000.webp` are the opened plant without water, fire and snow. `hot-plant-covers-*.webp` are only the boiler doors, the pipe jackets and the cover of the baseboard, see Panels on and off above. `hot-plant-snow.webp` is the snow on the two roofs. Everything that moves is drawn in the script. The model is in `tools/hot-water-model/`.
- **Water in the pipes:** `scene.runs` lists every window in a pipe: which water, which flow, radius, depth, and the pieces that nothing hides. The model works these pieces out itself, so nothing has to be cut out by hand.
- **Test:** `test-hot-water-plant.js` checks the balance of heat, flow and gas over the whole weather range, all faults, the start order, the covers and the 25 parts.

### Building network (edition 6.20)

- **Where:** a card in `general-bas-networks`, also in its folders IP networks, BACnet on IP networks and Find network faults, and in the driver folder BACnet/IP. Ids begin with `net-`.
- **Rules:** `check(set)` says for every device whether it answers a ping, a Who-Is and a read request. `set` has the floor of the laptop, the BBMDs, the question and the fault. `build()` turns one round into messages with a path and a time. The table, the sentence and the laptop screen all come from the same result.
- **Invented addresses:** floor 1 is 192.168.10.0/24, floor 2 is 192.168.20.0/24. Device IDs 1000 to 1102 are on floor 1, 2001 to 2003 on floor 2. The BACnet router and AHU-1 are the BBMDs.
- **What it shows** (rebuilt in 6.35): two floors of a building, cut open, in inches. Above: AHU-1 and AHU-2 with their controllers in open enclosures, an in-line pump on strut with its drive. Below: a wall-hung boiler, the enclosures of BOILER-1 and of the BACnet router, a duct with two VAV boxes on the purple MS/TP cable, and a big screen. On each floor a network closet with a rack: patch panel, switch and UPS, on floor 1 also the IP router with its firewall and the BAS server. The laptop stands on a cart at the rack.
- **Pictures:** `icons/building-network-2000.webp` and `-1000.webp` are the empty building. The laptop on each floor, the loose plug in the enclosure of AHU-2 and the yellow patch cord on switch 2 are small pictures on top. `after()` fills the table.
- **Cables:** `ways` holds the points of each cable as they lie in the picture, straight from the model. The third number is 1 where something hides the cable. There the light is only a shimmer.
- **Big screen:** `server()` asks `check()` for floor 1, whatever the laptop does. A device that the server cannot read is red, a wrong value (same IP address twice) is orange.
- **Test:** `test-building-network.js` compares all 120 combinations with rules that are written down a second time in the test. Change both when a rule changes.

### Explore in 3D (edition 6.19)

- **Where:** folder `general-bas-3d`, last in General BAS Learning. It has no lessons, only `#scene-gallery` with one tile per scene (`SCENE_TILES`: address, sentence, name of the first and of the second setting).
- **Pictures:** `icons/scene-<address>-a.webp` and `-b.webp`, 640 x 400, screenshots of the scenes on a clear background. They load when the folder opens.
- **Motion:** the pointer blends from the first to the second picture (`--mix`). Without a mouse every tile shows its second setting once when it comes into view, and with the keyboard when it gets the focus. Nothing moves by itself with "less motion".
- **A new scene** needs a line in `SCENE_NAMES` and in `SCENE_TILES` and two pictures. `test-scenes.js` checks that no scene is missing.

### Inputs and outputs

- **Where:** a card (`#io-card`) at the top of Panel and field wiring and of its folders Sensors and inputs, Outputs and actuators, Relays, 24 VAC power, and Test instruments. Large view `#io-dialog`, address `#inputs-and-outputs`.
- **What it shows** (rebuilt in 6.34): a training board of birch plywood on strut posts, in inches. On it: a 120 V box with a class 2 transformer and its reset button, a pressure transmitter next to a U-tube manometer on the same hose, the controller with colored plugs, a relay on its box, a current switch, a fan with a guard, and a piece of duct with a damper, its actuator and a terminal block. On the bench: a beaker with the sensor, a squeeze bulb for the pressure, multimeter, laptop and tablet.
- **Pictures:** `icons/io-board-*.webp`, renders of our own model in `tools/io-board-model/`. `-1000` and `-2000` are the whole board. `-off-…` shows the loose wires of one terminal, five small ones show a fault (`-broken-wire`, `-touching-wires`, `-swapped-wires`, `-loose-strand`, `-jumper`). `-fan` has eight positions of the blades and a blurred one, `-damper` 16 positions from closed to open. `-close` is one strip with 19 close-ups for the tablet: every terminal with its wire on and off, IN 2 with the jumper on V, and the places of the faults.
- **Screens:** `onScreen` (four corners of a screen that leans back) and `onGlass` (a flat display) belong to the shared tools of `scene3d` since 6.34. The laptop lists the points of the controller. The tablet shows the terminals where somebody measures. When the wire is off at the right terminal, `PLACES` adds the close-up of the fault after a moment.
- **Manometer:** the oil goes down by half the pressure on the left and up by half on the right, one inch of the model for one inch of water.
- **The circuit** (`circuit(set,now)`): works out resistance, voltage and current at every terminal from the settings, the fault and the loose wire. The screen, the meter, the lamps, the sentence and the four steps below the picture all use it, so they agree.
- **Thermistor:** Steinhart and Hart equation, 10,000 ohms at 77 °F, type 2 and type 3, below a resistor of 10,000 ohms at 5 volts. Transmitter 4 to 20 mA over 500 ohms, 0 to 2 in. of water.
- **Measure at** goes through the six terminals (`POINTS`). **Wire on** off takes the wire away; the meter then measures the loose wire (ohms, mA or volts). Going to another terminal puts it back.
- **Faults:** `open`, `short`, `type`, `swapt`, `jumper`, `strand` (trips the breaker), `coil`, `ct`. As long as the meter is somewhere else, the sentence only says what one sees and where to look. At the right terminal it explains the reading.
- **Drawn live:** water, ice and steam in the beaker, oil in the manometer, signals along the cables, laptop, tablet, display of the transmitter, lamps, the reset button that pops out, the meter with its leads.
- **Test:** `node the-controls-exchange/tools/test-io-board.js` (about 60 seconds).

## 7g. Design rules in numbers (edition 6.42)

Albert asked on December 28, 2026 to learn proper web design and to use it here. These rules come from the public guides of web.dev, the Nielsen Norman Group, GOV.UK and the W3C. `tools/test-design.js` measures them on 16 pages, on a desktop and on a phone, and `run-all-checks.sh` runs it.

| Rule | Number |
| --- | --- |
| Smallest text on the screen | 12 px. The desktop layout is enlarged by 1.125 from 1200 px, so 11 px in the CSS is enough there. Below 1200 px it is 12 px in the CSS. |
| Length of a line | about 62 characters (`62ch`), never more than 88 |
| Size of a target | 24 by 24 px or more, also for links that stand alone. Links inside a sentence are exempt. |
| Titles | one `h1` for each page and no missing level |
| First picture of the page | 1.8 seconds or less on a slow phone |
| Movement while the page loads | layout shift below 0.05 |

- **Words instead of signs:** no dots between facts (`A · B · C`), no arrows after links, no capital letters as decoration above titles. `inWords()` in `app.js` turns the dots of the data into commas. Facts we do not know are left out instead of "not stated".
- **Home stands in the page itself.** `tools/prerender.js` opens the finished page once and writes the Nav tree, the tiles and the lists of Home into `index.html`, each with a fingerprint (`data-made`). `paint(id, html)` in `app.js` compares the fingerprint and leaves the part alone when nothing changed. `build-edition.sh apply` runs it, `prerender.js --check` says whether it is up to date. After every change of `app.js`, the template or the data it has to run again.
- **A link to another place** (`#news`, `#library/...`) would show Home for a moment. The small script at the top sets `data-opening` on `<html>`, and the page says "Opening the page" until the program has set `data-ready`.
- **The 3D trainers are prepared when they are needed.** `trainer(options, build)` stores the plan, `wakeTrainer(link)` builds it: at once in a folder that shows it, otherwise in a quiet moment after the start.
- **Beginner path** (`#path`): `renderStudyPath()` shows the seven steps with a tick for each lesson. The tick is the same record as "Studied" in the properties of a lesson. The button names the next lesson.
- The desktop layout with its 90 percent size between 651 and 1199 px is Albert's choice from November 4, 2026. Only tablets that are used with a finger get the full size.

## 7h. Field calculators (edition 6.43)

`field-calculators.html` is one light page of its own with fifteen calculators, for a phone at the job. Albert asked for new features on December 28, 2026.

- **Source:** `tools/codex/calculators/`. `core.js` has only the formulas and tables, `draw.js` the drawings, `ui.js` the behavior, `calc.css` the looks and `calc-page.mjs` the words and the page. `generate-public.mjs` puts them together.
- **Address:** `field-calculators.html#sensor` and so on. The ids are permanent: `sensor`, `signal`, `address`, `power`, `water`, `valve`, `air`, `duct`, `box`, `mixed`, `humidity`, `reset`, `speed`, `subnet`, `units`.
- **Ways in:** Files in the Nav tree, Learning palette, Tools menu, "On a job?" on Home, and the search. The search knows every calculator by name and by the words people type. That list stands in `app.js` and in `calc-page.mjs`, and the test compares both.
- **How it works:** every value answers at once, there is no Calculate button. Where a formula can be turned around, "Find" chooses the result, and the result line turns green and cannot be typed. The drawing is made at its real size, so its text is never smaller than 12 px.
- **Nothing is saved or sent.** No storage key, no request. The safety check of the generator forbids `<form>`, so the fields stand in a plain group.
- **Sources of the numbers:** 10K Type 2 by Steinhart and Hart, 10K Type 3 from AutomationDirect, 20K from E+E Elektronik (makers of 20K sensors differ a little), platinum IEC 60751, nickel DIN 43760 and the 5000 ppm curve, wire from HyperPhysics, moist air by the ASHRAE formulas. Balco is left out, because no readable public table was found.
- **Dark mode:** `withDark` turns the page. The drawings use `fill` and `stroke`, so their dark colors are written by hand in `calc.css`.
- **Test:** `node the-controls-exchange/tools/test-calculators.js` (about 30 seconds): published values, every calculator on both screens in light and dark, accessibility and the ways in.

## 7i. BAS words and point names (edition 6.44)

`bas-words.html` is a dictionary and a reader in one field. A word filters the list, a point name is taken apart.

- **Source:** `tools/codex/words/`. `words.mjs` has the 228 entries as `[short form, full name, meaning, topic, link]`, `reader.js` reads names, `ui.js` the behavior, `words.css` the looks, `words-page.mjs` the page and `spots.json` the places in the pictures.
- **Words:** own wording, one to three short sentences, no dashes, dots or semicolons. The address is made from the short form (`bas-words.html#cov`, `&` becomes `and`) and is permanent once shipped, so never rename a short form.
- **Reader:** `Reader.read('AHU1_SaTmpSp')` gives the pieces, one sentence, the kind of point and a place. It splits at signs, at capitals and by known short forms, longest first. It says "usually", because every company has its own habits. What it does not know it says so, and it never guesses. A name in a link works too: `bas-words.html#name=ZN-T`.
- **Places:** the ring on the picture uses the places of the parts in four trainers (air handler, VAV box, both plants). After a trainer picture or its parts change, run `node the-controls-exchange/tools/word-places.js` and build again. The test fails when they differ.
- **Search:** the top search knows every short form ("COV: Change of value"). Lessons and folders come first when they have the word in their name. A name that no lesson has is offered to the reader. The list in `app.js` must be the same as `words.mjs`, and the test compares both.
- **Ways in:** Files in the Nav tree, Learning palette, Tools menu, "On a job?" on Home and the search. Nothing typed is saved or sent.
- **Test:** `node the-controls-exchange/tools/test-bas-words.js` (about 20 seconds).

## 7j. Folder pages (edition 6.45)

- **Subfolders are open right away** on a folder with lessons: `renderFolderBrowser` puts them side by side (`.is-compact`), as many columns as fit, two on a phone. The icon, the name and the number are enough. The description is the tooltip. A folder that holds only folders keeps the large list. The visitor can fold them away for this visit to the folder.
- **Level in plain words.** The data keeps `Foundation`, `Next`, `Advanced` and `Reference`. `LEVELS` in `app.js` and in `collection-pages.mjs` shows them as "First steps", "Next step" and "Advanced", and shows nothing for a reference. Change both together.
- **The "Study" title** of the lesson list is there only when a lesson in the list has a mark.
- **Long lists:** the rows use `content-visibility:auto`, so the browser draws the rows near the screen first. The find function of the browser still finds all of them.
- **On a phone** the title and Properties share a line, and so do Filters and the order.
- `tools/test-folders.js` checks all of this on four widths, light and dark.
- **Controls news** is refreshed by hand from dated official papers. An item goes out when a newer notice replaces it. The release watch says "target" as long as the maker has not named a release.

## 7k. Trend patterns (edition 6.46)

`trend-patterns.html` shows sixteen faults as curves. The visitor recognizes the shape in the list, switches between the fault and the healthy run, and reads the usual causes and what to check first. It is a reference, with no quiz (Albert does not want training board labs or quizzes).

- **Source:** `tools/codex/trends/`. `shapes.js` works out the curves with small models of a coil, a room and a plant, `patterns.mjs` has the words and links, `ui.js` draws, `trends.css` the looks, `trends-page.mjs` builds the page and the small pictures of the list.
- **Curves:** every pattern has the same hours twice, `good` and `bad`, with the same number of points, so the lines can bend from one to the other in 0.26 seconds. The "random" ripple is the same on every visit. The page says that the curves are examples and not from a real building.
- **One unit per picture.** Temperature and valve stand in two pictures with one time axis, never on two scales in one. Three line colors at most (blue, orange, green), checked for color blindness in light and dark, and the names stand above the lines. The values follow the pointer or the arrow keys, and there is a table.
- **Numbers in the words** come from the public re-tuning guides of the Pacific Northwest National Laboratory, which are linked as lessons.
- **Addresses** such as `trend-patterns.html#hunting` are permanent.
- **Search:** the list in `app.js` must be the same as `patterns.mjs`. The test compares both.
- **Test:** `node the-controls-exchange/tools/test-trends.js` (about 40 seconds). It also checks that the curves say what the words say, for example nine starts in one hour or 4 °F between supply and return.

## 7l. Realness of the 3D scenes (edition 6.47)

Albert's rule: if a trainer is not realistic in its design and setup, it defeats the purpose. On December 28, 2026 all eight trainers, the control panel and the building on Home were checked against public documents of makers and associations, and about fifty details were corrected. Check a new or changed scene against this list before it goes live:

- **Wires and pipes end somewhere.** Every wire goes to a device, a terminal, a conduit or a bushing. Every pipe that ends in the open has a reason (drain, relief, vent) and points down.
- **Voltages stay apart.** 120 V and 480 V have their own conduit or a divided duct. They never lie beside the bus or the sensor wires. A breaker is fed at the top and leaves at the bottom.
- **Every controller has power.** Two wires at its power plug, from a transformer that can be seen.
- **Every reading has a sensor in the picture,** at the place where the number is measured. A pressure sensor for a loop has one tap on the supply and one on the return.
- **Water flows against the air** in a coil: supply on the side where the air leaves, low. Return on the side where the air enters, high. There are shutoff valves on both sides of a machine.
- **Distances outside:** flues and tower exhaust away from air intakes, the outside air sensor away from exhaust and flues, relief pipes above the roof.
- **Doors can open.** No pipe, stand or cable in front of a door.
- **Labels show the real direction and the real name** (supply or return, mA or 10 A).
- **Say it when the picture is simpler.** Examples: a shortened duct, one diffuser instead of four, valves without insulation. One short sentence at the part is enough.
- **A thin face needs air in front of a printed face** in Blender: `decal` lies .09 in front of its place in the network model. A part behind it disappears.

After a change of a model the pictures on the collection pages (`tools/collection-pictures.py`), the two pictures in Explore in 3D and the building on Home (`tools/building-model/build.sh`) show it only when they are made again.

## 7m. Wiring diagrams (edition 6.48)

`wiring-diagrams.html` shows how fourteen typical devices are connected to a controller. The visitor chooses a mistake, moves a slider or a switch, and measures. The meter and the screen of the controller always show what that circuit would show. It is a reference, with no quiz.

- **Source:** `tools/codex/wiring/`. `circuits.js` has the parts, the wires, the mistakes and the calculation of every circuit, `wiring-words.mjs` has the words and links, `ui.js` draws, `wiring.css` the looks, `wiring-page.mjs` builds the page, `devices.json` has the places of all terminals. The pictures come from `tools/wiring-model/`.
- **Terminals** are named by the device and a number from the left, for example `s.0`. A wire is `[key, color, from, to, way, options]`. `cut` leaves the end at the controller loose, `off` the end at the device. For a current measurement the page takes the wire off its terminal and puts the meter in between.
- **A loose wire must stay loose when the meter goes in.** The first draft showed 0 mA with the meter in series at the loose end, but such a meter closes the loop again. So the broken loop and the broken sensor wire are off at the device.
- **Checked by a separate AI reader** (not a person) against public manuals of drive and sensor makers. Lessons: safeties of a fan must stop the drive in HAND and in AUTO; the start input of a drive wants a dry contact, and many drives count 24 V as "on"; a pair that is crossed at one device in the middle of the bus is crossed there on both cables, otherwise the next device is wrong as well; 0 V across a contact does not mean that the wires are dead.
- **Rooftop unit terminals (6.64):** the board of the unit has one lamp per terminal (`lamps` in `devices.json` and in the state of the circuit). The outputs are dry contacts, R of the unit feeds both commons, and C stays free, because the controller has a transformer of its own.
- **Safety notes** stand on every circuit with 120 V, and under every diagram the page says that the drawing of the device counts.
- **On a phone** the meter hangs below the controller, and the leads run along the right edge, so that they never cover a terminal or a reading. `lane` in a circuit moves them.
- **Numbers and units** are joined with a space that does not break.
- **Addresses** such as `wiring-diagrams.html#loop` are permanent: thermistor, contact, current, loop, volt, resistor, actuator, floating, relay, drive, safety, power, bus, and rtu since 6.64.
- **Search:** "wire a relay" or "4-20 mA wiring" leads with the diagram. The list in `app.js` must be the same as `wiring-words.mjs`. The test compares both.
- **Test:** `node the-controls-exchange/tools/test-wiring.js` (about 45 seconds). It calculates every circuit with every mistake, checks that every wire ends at a terminal, and looks at four widths, light and dark, for words that touch or leave the picture.

## 7n. Points lists (edition 6.49)

`points-list.html` answers a question of every job: which points does this system need? Four systems (air handler, VAV box, chilled water plant, hot water plant), the parts that belong to them, the usual points and the number of inputs and outputs.

- **Source:** `tools/codex/points/`. `points.mjs` has the systems, places and points, `list.js` decides which rows belong to the chosen parts (the page and its builder use the same file), `table.js` draws the table, `ui.js` the page, `points.css` the looks, `points-page.mjs` builds it.
- **A row** is `[point, end of the name, kind, signal, wiring diagram, what it is for, option, built in]`. An option `a|b` means one of both, `a&b` both, `!a` not a. Points that are built into the controller are shown and not counted.
- **The pictures** are the ones of the 3D trainers with the covers off. `x` and `y` of a place are percent of the picture. A place without a picture (`null`) gets a number in the list only.
- **Every name** must be understood by the reader of the BAS words. The test reads all of them.
- **Every option must change the list.** The test checks that, so that no box is there for decoration.
- **Checked by a separate AI reader** (not a person) against public addenda of Guideline 36 and the standards of several universities. Lessons: a current switch shows that the motor runs, not that water moves; the fan speed goes up when the pressure is too low; a smoke detector, a freezestat, a high pressure switch and a vibration switch stop the fan with their own contact, and the point in the program only tells about it.
- **The checkout sheet (6.50)** is the second view of the same page: how to test every point and when it is good. The texts stand in `checks.mjs`, one pair per point name, with a mark for tests that stop equipment. A point without a test, or a test without a point, fails the check. On paper the sheet has columns for the value, OK and notes, and lies on its side.
- **From the 3D trainers (6.50):** `PART_POINTS` in `app.js` connects a part with its place in the list (`#ahu/oat`) and with its test (`#ahu/checkout/oat`). The test compares it with `points.mjs`. `JOB_LINKS` names the field pages for the other trainers.
- **The advice in the trainers and trends was checked the same way (6.50):** 40 sentences changed. The rule for every "On the job" line: when it asks for an action, it also names the step that keeps the reader and the equipment safe (look for a lock or tag, lock off, hold the output by hand before an input is opened, wait for the drive to discharge, let water cool down, open a valve again).
- **Nothing is sent.** Since 6.66 a filled in checkout sheet stays in the browser, see section 7z.
- **Addresses** such as `points-list.html#plant` and `points-list.html#hot/v2` are permanent: ahu, vav, plant, hot, `checkout` and the ids of the places.
- **Paper:** the print view shows the picture, the counts and the table without buttons. Rules for small screens are marked `screen`, because a sheet of paper is as narrow as a tablet.
- **Search:** "vav points" or "ahu points list" leads with the list of that system.
- **Test:** `node the-controls-exchange/tools/test-points.js`.

**The row "On a job?" on Home (6.49).** The six field pages (six since 6.51) stand in one row with their icons, under "Learn from the people who made it", on a phone two in a row. Two rows of three on a desktop, one row from about 1,900 pixels. On a phone, also held sideways, the troubleshooting guide comes first (Albert, December 30, 2026; `order` in `styles.css`). The desktop keeps its order. The list of Files shows how many calculators, words, patterns, diagrams and systems there are (`countLabel` in `app.js`); the test compares these numbers with the pages.

**Every word of the library must find something (6.49).** A search for each single word of all names showed four gaps: johnson, eia, ftt and optimum. The rules that simplify a word must also work when only a part of a name is typed. They stand in `app.js` and, letter by letter the same, in `tools/codex/search-matching.mjs`.

**Typing mistakes in the top search (6.49).** When nothing is found, `respell` in `app.js` looks for the nearest word of the library for every unknown word: one letter wrong in short words, two from eight letters, three from eleven. The line above the results says what was looked for instead. A right word is never changed, and point names with digits go to the reader as before.

## 7o. Troubleshooting guide (edition 6.51)

`troubleshooting.html` helps when something does not work: pick one of 30 problems (24 in 6.51, five for a rooftop unit since 6.64) and answer one question after the other. Yes means go on, the first no is the cause. The picture of the 3D trainer moves to the place of the question.

- **Source:** `tools/codex/guide/`. `problems.mjs` has the problems, `guide-page.mjs` builds the page and turns the short link keys into links, `ui.js` runs it, `guide.css` and `dark.css` are the looks, `places.json` holds the places and the names of the faults from the eight trainers (made by `tools/word-places.js`, run it after a trainer picture or its parts have changed).
- **A question** is `[question, how to check it, what a no means, place, links]`. The good answer is always yes, without a "no" or "not" in the question. Every question works on its own: after "Not solved?" the reader goes on.
- **Lessons from the rooftop problems (6.64):** never build a question on a sensor that a later question doubts. If the problem itself makes a question impossible to answer with yes, it is the wrong question. Every command by hand ends with "release the command afterwards". Only a qualified person reads a lamp inside a live panel.
- **Links:** `fault:vav/leak` opens the trainer with that fault, `trend:`, `wire:`, `calc:` and `test:` the other field pages, `go:` another problem. At most three per question. A link that leads nowhere stops the build.
- **Order:** cheap and likely checks first, then the ones that need tools. Panels with a text come early.
- **Safety first.** A separate AI reader (not a person) compared the first draft with makers' manuals, OSHA and the CPSC and found 28 points. What must stay: gas or a carbon monoxide alarm means leave and call 911; look for a lock or a tag before you switch anything on; no cold water into a hot boiler; never bridge a freezestat and never lower its setting; fill the trap of a condensing boiler again; a fixed low speed before the tube of a pressure sensor comes off; a pump never runs long without flow. The same goes for the checkout sheet (7n): lock off the fan before you trip a vibration switch or reach for a freezestat, and never take the water away from a running chiller or boiler. **Every new text about work on machines needs such a check before it is published.**
- **Without the script** and on paper the page shows every question with its answer, on paper with boxes to tick.
- **Search:** the words people say on a call ("cold call", "fan not running", "controller offline") stand as `also` in `problems.mjs` and in `app.js`. The test compares both and types the first three of every problem.
- **Faults have addresses** since this edition: `index.html#vav-box/fault-leak` opens the trainer and sets the fault. The names are the values of the list "Fault".
- **Permanent:** the 30 addresses such as `troubleshooting.html#duct-low` and the values of the faults.
- **Nothing is saved or sent.** It is a guide, not a quiz: there is no score.
- **No pictures inside the style sheet.** `img-src 'self'` blocks `data:` addresses, also in CSS. The ticks are drawn with a small SVG in the page.
- **Test:** `node the-controls-exchange/tools/test-guide.js`.

## 7p. Ways through the site (edition 6.52)

Three separate AI testers used the site before this edition, in the roles of a newcomer, a technician with a phone and a web designer. No person was among them. They wrote down about 75 places where they got stuck. Most of the first group was about the way back.

- **History:** every place writes a note into the history of the browser (`takePlace` in `app.js`): folder, lesson, filters, the first visible row with its position, the open trainer with its fault, sliders and part. Back, Forward, the yellow arrows and a new load read this note (`goTo`). `history.scrollRestoration` is `manual`.
- **Addresses of lessons:** `#library/<folder>/<lesson>`, for example `#library/track-niagara/N52`. They are permanent like all other addresses.
- **The × of a trainer** goes back to the page from which the first trainer was opened, also after two or three trainers in a row (`depth` in the note). A trainer that was opened by its address closes to Home.
- **Filters** show as buttons above the list (`#filter-chips`). A time filter leaves out videos without a known length; one line says how many and shows them.
- **A star in every row** (`.row-save`) saves a lesson. The page and the menu are called Saved lessons everywhere.
- **Search results** say where a folder belongs and who made a lesson. The last row, "Show all" or "Show the first 60", makes the list longer.
- **Trainers on a phone held upright:** the red bar with the × and the picture stay in view, the text scrolls below them.
- **The field tools share their header** (`tools/codex/tool-frame.mjs`): the short names in a row on a wide screen, the full names in a menu on a narrow one. A new tool page is added to the list there. The frame is 1,240 pixels wide on all of them, and the chosen button is red, as everywhere on the site.
- **The troubleshooting guide** keeps its answers in the history note, so that Back from a wiring diagram finds the same question. Nothing is stored in the browser for this.
- **Test:** `node the-controls-exchange/tools/test-ways.js`.

## 7q. How the pages look (edition 6.53)

The AI tester in the role of a web designer (see 7p) wrote down what looked unfinished. These are the rules that came out of it.

- **One heading style on Home:** 17 px, weight 600, `--reference-text`. Links at the right of a heading are bold, red and underlined. A new section uses `.home-row-heading`.
- **No boxes around plain text.** "Why I built The Controls Exchange" stands on the page with a line above it. A box with a colored stripe is for warnings only.
- **The tree** moves in 4 + 4 px for each level, so that "Station (The Controls Exchange)" and "Communication protocols" fit at the width of 260 px that Albert chose.
- **Lesson rows:** title 600, then one line with maker, generation and version. Column names have no lines between them.
- **The page of a lesson** is at most 640 px wide. "Cost" is a row of its table.
- **Folder pages** end at 1,320 px, texts at about 70 characters.
- **The search in a folder** has the name of the folder in it (`Search in Honeywell`). Nothing found says what and where. Saved lessons and Notes hide search and filters while they are empty.
- **A phone** shows the last two levels of the address and only the edition number at the bottom.
- **Separate pages:** `tool-frame.mjs` is the header of the field tools, the 20 collection pages, privacy and terms. The Niagara collections show the round mark at 32 px, which is its full size in `icons/niagara-generations.webp`.
- **Theme window:** the small previews turn dark with the page.

## 7r. The brand translator (edition 6.54)

`brand-translator.html` shows what the same thing is called in thirteen brands. Its parts stand in `tools/codex/brands/`: `brands.json` (the words), `brands-page.mjs` (the page), `ui.js` and `brands.css`. The test is `tools/test-brands.js`.

- **Addresses** (permanent): `#niagara/ebo` opens two brands, `#override` one topic in every brand, `#find=EIKON` looks a word up. Brand ids: niagara, honeywell, fx, distech, metasys, desigo, apogee, ebo, webctrl, ivu, trane, delta, kmc. Topic ids: system, server, operator, setup, program, programname, graphics, network, plant, room, wall, roombus, trend, alarm, schedule, override, download, backup, login, protocol.
- **A word** has a value `v` (at most 48 characters), an optional sentence `d`, the title of the source `t` and its address `s`. Without an address the page shows only the title. That is right for sources we may not link, such as a copy on a file server or the help site of Schneider Electric, whose terms of May 7, 2026 ask visitors not to link to it.
- **Overrides:** the value always says how to give the point back ("Override, back with Auto"). A download names what it overwrites or restarts. These rows can lead to a wrong action, so check them twice.
- **`traps`** are words with another meaning in another brand. `of` is the brand they belong to, `with` limits them to certain partners.
- **How the words were found:** AI helpers read public documents of the makers in December 2026. A second AI reader compared about half of the cells with the documents and the rest with the research notes, and its corrections are in. No person has checked them on a real screen yet. EcoStruxure is the least proven brand, because its documents refuse automated readers. If Albert corrects a word, his word wins.
- **A new brand** needs all twenty topics, an entry in `app.js` (the search list with `brand:`) and the test.

## 7s. What we do not link, and controls that stay free (edition 6.57)

- **Rule (Albert, December 28, 2026):** nothing that explicitly says it is confidential, and nothing whose publisher asks not to be linked. It counts for lessons, news, events, tool pages, simulator Help and sources.
- **Before a new link:** search the text of the document for "confidential", "proprietary", "not to be disclosed" and "hypertext links", and read what the terms of the site say about linking.
- **Removed in 6.57:** the web help of Schneider Electric (E15, E37 to E40, E53) and a Schneider guide that forbids links to itself (E14), Tridium's Niagara 5 FAQ (N63) and Niagara 4 Hardening Guide (N60), which call themselves confidential, and BMS Parts (N87), whose terms forbid links. `NO_LINK` in `check-site.py` stops the build when one of them comes back. Quote the Niagara 5 product page or Forest Rock's public questions instead of the FAQ.
- **New links to a maker's site:** read its terms of use first. When they restrict links, do not add the link and tell Albert.
- **Controls stay free:** the click area of a part comes from its size in the 3D model and could reach beyond the picture, over the controls below. `scene3d` now cuts it at the edge of the picture and stacks small parts above big ones. `test-covered.js` points at every control of every trainer at six window sizes and also checks that the window fits the screen.
- **Tablets have no 90 % scale** (`pointer:coarse`), so sizes that divide by .9 need a twin rule for touch. The trainer windows had none and were too tall there.

## 7t. The visit counter and the statistics page (editions 6.58 and 6.59)

- **Why:** Albert asked on December 28, 2026 for something "on our end only to know how many users the page has live and how many uses have used it", for "an easy graphical way for me to access the counter live and total user visits historically", and for a report from Claude every morning.
- **Two services count:** Umami Cloud (cloud.umami.is, live view, six months of history) and GoatCounter (`controls-exchange.goatcounter.com`). GoatCounter was added because the free plan of Umami lets no program read the numbers. Both accounts are Albert's.
- **How:** `tools/codex/visits.mjs` is a small script of our own at the start of every page. It sends its messages when a page opens and, on the main page, when a visitor stays in a folder or trainer for 1.5 seconds. `connect-src` allows the two addresses and nothing else. The scripts of the services are not used, because the site loads no scripts from other sites.
- **Three names for GoatCounter,** which counts a name once per visitor until that visitor was away for eight hours: `visit` (the number of visits, with the website before), the page or folder with its name, and `now-0` to `now-143` (five minutes each of a twelve hour clock). The last one is sent once in five minutes while the page is in front and was used in the last ten minutes. It gives the number of people on the site now.
- **What is sent:** the name of the page or folder, the browser language, the origin of the website before, and that somebody is still here. Never add typed words, notes, lesson numbers or the rest of the address. The Privacy page lists exactly this, so change both together.
- **Off** on local copies and in tests (only the public host name counts), with Do Not Track, with Global Privacy Control, and on the privacy page, the terms, 404, the printable worksheets and the statistics page. Visits from data centers count as robots at GoatCounter, so checks of the live site do not raise the numbers.
- **The statistics page `visits.html`** (`tools/codex/visits-page/`) is Albert's own. The address is public, but the page is empty without his GoatCounter key, which he pastes once and which stays in his browser. No page, search or sitemap leads to it, and search engines are asked to leave it out. It asks for new numbers every 20 seconds while it is open. Nothing has to be rebuilt. A browser with the key is left out of the count by itself (Albert asked for this on December 28, 2026), and the switch on the page does the same for a browser without the key. Safari and an icon on the Home Screen of a phone are two browsers. Albert chose the dark screen with the number and the last hour on December 28, 2026. He did not like a display with seven segments ("looks like a calculator") and did not want the layout changed.
- **Never put the key in the repository or the chat.** `tools/visits-report.py` prints the numbers for the morning report. In Albert's Claude environment the key is added to the request on its way out.
- **Limits:** ad blockers hide some visitors, so the real number is higher. Umami: one website and 100,000 messages a month. GoatCounter: free for reasonable public use, four questions in a second.
- **No link to umami.is on the site:** its terms do not allow unauthorized links. Name it as text.
- `test-visits.js` opens every page under the public address with the network cut off and reads each message. `test-visits-page.js` plays GoatCounter with invented numbers and checks the page.

## 7u. The search field on the separate pages, and the notes of the lessons (edition 6.60)

- **Where:** in the band of the seven tool pages and the learning collections, not on privacy, terms and the statistics page. `toolHeader(current,version,find)` in `tools/codex/tool-frame.mjs` places it. The source is in `tools/codex/site-search/`. `generate-public.mjs` puts its script behind the visit counter and corrects the hash.
- **What it does:** up to seven names come up while a visitor types: folders, 3D trainers, calculators, words, trends, wiring, problems and brands. Enter opens `index.html#search/<words>`, where the full search shows all lessons. The words disappear from the address there, and the counter never sends them. No form and no request is involved.
- **After a change of folders, trainers, words or tools** run `node the-controls-exchange/tools/search-names.js` and build again. `test-site-search.js` compares the list with the main page.
- **Below 1,240 pixels** a button with a magnifier opens the field in a row of its own. The slash key works everywhere.
- **Notes of lessons** say what helps the visitor: what it covers, what it does not cover, which version, what is needed to try it. How and when the link was checked stays in the line with the date. Short sentences, no "authorized", "entitlement" or "original publisher". Most lessons need no note.

## 7v. Who is in command? (edition 6.61)

- **What it is:** `who-is-in-command.html` shows one BACnet output with its sixteen priority slots as a rack with cards, and the exhaust fan that follows it. Twelve cases: how it works, what goes wrong on site, and a free one. The addresses `#normal`, `#empty`, `#minimum`, `#smoke`, `#forgotten`, `#twice`, `#same`, `#sixteen`, `#hand`, `#service`, `#restart` and `#free` are permanent.
- **Source:** `tools/codex/command/`. `rack.js` holds the rules and knows nothing of the page, so the test can ask it directly. `cases.mjs` holds the texts, the lessons and the table with the usual levels of five systems. `ui.js` draws cards, fan and switch. `places.json` comes from the model in `tools/command-model/`.
- **Rules it follows:** lowest number wins, release empties one slot only, no level means 16, the minimum time copies the value into slot 6 where nobody else may write, slots 1 to 5 do not wait for it, all empty means the fallback value. A writer that gets another slot leaves its old card behind, as at a real point. What a controller does after a restart depends on the maker, and the page says so.
- **Levels of the systems:** every line of the table was read in the public document that is linked next to it. Change a line only with a new document.
- **Safety:** each line that sends a visitor to a real fan names the check for people first. Out of service and an override are no locks, and the page says it. Keep this when you change a text.
- **Header:** with ten names (since 6.62) the row of tools needs 1,240 pixels. Below that the menu "Tools" takes its place (`tool-frame.mjs`), together with the button of the search field. The width stands in `tool-frame.mjs`, `site-search.mjs` and `test-site-search.js`.
- **Links from other pages:** `slot:<case>` in the troubleshooting guide, `s-slots` in the BAS words, and `slot:` in the search of the main page.
- **Test:** `test-command.js`.

## 7w. Sequence reader (edition 6.62)

- **What it is:** `sequence-reader.html` holds a sequence of operation for each of the seven systems of the points lists, 89 sentences together. A click on a sentence shows its devices in color in our 3D picture, the points it needs, a test, when the test is good and where to look if it does not work. The addresses are `#<system>/<sentence>`, for example `#ahu/reset`, and are permanent.
- **Source:** `tools/codex/sequence/`. `sequences.mjs` holds the sentences. The field `p` lists point names of `points/points.mjs`, and the page builder takes kind, signal, wiring diagram and place from there, so a point is described in one place only. `mark.js` finds the conditions and the numbers in a sentence. `ui.js` places the numbers, moves neighbors apart and prints the test sheet.
- **Text rules:** the sentence itself is written like a real specification ("shall"). Everything else is plain. The numbers are usual examples, and the page says that the numbers of the project come first.
- **Safety:** `stop: 1` marks each test that can start or stop a machine. The tests were read twice by an independent AI reader, 20 and 7 findings were worked in, and no person has reviewed them yet. A new or changed test needs the same check.
- **The same list stands in the search** of the main page (`seq:` in the app script). `test-sequence.js` compares both.
- **Ways in:** folder in Files, Home, Tools menu, palette, the points lists, the BAS word SOO and "On a job" in five trainers.

## 7x. The rooftop unit (editions 6.63 and 6.65)

- **Place:** folder Air handlers (`#rooftop-unit`), below the card of the air handler. Prefix of the ids: `rtu`. The trainer itself is the block "Edition 6.63" in the app script.
- **What it shows:** a packaged unit of about 20 tons on its roof curb, with hood, economizer, filters, cooling coil with two circuits, belt driven fan with a drive, gas heat with four tubes, control box, two compressors, condenser, disconnect, gas line, ducts and the room below. The panels are on when it opens.
- **The program** is that of a thermostat with two steps of cooling and two of heating. One second is about a minute and a half. Cooling with outside air alone is allowed up to 65 °F outside. Since 6.65 the cooling and the heating setpoint lie five degrees apart (energy codes ask for that much), a stage starts half a degree past its setpoint and stops half a degree on the other side, and the second stage may start when the first one has run for 15 minutes. A compressor helps free cooling only when the program wants the damper fully open. The filter switch works only at high fan speed, and its alarm stays until it is reset. Compressors keep three minutes between starts and lock out after three trips of a pressure switch. The burner runs its steps in order: draft fan, spark, flame, and it locks out after three tries. All numbers are simplified and stand at the top of the block. The proof of air takes about two minutes here instead of 30 seconds, and the burner runs slower too, so that both can be seen.
- **Faults:** loaded filters, broken belt, damper stuck closed or open, sun on the outside air sensor, dirty condenser, refrigerant leak, closed gas valve. Some faults show only in certain weather. Then the sentence below the picture says which weather to choose.
- **Pictures:** `icons/rooftop-unit-*.webp`, renders of our own model in `tools/rooftop-unit-model/`. `-covers-*` hold the panels, `-economizer`, `-wheel` and `-fans` are strips, `-filter`, `-belt`, `-lint` and `-gas-valve` show a fault.
- **Sources:** public installation manuals of several makers were read for the order of the parts and the steps of the burner. Nothing was copied, and no maker is named. The tips were read by an AI safety reader, not by a person. An AI helper with the task of an HVAC engineer checked the model, the numbers and the sentences for 6.65 and found 21 mistakes, which are corrected. What to remember for the next unit: relief air leaves before the return damper, hot gas enters a condenser high and liquid leaves low, a solid panel stands in front of the compressors so that the fans pull through the coil, a gas line has a shutoff valve before its regulator, power never runs through a coil, a jumper test needs G before Y1, and the boiling temperature follows the air that leaves the coil.
- **Where else it stands (6.64):** on the building on Home, as `rtu` in `points/points.mjs`, `points/checks.mjs` and `sequence/sequences.mjs`, and in the reader for point names (`roof` in `words/reader.js`, which looks at every name that starts with RTU). `PART_POINTS` in the app script ties the parts to their points. The numbers of the sequence are the ones of the trainer: change both together.
- **Test:** `node the-controls-exchange/tools/test-rooftop-unit.js` (about 60 seconds).

## 7y. What the testers changed (edition 6.65)

- **Parts of the trainers in the search of the tool pages:** `search-names.js` wakes every trainer first and adds each part as `index.html#<scene>/<part>` with the name of its scene. A part whose name is also a BAS word or a diagram is left out. Problems, cases, points lists, wiring diagrams and trends bring their search words along.
- **Short words** (up to three letters) have to stand at the beginning of a word in `site-search/ui.js`, because "rtu" is also inside "virtual" and "startup". When no name fits, the list says so and offers the full search.
- **`index.html#search/<words>`** can run before the trainers are awake. The last step of `prepareTrainers()` searches again when the list is still open, so names of parts appear a moment later.
- **"Outdoor" means "outside"** in both search normalizers. A sentence with "shall" that finds nothing leads to the sequence reader.
- **A part that is opened by its address** takes the panels off when all its places lie behind them, also when its text forgets `inside`. `test-scenes.js` opens every part of every trainer this way and looks for its ring. On a phone it also scrolls to the text.
- **Narrow phones:** the header of the tool pages needs the small form up to 384 px. 360 px is a very common width, so look at 320, 360 and 390 px.
- **Cause and effect stay close on a phone:** the result of a choice belongs right below the choice, not below a tall picture.
- **`sign` in `command/cases.mjs`** is the line under a case in the list: what somebody sees at the machine.
- **Steps at a machine:** a check must be able to find the fault it is made for. The mark on an actuator says nothing about a clamp that slips, and a locked off unit closes its spring damper. Say who does the step, what is locked off, and how everything goes back.
- **One thing at a time** (cases, wiring diagrams, trends, calculators): the next one starts at its heading, on a computer too. The page moves only when the heading is above the screen. In the sequence reader a new explanation starts at its heading, a long one moves along when the page is scrolled, and next to the last sentences `room()` gives it enough space. `test-one-at-a-time.js` tests it.
- **No element may have the name of an address.** The button `id="restart"` caught the address `#restart`, and the browser jumped to the button. The same test looks for this.
- **`needs` in a trainer** (rooftop unit) names the sliders that a fault address sets first, so that the fault shows at once: `needs:{gas:{outside:20,sun:0}}`.
- **"How it works" in the list of parts** (`data-intro`) brings back the first text of every trainer.
- **Small parts under a finger:** `fingerAt()` in the shared trainer code gives a tap beside a small part to that part, but only when the finger hit an empty place or a large part. Do not enlarge the click areas themselves: they pushed neighbors out of reach, and `test-covered.js` found it.
- **`here` in `command/cases.mjs`** is what somebody tries on the page. `look` is what is done on a job. Keep the two apart.
- **A question in the troubleshooting guide needs an answer No that is the cause.** A missing low limit does not freeze a coil, so it became advice at the end.

## 7z. Checkout sheets to fill in (edition 6.66)

- **What it does:** on the checkout sheet every point has the buttons Passed and Failed, a field for the value found and a field for a note. The note appears as soon as something is entered. Under the equipment name stand the saved sheets of all systems, then Project, Date and Checked by. Above the table stand the progress and "Clear this sheet", which asks once more and ignores the second tap of a double tap. The points list shows the saved sheets at the top.
- **Storage:** `localStorage` key `controls-exchange-checkout-v1`, `{v:1,who:['project','checked by'],sheets:{'vav|VAV1':{t,on,about:['project','2026-12-29','checked by'],rows:{'ZNT/AI':[1,'72.4','note']}}}}`. `who` holds what was typed last, a new sheet begins with it. The date is filled in with the first entry. The name of a sheet is the system and the equipment name (32 characters, other signs become a dash). 1 is passed, 0 is failed, an empty text is open. An empty row or sheet is deleted. `read()` in `points/ui.js` accepts only what fits this form. Every change first reads what another tab may have written. The key is permanent.
- **Another equipment name is another sheet.** The page says "New sheet AHU2. AHU1 is kept." and offers "Rename AHU1 to AHU2", which takes the results along. The sheet to rename is the one that was open when the field got the focus (`from`), because the letters pass other sheets on the way (VAV-1 while somebody types VAV-12). The sheet that was used last opens first, with what belongs to it.
- **Paper:** the hidden cells `.fill` carry the same entries as text. The title names the unit, and the file gets its name (`AHU1 checkout`). A failed point says FAILED.
- **Excel:** the copy holds plain text and an HTML table. The table marks everything except plain numbers as text (`mso-number-format`), because Excel turned 4-20 into a date and =ON into an error. It is written in a `copy` event: the newer clipboard interface of the browser removes that mark.
- **A browser that keeps nothing** (private window, full storage) says so above the table.
- The Privacy page has its own section "Checkout sheets". In 6.66 it was announced but missing, now `test-points.js` looks for it. Never send these entries anywhere, also not to the visit counters.
- **Test:** `test-points.js`, parts "filling in the sheet" and "a whole job". It runs over a small local web server: in local files (`file://`) Chromium loses entries of `localStorage` when the page changes quickly, over http it does not. A new test that reads stored entries after a page change should do the same.

## 7aa. Slow reception (edition 6.67)

- **Why:** technicians open the site in mechanical rooms. On a line with 1.6 Mbit/s the points list took 3.4 seconds to load and takes 1.8 now (626 KB before, 304 KB now).
- **Single icons:** only Home loads the sheet `icons/nav-icons.webp`. Every other page loads the icons it needs one by one as `icons/icon-<id>.webp` (about 2 KB each). `singleIcons()` in `codex/icons.mjs` swaps them while the pages are generated and stops with a message when a file is missing. Then run `python3 the-controls-exchange/tools/single-icons.py <icon id>`. After a change of the sheet, run it for all existing single icons.
- **Small previews:** `icons/scene-<name>-s.webp` (336 x 210) for the pickers of the tool pages. Home and the folders keep `-a` and `-b`.
- **Early taps on Home:** Home shows after less than a second, but its program arrives with the last byte. `PAGE_BOOT` in `generate-public.mjs` remembers the last button that was tapped (`aria-busy`), and `cxReady()` at the end of `app.js` presses it. Links and typed words were already kept.
- **The sign "Loading the lessons"** (`.still-loading`) appears after one second and only as long as the program is missing. For a link to another place the page says "Opening the page" instead.
- **Test:** `test-slow-line.js`. It also has a limit in KB for every tool page. Raise a limit only with a good reason.

## 7ab. Safari (edition 6.69)

- **Why:** until 6.68 every test ran in Chromium, but many technicians use an iPhone. `test-webkit.js` opens every page in WebKit for Linux next to Chromium, uses the same buttons, choices and sliders in both and compares the words, the open windows and what a click on a 3D picture meets.
- **What it found:** three wrong sizes (below) and nothing in the programs. It is not a real iPhone: touch, the keyboard, the bars of Safari and printing are not covered.
- **Window height:** on computers the workbench is enlarged with `zoom` (.9 and 1.125, Albert's choice). Chromium enlarges `100dvh` and `100vw` together with the page, WebKit does not. Never write `100dvh / 1.125` again: use `var(--cx-dvh)`, the window height in lengths of the page. `PAGE_BOOT` measures it once and sets `data-units="window"` on `<html>` where the browser leaves them alone.
- **Container queries** in the enlarged part switch at slightly other widths in WebKit. Both layouts have to look good, as the row "On a job?" does.
- **A window (`dialog`) with `display:grid`** needs `align-content:start`, otherwise WebKit stretches it to the full height.
- **Old Safari:** no lookbehind (`(?<=`, `(?<!`) in the scripts of the pages. Versions before 16.4 stop at it, and then nothing on the page works. `check-site.py` refuses it.

## 7ac. Phones held sideways (edition 6.70)

- **Layout:** one block in `styles.css` (`orientation:landscape`, at most 500 px high, 560 to 1000 px wide). The window fills the phone. The picture stands at the left and stays (`position:sticky`), everything else is a second column that scrolls: controls first, then the sentence, the readings, the trend and the texts. The parts inside are lifted into one grid with `display:contents`, so the HTML is the same as everywhere.
- **Picture size:** `--tall` (height divided by width of the picture, set by `scene3d`) gives the width at which the whole picture fits the height of the phone.
- **A tapped part** starts its text at the top of the second column (`handheld()` in `scene3d`). When the window opens with a part (`#air-handler/belt`), it jumps there without a smooth scroll: WebKit stops a smooth scroll that starts while the page is still being laid out.
- **Large phones** are wider than 900 px when they are held sideways and get the layout of the computer. The tiles of Home then need the narrow logo column.
- **Test:** `test-sideways.js`, four phone sizes and all nine trainers.

## 7ad. The building on Home (edition 6.71)

Albert asked for it on December 29, 2026: a building that is set up like a real one, with the equipment and the rooms it serves, a chilled water plant with two-way valves and drives on the pumps, a hot water plant with three-way valves, fan coils of several kinds, and the pipes in the open. Not too tall, so that the machines stay easy to see, and with a sign that they can be clicked. No names on the picture.

- **Where things are.** Basement: chiller, chilled water pumps and condenser water pumps with drives, flow meter, air separator, expansion tank, minimum flow bypass, city water booster, plant panel, leak detector. Floor 1: lobby, controls shop with the MS/TP panel and the input and output board, network room with its own split unit. Floors 2 and 3: air handler with two VAV rooms each (AHU-1 open, AHU-2 with its covers on). Floors 4 and 5: seven fan coils (console, ducted, four-way and three-way cassette, stack) and a fresh air ventilator per floor. Floor 6: cafeteria below the rooftop unit. Roof: rooftop unit, exhaust fan, boiler room with two condensing boilers and two constant speed pumps, cooling tower, elevator machine.
- **Why it is set up like this.**
  - Chilled water is variable primary flow: two-way valves at the coils, drives on the pumps, a pressure sensor at the farthest coil, a flow meter on the chiller side and a bypass that opens when the flow gets too low.
  - Hot water has three-way mixing valves in the coil returns with a bypass from the supply. The flow in the loop stays about the same, so these pumps have no drives. The price is a warmer return, and condensing boilers condense less.
  - The network room has its own split unit, so the plant can stop at night.
- **After hours.** Fans off, outside air dampers closed, chiller, tower and their pumps off. The hot water pumps run when it is cold outside. Fan coils start their own fan when a room gets too cold. On the VAV floors the boxes open first, then the air handler starts with its outside air damper closed.
- **The page.** Block "Edition 6.71" in the app script. `FLOORS` lists every machine by floor, `TEXT` its name, its three sentences (what it is, occupied, unoccupied) and its links, `PARTS` the smaller parts, `WATER` the three systems. `OUTLINE`, `PART`, `EDGE`, `FLOW` and `SIZE` come from the model.
- **The zoom** moves one large picture (`.tower-world`). Zoomed in, the bands of the 4,440 px render that are in view load on top of the small picture. A machine keeps some of its surroundings, so small ones stay small on purpose.
- **Addresses:** `#building/<machine>` and `#building/<machine>.<part>`, for example `#building/ahu1.v3`. They are permanent like all others.
- **Numbers and units (Albert, December 31, 2026, edition 6.83):** a number never ends a line without its unit. Texts of the building use `\u00a0` between them, also in the clock ("10:00 AM"). The BAS words get it from `units()` in `words/words-page.mjs`, the trainers from `units` where a part is explained. `test-building.js` and `test-bas-words.js` look for a plain space.
- **No permanent lines (Albert, December 30, 2026, edition 6.77):** a machine has no outline of its own. It gets a white one while the mouse is on it or on its name in the directory. "Click a machine to zoom in" and the directory tell that machines can be clicked. The green lines of "Show what runs now" and the red one of a stopped machine stay. Since edition 6.82 (Albert, December 31, 2026: "Remove yellow lines") the small parts inside a machine have no line either. They get a white one while the mouse is on them or on their button under "Look closer", and a red one while they are open.
- **Motion (his wish, longer than 300 ms):** the zoom, the lights that go off floor by floor, the elevator. The water moves only while its button is on. With `prefers-reduced-motion` everything changes at once.
- **Pictures:** `icons/tower-<day|night>-<on|off>-*.webp`: two whole sizes, eight bands and the elevator car for each state. Dark theme is night. The people are there while the building is occupied.
- **Model:** `tools/building-model/` (README there). A change of a trainer model shows only after a new render.
- **Do not claim:** tons, pipe sizes, code rules, or that this is a high-rise by code. It is a slice of a building, drawn to be read.
- **Read by:** two AI helpers, one for the design and one for picture and texts. No person has checked it yet.
- **Sources read:** public design guides on variable primary flow and three-way valves, university and VA standard details for coil hookups, and articles about real tall buildings. Nothing was copied.
- **Test:** `node the-controls-exchange/tools/test-building.js` (about two minutes). A new machine goes into its `MACHINES` table too.

## 7af. The fan coil unit (edition 6.72)

- **Place:** folder Air handlers (`#fan-coil`), below the rooftop unit. Prefix of the ids: `fcu`. Its block in the app script starts with "Edition 6.72".
- **What it shows:** a four-pipe unit above the lowered ceiling of a hotel room, seen from the side, with controller, filter, fan, chilled and hot water coil, both valve hookups, drain pan with float switch and trap, outlet, room sensor, occupancy sensor and window. The covers are on when it opens.
- **The program:** the fan stays at low speed while a valve does the work, and it speeds up only after the valve is fully open. Between the two setpoints both valves are closed. With nobody in the room the setpoints lie farther apart and the fan rests until one of them is reached. A full drain pan stops the fan and closes both valves until someone presses Reset. The numbers are simplified and stand at the top of the block.
- **Faults:** clogged drain, dirty filter, fan motor, chilled water valve that leaks, swapped valve wires, air in the heating coil. Some show only in certain weather, and then the sentence says what to change. Swapped wires run away on their own as soon as the room passes a setpoint. Only an exactly balanced room hides them.
- **The window** is blue by day. With a negative load it is night, it snows, and the lamp is on while somebody is in the room. The lamp light is drawn before the window, otherwise the day comes through the glass.
- **Pictures:** `icons/fan-coil-*.webp`, renders of our own model in `tools/fan-coil-model/`.
- **Where else it stands:** `fcu` in `points/points.mjs`, `points/checks.mjs` and `sequence/sequences.mjs`, the problems `fcu-warm`, `fcu-cold` and `fcu-water` of the guide, `coil` in `words/reader.js` for names that start with FCU or FC, `PART_POINTS` in the app script, and the fan coils of the building on Home.
- **Sources:** public guides of makers, a VA standard detail, university standards and a maintenance handbook, read for the order of the parts and the usual way to control them. Nothing was copied, and no maker is named. An AI helper read all machine texts for safety and accuracy. No person has checked them yet.
- **Test:** `node the-controls-exchange/tools/test-fan-coil.js` (about 40 seconds).

## 7ag. A day in the building (edition 6.73)

Albert picked it from the list of December 30, 2026: a summer and winter switch, a clock for one day, and "what happens if" on the building of 7ad.

- **The controls** stand in the panel beside the building: Occupied and Unoccupied, Summer and Winter, a slider for the time in steps of half an hour, the three water systems, Show what runs now.
- **The clock** works through `DAY` in the app script: night, early start, people arriving, working day, lunch, hot afternoon, a late meeting on floor 5. Each entry has its hour, its name, the state of the building, the outside temperature in summer and winter, and its text. The lights and the people follow the hour. Occupied sets the clock to 10 AM, Unoccupied to 9 PM.
- **What runs** comes from `RUNS`: for each season and state the machines that run and the ones that start only now and then. Show what runs now marks them on the picture and names them in the panel. Something that starts only now and then has a dashed outline, so the color is not the only sign. `PASSIVE` lists what neither runs nor rests (tanks, ducts, sensors).
- **What a machine does right now** comes from `NOW`, `EARLY` and `LATE`. Without an entry the two sentences from `TEXT` are used.
- **What happens if** comes from `STOPS` (what happens first, what follows, who notices nothing) and `ASK` (which question stands on the card of which machine). The machines that notice it light up. No answer sends anybody to a machine. If one ever does, it names the lock first (7n).
- **Zoomed in**, the picture ends where the ground ends, so there is no empty strip below the basement.
- **An unknown address** (`#something`, `#library/something`) leads Home since this edition. Before that it led to the Drivers folder.
- **Read by:** an AI helper for physics and safety. Its corrections are in. No person has checked the texts yet.
- **Test:** `node the-controls-exchange/tools/test-building.js`.

## 7ah. The pump and its drive (edition 6.74)

- **Place:** folder Chilled water plants (`#pump-and-drive`), below the plant. Prefix of the ids: `pump`. Its block in the app script starts with "Edition 6.74".
- **What it shows:** one base-mounted chilled water pump with everything around it (suction and discharge valve, flexible connectors, strainer, check valve, gauges, inertia base with springs, expansion tank), its drive with disconnect, a plant controller, a flow meter, and above it three air handlers with two-way valves. The pressure sensor is at the last one. The covers are on when it opens.
- **The program:** the valves open until each coil has its water. The drive holds the pressure at the last coil. The pump follows the affinity laws, the pipes follow a square law, and the point where both meet is the black dot in the chart. "Without a drive" is the same pump at 60 Hz whose water is held back by the valves. The numbers are simplified and stand at the top of the block.
- **Faults:** half closed valve, clogged strainer, broken coupling, wrong direction, air in the pump, pressure sensor that reads too low.
- **Safety in the texts:** Off on the drive is no lockout. A pump never runs against a closed valve. The coupling guard comes off only behind a lock.
- **Covers and live drawings.** The cover picture lies above the canvas. `pics.py` (function `sheets`) makes it transparent where both renders are the same and punches holes at dials and displays. Without that the displays stay dark while the covers are on. The fan coil unit uses the same function. A new trainer with a display needs it too.
- **Pictures:** `icons/pump-*.webp`, renders of our own model in `tools/pump-model/`.
- **Where else it stands:** the problem `flow` of the guide, the pumps of the building on Home, the parts Pump and Drive of the chilled water plant.
- **Sources:** pump standards of universities, guides of the U.S. Department of Energy (two of them are lessons now) and articles about pressure control, read for the order of the parts and the usual way to control them. Nothing was copied, and no maker is named. An AI helper read all machine texts for safety and accuracy. No person has checked them yet.
- **Test:** `node the-controls-exchange/tools/test-pump-and-drive.js` (about 40 seconds).

## 7ai. Words that explain themselves, and the way from a fault to its steps (edition 6.75)

- **Explained words.** In the cards of the 3D trainers, of the control panel and of the building, in the troubleshooting guide and in the sequence reader, a technical word has a dotted line. A tap opens its meaning below the paragraph, a second tap or Escape closes it. At most five words per card, each one once, and never the word that the card itself is about.
- **Where they come from:** `tools/codex/words/tips.mjs` lists the patterns and takes the first one or two sentences of `words.mjs`. The troubleshooting guide and the sequence reader import it. `index.html` has the same list as `WORD_TIPS` in the app script. When a word or a meaning changes, copy the list again (`node -e "import('./the-controls-exchange/tools/codex/words/tips.mjs').then(m=>console.log(JSON.stringify(m.WORD_TIPS)))"`). The test compares both.
- **`withWords(title)`** gives a function that marks the words in a piece of HTML. Use one per card, so that a word is marked only once in text and job. Watch words with two meanings. `OTHER_MEANING` gives "coil" in the control panel and at the inputs and outputs the meaning of a relay coil, and "gateway" in the building network the one of the default gateway. A unit that has locked out leads to Lockout, a power that is locked out to LOTO, and "never bypass" to Bypassed safety, not to the pipe. The fourth value of a rule (`root`) keeps two meanings of one word out of the same card.
- **From a fault to its steps:** `FAULT_GUIDE` says for each trainer which problem of the troubleshooting guide belongs to a fault. `~name` is a trend pattern instead. `io/ct` and `net/loop` have no fitting problem and so no link. A new fault needs an entry here.
- **Nineteen new words** (coil, damper, diffuser, load and more) make 250. `ALSO` in `words-page.mjs` holds other names that people type, for example air handler for AHU.
- **Tests:** `test-word-tips.js` (about 20 seconds) and `test-fault-links.js` (about 15 seconds).

## 7aj. What three AI testers found (edition 6.75)

A newcomer, a technician with a phone and a bug hunter (three AI helpers, no people) tried the site on December 30, 2026. `test-second-look.js` repeats their findings one by one (about 60 seconds). What changed in how things work:

- **Address of a machine:** `#building/<machine>`, `#building/<machine>.<part>` and `#building/stop.<question>` stay in the address bar while the building is zoomed in. `towerPlace()` tells the history what is open, `towerPut()` puts it back. Leaving goes one step back in the history (`towerLeft`), so that Back does not open the machine again. Season, hour, water and What runs now come back only after a reload. The visit counter still sees Home.
- **Escape** works on the whole page while a machine is open, but not in a field, a menu or the Nav tree.
- **A trainer starts over when it is closed** (`startOver`): it runs, no fault is set, an alarm is reset. Back and Forward still bring the fault of their place, because the history keeps the fields. Switches are put back last, because a slider can turn one off.
- **The keyboard goes on where the trainer was opened** (`sceneFrom`).
- **The close event of a dialog comes late** (up to 60 ms). If the trainer is open again by then, the handler does nothing. Without this a part that was opened by its address lost its ring now and then.
- **An address of a page closes every large view** (`hashchange`), also the control panel, which stands on Home itself.
- **Search:** every fault of a trainer is an entry (made in `trainer()`), words written together are split where both halves are words of a name (`twoWords`), and small words are dropped when a sentence finds nothing.
- **A sentence of a trainer follows what the machine does now,** not only what the program asks for. "Not enough" may come only when the fan and the valve have arrived at their end and the load is really larger than the unit.

## 7ak. Paper, notes and simulators (edition 6.76)

Two more AI testers (no people) went through saving, backup, printing, the keyboard and the nine program simulators on December 30, 2026.

- **Paper:** the start line in the head of every page (`THEME_BOOT` in `theme.mjs`) takes the dark theme off before printing and puts it back afterwards. It ends with `;` because other scripts follow it. `privacy.html`, `terms.html` and `404.html` hold the same line by hand. `TOOL_FRAME_CSS` hides menus, search and back links on paper. `points/ui.js` writes the open list to `data-list` on the page, so that a long checkout table can start on a new sheet.
- **A change of the window size resets nothing.** Printing and the keyboard of a phone change the size too. The tool pages open their list only when nothing is open yet.
- **Notes:** another tab takes over a changed note at once (`storage` event). A backup can have 12 MB. Of two notes for one lesson the newer one stays, and the message says how many. Notes of the first editions (`albert-ame-controls-study-v1`) are still read and never removed.
- **Simulators:** messages move into the open window (`toast` in `wb-core.js`, `irm-ui.js` and `ebo-core.js`), because a window lies above the whole page. A window that must not close while something is being edited gets `stay` in `Wb.dialog`, which also holds the Escape key. The security rule of the pages forbids `data:` pictures, so a diagram of the EBO editor is saved as an SVG file instead of going to the clipboard. The IRM simulator keeps the values that an operator has set. In the QronoX simulator a new name of an object goes to every place that uses it (`moved` in `qx-find.js`), and a project with changes is never replaced without a question. Blocks may lie up to 20,000 pixels from the corner of a sheet.
- **Tests:** `test-paper-and-saving.js` (about 30 seconds) and new lines in the tests of the IRM, EBO, Spyder, CCT, PPCL and QronoX simulators.
- **Slider names (all trainers):** up to 1000 px wide the name of a slider never breaks (`white-space:nowrap`, `min-width:min-content`). A slider without room takes its own row. On phones the pause button and the covers button share the first row (`order`). `test-scenes.js` checks both at 16 window sizes.
- **Troubleshooting guide on a slow phone:** a short script in the head marks the page with `is-early`, so the problems are hidden before their pictures (92 KB each) can load. The mark goes away when the page has loaded. Without scripts all problems stay visible.
- **Lists that follow a trainer text:** after a fault name or a part name changes, run `word-places.js`, build, `search-names.js`, build.
- **Percent:** readings are written `45%` without a space, whole sentences say `45 percent`.


## 7al. The energy recovery ventilator (edition 6.78)

Albert picked it on December 30, 2026 ("Build the trainer"). It is the twelfth 3D trainer: `#energy-recovery`, with 41 parts (`#energy-recovery/wheel`) and ten faults (`#energy-recovery/fault-belt`). **Edition 6.85 rebuilt it as a rooftop unit with heating and cooling. Section 7al-2 describes that unit and replaces what this section says about the model, the program and the faults.**

- **The unit:** old air goes through the upper chambers and fresh air through the lower ones. The wheel stands between them in a slide-out cassette with its belt, motor, seals and rotation sensor. Around it are two fans, two filters, two dampers, the low limit, the ducts, the disconnect, the drive and the controller. The order of the parts follows public manuals, field guides and research reports. There is no maker's name on it.
- **The program** (`plan` and `step` in the app script): 1,200 cfm, rooms at 72 °F, supply air goal 65 °F. A clean wheel at full speed gives back 75% of the difference. Below the goal the wheel runs as fast as needed, between 65 and 74 °F it stands still, above 74 °F it runs at full speed. Below the frost setpoint it slows down so that the exhaust air stays warm enough. Frost can grow below 0 °F at 20% humidity in the rooms, 5 °F at 30% and 10 °F at 40%. The low limit trips at 38 °F behind the wheel and has to be reset by hand.
- **The chart** shows the temperature behind the wheel for every temperature outside, with the zones Frost, Full speed, Slower and Off. The two bars compare the heating or cooling with and without the wheel. The cooling figure counts heat and moisture, and its label says so.
- **Faults:** broken belt, wheel held at 0% by hand, frost control set too high, dirty wheel, clogged filter, exhaust fan off. Two of them send no alarm on purpose, because that is what field studies found.
- **Also new:** two problems in the troubleshooting guide (`erv-cold`, `erv-air`), two BAS words, seven lessons, a button on the ventilators of the building at Home.
- **Dangerous advice to avoid** (found by the check): "Look at the disconnect switch" as the first step for a unit that does not run. A switch that is off may be the lockout of somebody inside. Always write: leave it and ask. The same check asked for "set it back to Off" after the try to start (now also in the pump trainer), for closed doors when measuring behind the wheel, and for a word about springs that close a damper when the power goes off.
- **Sources that must not be used:** a maker's start list for ventilators that is marked confidential, and pages that refuse automated reading.
- **Read by:** one separate AI helper for safety, accuracy and wording. It had 30 findings and all are worked in. No person has checked the texts yet.
- **The model** is in `tools/energy-recovery-model/`. **Test:** `node the-controls-exchange/tools/test-energy-recovery.js`.
- **On the tool pages since 6.79** (Albert, December 30, 2026: "Add the ventilator"): the seventh system `erv` in `tools/codex/points/` and `tools/codex/sequence/`, with 15 places, 22 points and thirteen sentences at first. Since 6.85 it has 25 places, 39 points (36 at the start), a test for each one and twenty sentences. The numbers are the ones of the trainer. The trainer gets its links from `PART_POINTS` in the app script. The point name reader knows the parts too (`vent` in `words/reader.js`).
- **Row of systems:** seven choices need smaller pictures. From 860 pixels they stand in one row, on phones picture and name stand side by side in two columns. An eighth system needs a new look at this row (`.pick` in `points.css` and `sequence.css`).
- **Search:** every system has one result for its points list, its checkout sheet and, since 6.79, its sequence ("erv sequence", "vav sequence"). "erv" is on the list of short words that must match as a whole word (`controlsTermMatches`), because it also stands inside "service" and "server". Lessons about energy recovery answer to it. A short system name alone puts the points list and the checkout sheet before lessons that only mention it. The sequence of a system stays behind lessons and places (rank 3.6) unless somebody asks for a sequence.
- **Counts in the tree** ("7 systems", "37 problems") are written by hand in `countLabel` of the app script. `test-points.js` compares them with the real lists, because the tree still said 33 problems in 6.78.
- **Texts of 6.79:** one separate AI helper read them twice for safety and accuracy (28 findings, then eight more after the corrections). All are worked in. No person has checked them yet.
- **What the check taught us:** look at the picture before a test says "watch" or "press". In this unit the actuator of the outdoor air damper, the reset of the low limit and the arrow of the fans sit behind doors, so each of these tests needs the unit locked off or a value on the screen. A test of a program must not use an override, because an override beats the program. Anything that keeps a unit off until a reset has to say who resets it and when.


## 7al-2. The ventilator with heating and cooling (edition 6.85)

Albert, December 31, 2026: "For the ERV design, can we do something with more bells and wissles? look up an AAON or equivalent brand. I believe these systems sometimes can come with heating and cooling. Learn the sequences and modify our design". He wanted the IRM simulator (6.84) first.

- **The unit** stands on the roof on a curb. Upper chambers: return air filter, wheel, exhaust fan, exhaust hood. Lower chambers: hood with mesh, outdoor air damper, filter, wheel, cooling coil with drain pan, hot gas coil, supply fan, gas heat, opening to the duct below the roof. Beside the wheel is a bypass damper, between the chambers a recirculation damper, at the end the compressor with its condenser. The order follows public manuals of several makers and published sequences for dedicated outdoor air units. No maker is named and no product is copied.
- **Numbers:** 1,200 cfm, supply air 65 °F, wheel 75%, gas heat 60,000 Btu/h, cooling 54,000 Btu/h at 95 °F. The coil cools to 55 °F when the dew point outside is above 60 °F, otherwise to 65 °F. Gas heat starts when more than 2 °F are missing behind the wheel. Morning: up to 90 °F supply air until the rooms have 70 °F, in summer 55 °F until 74 °F. Night heating below 60 °F. Frost setpoint and low limit are as before. `test-sequence.js` compares these numbers with the sentences.
- **Order of starts:** dampers, exhaust fan, supply fan, heat or cooling. Every change between day, morning and night goes through a stop: heat off, fan runs on, dampers change, new start (`turn` in `logic`). The ignition makes three tries and then locks out until somebody resets it.
- **Ten faults:** belt, wheel held at 0%, frost control too early, dirty wheel, full filter, exhaust fan, bypass damper stuck open, no flame, clogged drain, no hot gas. In most of them the air to the rooms stays fine, because the gas heat or the compressor makes up for the wheel. The bars and the chart show it, and that is the lesson.
- **Tags:** `wa` is the air behind the wheel, `sa` the air to the rooms. The program is a list now (`erv-mode`: day, night, morning), not a switch.
- **Same story everywhere:** points list, checkout sheet, sequence reader and troubleshooting guide (`erv-cold`, `erv-air`, new `erv-heat` and `erv-damp`). The words `Float switch`, `Hot gas reheat`, `Morning warm-up` and `Recirculation` are new.
- **Read and tried by** two separate AI helpers: one for safety, facts and numbers (25 findings), one who used the trainer like a technician. The errors they found are corrected. No person has checked the texts yet.
- **What the trial taught us** (20 findings): a sentence tells a result only after the temperature has settled (`done` in `words`). In the morning program the wheel makes no difference, so both bars show the same. Names in the chart are only drawn where they touch no line. A fault says so too when nobody would notice it in that weather. A link to a point that only some units have switches its option on in the points list (`go` in `points/ui.js`). A trainer opened by its address shows its own card after it closes. In low windows the labels stand in the picture already from 500 px on. Left as it is: the values in the picture cannot be clicked, as in the other trainers, and a click on a closed door does nothing.
- **What the safety check taught us:** gas heat and low limit need a stop by wire and not only by the program. Between two damper positions all dampers can be closed, so the fan has to rest. A test that holds a compressor off must wait longer than its own start delay. A current switch proves a motor and not air. To join alarm terminals at a drive, lock the drive off first (`locked` in `points/checks.mjs`, now used for all drives). The safety box names the whole lockout: try to start, set back to Off, wait the time on the label, test for zero voltage.
- **The model** is in `tools/energy-recovery-roof-model/`. `tools/energy-recovery-model/` stays for the ventilators of the building on Home. They hang below a ceiling and are the simple kind without heating and cooling.

## 7am. The same example numbers everywhere (edition 6.80)

Albert, December 31, 2026: "Match the numbers". A setpoint that a visitor sees in a 3D trainer is the one that he or she reads in the sequence reader.

- **The trainer is the reference**, because it calculates with its numbers and its texts, charts and tests depend on them. The sentences, their worked examples and the reset calculator follow.
- **Air handler**: duct pressure 1.5 in., free cooling up to 70 °F outside, supply air 55 to 65 °F between 60 and 30 °F outside, freezestat 38 °F, valve open below 40 °F outside, night heating at 60 °F.
- **Rooftop unit**: free cooling below 65 °F outside, compressors locked below 50 °F, damper 30 and 20 percent, night 60 and 85 °F.
- **VAV box**: heating air 90 °F, night 60 and 85 °F, low airflow alarm below 70 percent for 10 minutes. **Fan coil unit**: 55 and 95 °F, night 65 and 80 °F, stops 2 °F inside the limit.
- **Ventilator**: 65 °F, 74 °F, low limit 38 °F.
- **Hot water plant**: 160 °F at 0 °F outside to 110 °F at 55 °F, off above 65 °F and on below 63 °F, pump 4 psi, second boiler above 80 and off below 70 percent of one boiler. **Chilled water plant**: 44 to 50 °F between 80 and 30 percent load, pump 15 psi, tower 75 °F.
- **On purpose different**: the pump and drive trainer (10 psi, a smaller system with a slider), the control loop trainer, and the ranges in the troubleshooting guide ("often 50 to 55 °F"), because they speak about any building.
- **Texts of 6.80**: one separate AI helper read the changed sentences twice (15 and 4 findings, all worked in). No person has checked them. Its most important lesson: when a test moves a start limit and a stop limit, the text says which one to move first, also on the way back. Otherwise both rules can be true at the same moment, and the machine is told to start and to stop.
- **The test**: `test-sequence.js` reads the numbers from the code of the trainers in `index.html` and compares them with the sentences, the worked examples, the building on Home and the calculator. Whoever changes a number in a trainer sees there which sentence has to follow.

## 7an. The detailed ventilators in the building (edition 6.81)

Albert, December 31, 2026: "Upgrade the ventilators". The three energy recovery ventilators in the picture on Home (floors 5, 4 and 1: `erv7`, `erv6`, `erv1`) are now the model of the 3D trainer.

- **One model for both.** `tools/energy-recovery-model/erv.py hang=1` makes the unit for the building: it hangs on strut and rods below the slab, its ducts leave at both ends and it has no base. `tools/building-model/coils.py` (`erv`) brings it in and adds the ducts, the dampers at the shaft, the controls beside the unit and a light. A change in the trainer model needs a new export with `build.sh`.
- **The air.** Outside air comes through a louver in the front wall. The old air leaves through the wall at the back. Return and supply run at the back of the ceiling to the shaft. After hours the damper of the outside air is closed in the picture.
- **Tags:** ERV-1 hangs on floor 1, ERV-2 on floor 4 and ERV-3 on floor 5. The printed numbers come from `decals.js` of the trainer model.
- **Closeups.** Each ventilator has a sharp picture of its own for day, night, occupied and after hours (`icons/tower-<ventilator>-<day|night>-<on|off>.webp`, twelve files). `CLOSE` in the app script holds the place of each. The page loads one only after somebody zooms in on that ventilator, and lays it over the big picture. `building-model/close.py` works out the places.
- **Only the changed strips were rendered again**, on the pixel grid of the big picture (`tower.py tiles=...`), and joined with a soft edge. `build.sh` still renders everything in one go.
- **Parts:** `wheel`, `filter`, `supply`, `exhaust`, `damper`, `control`, for example `#building/erv7.wheel`. These addresses are permanent.
- **The picture stays in view** (`position:sticky`, only from 1,001 px of width): the text beside it is longer than a normal screen, and the button of a part shows its place in the picture.
- **The test**: `test-building.js` checks the closeup, its place, its sharpness, the six parts and the lines.

## 7ae. One thing has one name (edition 6.71)

Four AI reviewers read every page on December 30, 2026 (no person). They found more than seventy errors and about sixty sentences that were hard to follow. The most common reason was two names for the same thing. These names are fixed now, on every page, in the menus and in the search:

- **Trainer** (3D), **program simulator** (programming tools), **tool page** (calculators, words, wiring, points, sequence, trends, guide, translator, priority array).
- **Beginner path**, **Controls news**, **Software & worksheets**, **Points list**, **Checkout sheet**, **Troubleshooting guide**.
- **Freezestat** (not low limit switch or freeze stat), **dirty filters** (not loaded or clogged filters), **bypass** (the pipe and its valve), **slot** (one of the 16 in a priority array), **passes when** (the result of a test).
- Units with a space that does not break: 55 °F, 30 %, 400 cfm.
- Every sentence that sends somebody into a machine says first to switch it off and lock it off.

**When something gets a new name:** keep the old one as a search word (`searchAlso` of a folder, `also` or `more` of a search entry), never change an id or an address. `test-search-words.json` holds words that must lead to the right place.
**The lists in the search** (BAS words, sentences, wiring, trends, problems) are written into `app.js` and must equal their source in `tools/codex/`. The tests compare both and name the entry that differs.

## 8. Static collection pages

Each `collectionPages[]` entry maps a page to a workbench folder. Membership is by track, except `communication-protocols.html`, which takes every resource with `protocols` from any track (`protocolsOnly` in `tools/codex/collection-pages.mjs`); `bas-fundamentals.html` leaves those out (`excludeProtocols`). The pages are **fully pre-rendered**: an `<article class="resource collection-filter-row" id="resource-N39" data-resource-id="N39" data-find="…">` per resource, with videos first, then a Documentation / PDFs section, and header counts such as "3 resources · 1 videos & collections · 2 documents".

When resources are added, edited or removed, update the matching collection pages with the public renderer or careful manual edits. `check-site.py` flags ids or links that no longer match the data. Every page also carries the `?v=<edition>` cache-buster on the mark image and favicon.

Since edition 6.40 every collection page opens with a picture and the link "Practice on our 3D ..." to one of our own trainers. `COLLECTION_PICTURES` in `tools/codex/collection-pages.mjs` says which trainer belongs to which page. `tools/collection-pictures.py` cuts the pictures (`icons/collection-<id>.webp`, 720 x 450) from the trainer pictures. They show no brand, and the caption says so. Run the script again after a trainer changes, then update sizes and checksums. `tools/test-collections.js` tests the pictures and the calendar pads.

## 9. Links and reporting

- Every external link: `https://` only, host in `security.approvedHosts`, `target="_blank" rel="noopener noreferrer"`. Pages send `no-referrer`.
- "Report via Gmail" builds a `mail.google.com/mail/?view=cm…` compose link to smarty.ctrl@gmail.com with the resource id, title and URL. Nothing is sent automatically.

## 10. Writing style

- Calm, factual, credit-first. Name the original creator, say what the resource covers, say what it doesn't cover.
- Label versions and dates honestly: "historical", "2019 series", "plans remain labeled as plans", "checked October 20, 2026".
- Licensing caveat whenever a lesson demonstrates a vendor tool.
- No hype, no "best", no claims of affiliation or endorsement.
- Dates are written `November 3, 2026`. Edition numbers are `5.38`.
- Release notes say what changed and what was **preserved** (ids, study records, counts, layout).

## 11. Verify before every push

```bash
python3 the-controls-exchange/tools/check-site.py
node the-controls-exchange/tools/smoke-test.js
```

The first is static (hashes, data rules, versions, links, icons, collection pages). The second loads every page in headless Chromium at desktop and phone sizes and fails on any console error, which is how a CSP mistake shows up. After a change on Home also run `node the-controls-exchange/tools/test-home.js` (edition 6.0). After a change to icons or motion run `node the-controls-exchange/tools/test-motion.js` (edition 6.1).

## Codex tooling

Codex was retired on November 23, 2026. Claude maintains these tools; the names below are kept for continuity.

### Original local build

The original authoring tree lived outside this public checkout in Codex's local working project. Its entry point was `build.mjs`, beside `page.html`, `app.js`, `styles.css`, `mobile.css` and `data/*.json`. It combined base records and additions, applied metadata, and maintained a separate enriched working archive. Public output selected verified free/public records, reserved retired ids and removed private verification provenance. Private paths, archive files and publication-state files are intentionally not copied here.

The build injected the reviewed icon map and self-contained folder-icon, search, reporting and addition-date helpers into the app. It normalized LF line endings, serialized public data compactly, escaped `<` in JSON, checked JavaScript syntax, calculated SHA-256 CSP hashes and filled the HTML shell. It wrote `dist/index.html` and local HTML/Markdown exports. Hosting received only an explicit sanitized static file list.

### Collections, privacy and terms

`collection-pages.mjs` generated ten subject pages, the collection index, sitemap and robots file from the same public data. Membership used track, Niagara-generation and Spyder-generation predicates. Pages link directly to original sources, put videos before documentation, use creator icons for videos and retain local search and exact CSP hashes.

The `legalPage` renderer inside the original `build.mjs` rendered `publicSite.privacy` and `publicSite.terms`. It reused the exact main CSS, edition cache-buster and notice date, with `script-src 'none'`. The public adapter below includes that renderer, keeping notices aligned with their data and shared styles.

### Logo sources and fingerprints

`icons.mjs` held fixed `ICON_ART`, `CREATOR_ICON_KEYS` and immutable `ICON_ASSETS` records. Each raster pin contains its exact dimensions and SHA-256 digest. `validateIconAsset` checks file signatures, dimensions, size and the full digest. `share-card.mjs` separately validates the original site share image. These checks identify reviewed bytes; they do not establish ownership or a logo license.

Original artwork came from verified publisher/vendor pages or original channels. Local Pillow helpers, including `prepare-logo-assets-5.38.py` and `prepare-protocol-assets-5.39.py`, used contain resizing on transparent canvases, preserving complete marks and colors. Portrait-only or unverified avatars kept the video fallback. Source URLs, identity checks and normalization notes were recorded locally. No third-party video, PDF or installer was rehosted.

The shared public inventory is `the-controls-exchange/icons-manifest.json`. After reviewing new artwork, run `python3 the-controls-exchange/tools/check-site.py --write-icon-manifest` and update the renderer's `icons.mjs` pins where applicable. Never bless an unexpected hash simply to make a check pass.

### Public-safe tools and source of truth

The reusable modules and `generate-public.mjs` adapter are in `the-controls-exchange/tools/codex/`, with their own README. The adapter reads the current public checkout instead of the nonpublic authoring archive. It can extract the current public template, CSS, app and data, then render a draft into an explicitly chosen directory outside the checkout. It does not bump editions, change the checkout or publish.

Run `node the-controls-exchange/tools/codex/generate-public.mjs --check` for a write-free comparison. Every generated file reproduces the current edition exactly. `tools/build-edition.sh` wraps the extraction, rendering, copying and hash steps; tried from a fresh copy of the repository on December 27, 2026: 182 files, none different. See the tools README for extraction and draft-output commands. These utilities require only Node built-ins; the separate browser smoke test requires Playwright and Chromium.

Always pull latest `main` and read `AGENTS.md` and this folder first. Preserve changes made by either assistant. A stale external authoring tree must not overwrite newer public files. Reconcile changes to data, app code, CSS, icon mappings and pins before regenerating. If a manual edit differs from the renderer, review and update the helper rather than silently replacing the edit.

### Checks and publication

The local workflow used `test-library.mjs` for navigation, counts and notes; `test-security.mjs` for URLs, CSP, assets and publication safety; `test-learning-updates.mjs` for actual addition dates; and `test-collections.mjs` for static scope. Shared public checks remain `tools/check-site.py` and `tools/smoke-test.js`; both passed for 5.39. The smoke test accepts `CONTROLS_EXCHANGE_CHROMIUM_PATH` for an existing trusted Chrome/Chromium executable, avoiding an unnecessary browser download.

Publication used a changed-file tree based on the current remote tree, one parent commit and an expected-head update with force disabled. The final head, file fingerprints and modes were read back, followed by the Pages deployment and actual public edition. Preserve existing executable modes on shared tools. The current preview-first and explicit `publish` approval rules apply; the helpers do not grant publication permission.
