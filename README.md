# Bible Verse Manager

This tool manages bible verses for translations in Obsidian and exports them to
`.tex` to a specified path outside the vault.

## Usage
### Add Bible Verse Notes
This command adds bible verse notes for a range of verses and sorts them into a
folder specified in the settings. For this, the template with `YAML` header from
the settings is used. 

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

It is also possible to export other kinds of literature apart from the Bible.