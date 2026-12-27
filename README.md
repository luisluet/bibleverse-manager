# Bible Verse Manager

This tool manages bible verses for translations in Obsidian and exports them to
`.tex` to a specified path outside the vault.

## Development

Install dependencies with `npm ci`. Use `npm run dev` to watch and rebuild the
plugin during development, or `npm run build` to create the production
`main.js` bundle. Run `npm run lint` to check the TypeScript source.

## Usage
### Add Bible Verse Notes
This command adds bible verse notes for a range of verses and sorts them into a
folder specified in the settings. For this, the template with `YAML` header from
the settings is used. The matching chapter overview is created automatically if
it does not exist yet.
The verse-note template includes a Dataview query for backlinks; Dataview must be
enabled for that list to render.

### Chapter overviews
Use **Create Bible chapter overview** with a reference such as `Deut 20` to
create a chapter overview manually. The overview is saved alongside the verse
notes as `Deut_20.md`, with the alias `Deut 20`. The command also accepts
verse ranges such as `Deut 20:14-18` (saved as `Deut_20_14-18.md`) and chapter
ranges such as `Deut 1-3` (saved as `Deut_01-03.md`). Single-digit chapter and
verse numbers in overview filenames are zero-padded, e.g. `John 1:1-18` becomes
`John_01_01-18.md`.

Overview notes use a separate template in settings and embed a matching view
from `Translations/Bibelübersetzungen.base`, showing `ref`, `trans_en`, file
links, and backlinks. The plugin adds views to the shared Base without
replacing existing views, and it does not overwrite an existing overview note.

Logos URL templates can be configured separately for the Old and New Testaments.
Existing configurations without a New Testament template continue using their
current Logos URL for both.

### Export 
This command exports all edited translations, that is, those `YAML` fields that begin
with `trans_` to a `.tex` file for an output path. E.g., 
````
---
aliases:
  - Gen 1,1
ref: Gen 1,1
book: Gen
kanon_nr: 1
chapter: 1
verse: 1
logos: https://ref.ly/Gen1.1
trans_de: Im Anfang hat Gott Himmel und Erde erschaffen.
trans_lu17: Am Anfang schuf Gott Himmel und Erde.
---
````
creates two files, `gen1_1_de.tex` and `gen1_1_lu17.tex`.

### Export original-language files
**Export Original Language Files** exports non-empty properties whose names
start with `original_` as `.tex` files to the configured LaTeX export folder.
For example, `original_mt` on `Deut 20:14` creates `deut20_14_mt.tex`.
It scans the same folder configured for translation exports and does not clear
the translation change log.

It is also possible to export other kinds of literature apart from the Bible.

