import { App, Modal, Notice, PluginSettingTab, Setting } from "obsidian";

export interface BibleVerseManagerSettings {
  versesFolder: string;
  exportPath: string;
  logosUrl: string;
  logosUrlNewTestament: string;
  yamlTemplate: string;
  chapterOverviewTemplate: string;
  fetchFolder?: string;
}

export const VERSE_BACKLINKS_SECTION = [
  "## Backlinks",
  "",
  "```dataview",
  "LIST",
  "FROM [[]]",
  "```",
].join("\n");

export const DEFAULT_SETTINGS: BibleVerseManagerSettings = {
  versesFolder: "Translations/Bible Verses",
  exportPath: "",
  logosUrl: "https://ref.ly/{book}{chapter}.{verse}",
  logosUrlNewTestament: "https://ref.ly/{book}{chapter}.{verse}",
  yamlTemplate: `---
aliases: ["{ref}"]
ref: {ref}
book: {book}
kanon_nr: {kanon_nr}
chapter: {chapter}
verse: {verse}
logos: "{logos_url}"
trans_de: ""
---


`,
  chapterOverviewTemplate: `---
aliases: ["{alias}"]
ref: "{ref}"
book: {book}
chapter: {chapter}
chapter_end: {chapter_end}
verse_from: {verse_from}
verse_to: {verse_to}
---

![[{base_path}#{view_name}]]
`,
};

export class BibleVerseManagerSettingTab extends PluginSettingTab {
  constructor(app: App, plugin: any) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();

    // ── Verses folder ──────────────────────────────────────────────
    new Setting(containerEl)
      .setName("Verses folder")
      .setDesc("Folder in your vault where Bible verse notes are stored.")
      .addText((text) =>
        text
          .setPlaceholder("Bible Verses")
          .setValue(this.plugin.settings.versesFolder)
          .onChange(async (value) => {
            this.plugin.settings.versesFolder = value.trim() || "Bible Verses";
            await this.plugin.saveSettings();
          })
      );

    // ── Export path ────────────────────────────────────────────────
    new Setting(containerEl)
      .setName("LaTeX export path")
      .setDesc(
        "Absolute path to the folder where .tex files will be exported. " +
        "Example: /Users/you/Documents/BibleExports"
      )
      .addText((text) =>
        text
          .setPlaceholder("/Users/you/Documents/BibleExports")
          .setValue(this.plugin.settings.exportPath)
          .onChange(async (value) => {
            this.plugin.settings.exportPath = value.trim();
            await this.plugin.saveSettings();
          })
      );

    // ── Logos URL ──────────────────────────────────────────────────
    new Setting(containerEl)
      .setName("Logos link template (old testament)")
      .setDesc(
        "URL template for opening an Old Testament verse in Logos. " +
        "Available placeholders: {book}, {chapter}, {verse}. " +
        "Example result: https://ref.ly/Gen1.1"
      )
      .addText((text) =>
        text
          .setPlaceholder("https://ref.ly/{book}{chapter}.{verse}")
          .setValue(this.plugin.settings.logosUrl)
          .onChange(async (value) => {
            this.plugin.settings.logosUrl = value.trim();
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Logos link template (new testament)")
      .setDesc(
        "URL template for opening a New Testament verse in Logos. " +
        "Available placeholders: {book}, {chapter}, {verse}."
      )
      .addText((text) =>
        text
          .setPlaceholder("https://ref.ly/{book}{chapter}.{verse}")
          .setValue(this.plugin.settings.logosUrlNewTestament)
          .onChange(async (value) => {
            this.plugin.settings.logosUrlNewTestament = value.trim();
            await this.plugin.saveSettings();
          })
      );

    // ── Verse note template ────────────────────────────────────────
    new Setting(containerEl)
      .setName("Bible verse note template")
      .setDesc(
        "Template for each verse note, including its frontmatter and backlinks list. " +
        "Available placeholders: {ref}, {book}, {kanon_nr}, {chapter}, {verse}, {logos_url}."
      );

    // Textarea needs to be added manually since Setting has no addTextarea
    const textareaWrapper = containerEl.createDiv();
    textareaWrapper.style.cssText = "padding: 0 0 1rem 0";

    const textarea = textareaWrapper.createEl("textarea");
    textarea.value = this.plugin.settings.yamlTemplate;
    textarea.style.cssText =
      "width: 100%; height: 220px; font-family: var(--font-monospace); " +
      "font-size: 13px; padding: 8px; resize: vertical; " +
      "background: var(--background-primary); color: var(--text-normal); " +
      "border: 1px solid var(--background-modifier-border); border-radius: 4px";

    textarea.addEventListener("input", async () => {
      this.plugin.settings.yamlTemplate = textarea.value;
      await this.plugin.saveSettings();
    });

    new Setting(containerEl)
      .setName("Chapter overview template")
      .setDesc(
        "Template for chapter and range overview notes. " +
        "Placeholders: {alias}, {ref}, {book}, {chapter}, {chapter_end}, " +
        "{verse_from}, {verse_to}, {base_path}, {view_name}."
      );

    const overviewTextareaWrapper = containerEl.createDiv();
    overviewTextareaWrapper.style.cssText = "padding: 0 0 1rem 0";

    const overviewTextarea = overviewTextareaWrapper.createEl("textarea");
    overviewTextarea.value = this.plugin.settings.chapterOverviewTemplate;
    overviewTextarea.style.cssText =
      "width: 100%; height: 220px; font-family: var(--font-monospace); " +
      "font-size: 13px; padding: 8px; resize: vertical; " +
      "background: var(--background-primary); color: var(--text-normal); " +
      "border: 1px solid var(--background-modifier-border); border-radius: 4px";

    overviewTextarea.addEventListener("input", async () => {
      this.plugin.settings.chapterOverviewTemplate = overviewTextarea.value;
      await this.plugin.saveSettings();
    });

    // ── Reset button ───────────────────────────────────────────────
    new Setting(containerEl)
      .setName("Reset to defaults")
      .setDesc("Restore all settings to their default values.")
      .addButton((btn) =>
        btn
          .setButtonText("Reset")
          .setWarning()
          .onClick(async () => {
            this.plugin.settings = { ...DEFAULT_SETTINGS };
            await this.plugin.saveSettings();
            this.display();
            new Notice("Settings reset to defaults.");
          })
      );
	  // ── Fetch translations from ────────────────────────────────────────
	new Setting(containerEl)
	.setName("Fetch translations from")
	.setDesc(
		"Folder in your vault that will be scanned for trans_ and original_ fields during export. " +
		"Defaults to the verses folder, but can be set to a broader folder to include " +
		"other sources such as rabbinic texts or Dead Sea Scrolls."
	)
	.addText((text) =>
		text
		.setPlaceholder("Bible Verses")
		.setValue(this.plugin.settings.fetchFolder)
		.onChange(async (value) => {
			this.plugin.settings.fetchFolder = value.trim() || this.plugin.settings.versesFolder;
			await this.plugin.saveSettings();
		})
	);
  }
}