## Bible Book Abbreviations
```
  const CANON: Record<string, CanonEntry> = {
    // Old Testament
    Gen:    { nr:  1, testament: "OT", logos: "Gen" },
    Exod:   { nr:  2, testament: "OT", logos: "Exod" },
    Lev:    { nr:  3, testament: "OT", logos: "Lev" },
    Num:    { nr:  4, testament: "OT", logos: "Num" },
    Deut:   { nr:  5, testament: "OT", logos: "Deut" },
    Josh:   { nr:  6, testament: "OT", logos: "Josh" },
    Judg:   { nr:  7, testament: "OT", logos: "Judg" },
    Ruth:   { nr:  8, testament: "OT", logos: "Ruth" },
    "1Sam": { nr:  9, testament: "OT", logos: "1Sa" },
    "2Sam": { nr: 10, testament: "OT", logos: "2Sa" },
    "1Kgs": { nr: 11, testament: "OT", logos: "1Ki" },
    "2Kgs": { nr: 12, testament: "OT", logos: "2Ki" },
    "1Chr": { nr: 13, testament: "OT", logos: "1Ch" },
    "2Chr": { nr: 14, testament: "OT", logos: "2Ch" },
    Ezra:   { nr: 15, testament: "OT", logos: "Ezra" },
    Neh:    { nr: 16, testament: "OT", logos: "Neh" },
    Est:    { nr: 17, testament: "OT", logos: "Est" },
    Job:    { nr: 18, testament: "OT", logos: "Job" },
    Ps:     { nr: 19, testament: "OT", logos: "Ps" },
    Prov:   { nr: 20, testament: "OT", logos: "Prov" },
    Eccl:   { nr: 21, testament: "OT", logos: "Eccl" },
    Song:   { nr: 22, testament: "OT", logos: "Song" },
    Isa:    { nr: 23, testament: "OT", logos: "Isa" },
    Jer:    { nr: 24, testament: "OT", logos: "Jer" },
    Lam:    { nr: 25, testament: "OT", logos: "Lam" },
    Ezek:   { nr: 26, testament: "OT", logos: "Ezek" },
    Dan:    { nr: 27, testament: "OT", logos: "Dan" },
    Hos:    { nr: 28, testament: "OT", logos: "Hos" },
    Joel:   { nr: 29, testament: "OT", logos: "Joel" },
    Amos:   { nr: 30, testament: "OT", logos: "Amos" },
    Obad:   { nr: 31, testament: "OT", logos: "Obad" },
    Jonah:  { nr: 32, testament: "OT", logos: "Jonah" },
    Mic:    { nr: 33, testament: "OT", logos: "Mic" },
    Nah:    { nr: 34, testament: "OT", logos: "Nah" },
    Hab:    { nr: 35, testament: "OT", logos: "Hab" },
    Zeph:   { nr: 36, testament: "OT", logos: "Zeph" },
    Hag:    { nr: 37, testament: "OT", logos: "Hag" },
    Zech:   { nr: 38, testament: "OT", logos: "Zech" },
    Mal:    { nr: 39, testament: "OT", logos: "Mal" },
    // Deuterocanonical / Apocrypha
    Tob:     { nr: 40, testament: "DC", logos: "Tob" },
    Jdt:     { nr: 41, testament: "DC", logos: "Jdt" },
    Wis:     { nr: 42, testament: "DC", logos: "Wis" },
    Sir:     { nr: 43, testament: "DC", logos: "Sir" },
    Bar:     { nr: 44, testament: "DC", logos: "Bar" },
    "1Macc": { nr: 45, testament: "DC", logos: "1Macc" },
    "2Macc": { nr: 46, testament: "DC", logos: "2Macc" },
    // New Testament
    Matt:     { nr: 47, testament: "NT", logos: "Matt" },
    Mark:     { nr: 48, testament: "NT", logos: "Mark" },
    Luke:     { nr: 49, testament: "NT", logos: "Luke" },
    John:     { nr: 50, testament: "NT", logos: "John" },
    Acts:     { nr: 51, testament: "NT", logos: "Acts" },
    Rom:      { nr: 52, testament: "NT", logos: "Rom" },
    "1Cor":   { nr: 53, testament: "NT", logos: "1Co" },
    "2Cor":   { nr: 54, testament: "NT", logos: "2Co" },
    Gal:      { nr: 55, testament: "NT", logos: "Gal" },
    Eph:      { nr: 56, testament: "NT", logos: "Eph" },
    Phil:     { nr: 57, testament: "NT", logos: "Phil" },
    Col:      { nr: 58, testament: "NT", logos: "Col" },
    "1Thess": { nr: 59, testament: "NT", logos: "1Th" },
    "2Thess": { nr: 60, testament: "NT", logos: "2Th" },
    "1Tim":   { nr: 61, testament: "NT", logos: "1Ti" },
    "2Tim":   { nr: 62, testament: "NT", logos: "2Ti" },
    Titus:    { nr: 63, testament: "NT", logos: "Titus" },
    Phlm:     { nr: 64, testament: "NT", logos: "Phlm" },
    Heb:      { nr: 65, testament: "NT", logos: "Heb" },
    Jas:      { nr: 66, testament: "NT", logos: "Jas" },
    "1Pet":   { nr: 67, testament: "NT", logos: "1Pe" },
    "2Pet":   { nr: 68, testament: "NT", logos: "2Pe" },
    "1John":  { nr: 69, testament: "NT", logos: "1Jn" },
    "2John":  { nr: 70, testament: "NT", logos: "2Jn" },
    "3John":  { nr: 71, testament: "NT", logos: "3Jn" },
    Jude:     { nr: 72, testament: "NT", logos: "Jude" },
    Rev:      { nr: 73, testament: "NT", logos: "Rev" },
  };
```