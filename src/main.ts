import {App, Editor, MarkdownView, Modal, Notice, Plugin, parseYaml, stringifyYaml, PluginSettingTab, Setting, TFile} from 'obsidian';
import {
  DEFAULT_SETTINGS,
  BibleVerseManagerSettings,
  BibleVerseManagerSettingTab,
  VERSE_BACKLINKS_SECTION,
} from "./settings";
import * as fs from 'fs';
import * as path from 'path';

interface CanonEntry {
  nr: number;
  testament: string;
  logos: string;
}

interface OverviewRange {
  chapterStart: number;
  chapterEnd: number;
  verseStart?: number;
  verseEnd?: number;
}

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

function buildOverviewReference(book: string, range: OverviewRange): string {
  if (range.verseStart !== undefined) {
    const verseEnd = range.verseEnd ?? range.verseStart;
    const verseRange = verseEnd !== range.verseStart
      ? `-${verseEnd}`
      : "";
    return `${book} ${range.chapterStart}:${range.verseStart}${verseRange}`;
  }
  if (range.chapterStart !== range.chapterEnd) {
    return `${book} ${range.chapterStart}-${range.chapterEnd}`;
  }
  return `${book} ${range.chapterStart}`;
}

function buildOverviewFilename(book: string, range: OverviewRange): string {
  if (range.verseStart !== undefined) {
    const verseEnd = range.verseEnd ?? range.verseStart;
    const verseRange = verseEnd !== range.verseStart
      ? `-${String(verseEnd).padStart(2, "0")}`
      : "";
    return `${book}_${String(range.chapterStart).padStart(2, "0")}_${String(range.verseStart).padStart(2, "0")}${verseRange}`;
  }
  if (range.chapterStart !== range.chapterEnd) {
    return `${book}_${String(range.chapterStart).padStart(2, "0")}-${String(range.chapterEnd).padStart(2, "0")}`;
  }
  return `${book}_${String(range.chapterStart).padStart(2, "0")}`;
}

// ── Helper Functions ──────────────────────────────────────────────
function buildLogosUrl(template: string, logoBook: string, chapter: number, verse: number): string {
  return template
    .replace("{book}", logoBook)
    .replace("{chapter}", String(chapter))
    .replace("{verse}", String(verse));
}

function buildFrontmatter(template: string, vars: Record<string, any>): string {
  let result = template;
  for (const [key, value] of Object.entries(vars)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), String(value));
  }
  return result;
}

function parseFrontmatter(content: string): Record<string, any> {
  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!frontmatterMatch) return {};
  const frontmatterText = frontmatterMatch[1] ?? '';

  try {
    const parsed = parseYaml(frontmatterText);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, any>;
    }
  } catch (error) {
    console.error('Bible Verse Plugin: YAML parse error', error);
  }

  return {};
}

function buildExportBasename(frontmatter: Record<string, any>, filename: string): string {
  const ref = frontmatter['ref'];
  
  if (ref) {
    // Try to parse biblical reference like "Gen 1,1" -> "gen1_1"
    const biblicalMatch = ref.match(/^(\w+)\s+(\d+),(\d+)$/);
    if (biblicalMatch) {
      const [, book, chapter, verse] = biblicalMatch;
      return `${book.toLowerCase()}${chapter}_${verse}`;
    }
    
    // Fallback for non-biblical references like "11QT 11,1" -> "11qt_11_1"
    // Remove spaces and commas, convert to lowercase, collapse multiple underscores
    return ref
      .toLowerCase()
      .replace(/[\s,]/g, '_')
      .replace(/_+/g, '_')
      .replace(/_$/, '');
  }
  
  // Last resort: use filename
  return filename.toLowerCase().replace(/_/g, '');
}

function getAllMarkdownFiles(dir: string): string[] {
  const files: string[] = [];
  
  function traverse(currentDir: string) {
    const items = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const item of items) {
      const fullPath = path.join(currentDir, item.name);
      if (item.isDirectory()) {
        traverse(fullPath);
      } else if (item.name.endsWith('.md')) {
        files.push(fullPath);
      }
    }
  }
  
  traverse(dir);
  return files;
}

// ── Input Modal ────────────────────────────────────────────────────
class InputModal extends Modal {
  input: string = "";
  result: string = "";

  constructor(
    app: App,
    private title: string,
    private placeholder: string,
    private onSubmit: (value: string) => void | Promise<void>
  ) {
    super(app);
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("h2", { text: this.title });

    const input = contentEl.createEl("input");
    input.type = "text";
    input.placeholder = this.placeholder;
    input.style.cssText = "width: 100%; padding: 8px; font-size: 14px;";

    const submit = () => {
      const result = this.onSubmit(input.value);
      if (result instanceof Promise) {
        void result.catch((error: unknown) => {
          console.error("Bible Verse Plugin: modal action failed", error);
          const message = error instanceof Error ? error.message : String(error);
          new Notice(`${this.title} failed: ${message}`);
        });
      }
      this.close();
    };

    const buttonContainer = contentEl.createDiv();
    buttonContainer.style.cssText = "margin-top: 10px; display: flex; gap: 10px;";

    const submitBtn = buttonContainer.createEl("button", { text: "Submit" });
    submitBtn.style.cssText = "flex: 1; padding: 8px;";
    submitBtn.addEventListener("click", submit);

    const cancelBtn = buttonContainer.createEl("button", { text: "Cancel" });
    cancelBtn.style.cssText = "flex: 1; padding: 8px;";
    cancelBtn.addEventListener("click", () => this.close());

    input.focus();
    input.addEventListener("keydown", (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        submit();
      }
    });
  }
}

// ── Export Modal ──────────────────────────────────────────────────
class ExportModal extends Modal {
  constructor(
    app: App,
    private files: string[],
    private onConfirm: () => void
  ) {
    super(app);
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.createEl("h2", { text: "Export Translations" });
    contentEl.createEl("p", {
      text: `Export ${this.files.length} changed file(s)?`,
    });

    if (this.files.length > 0 && this.files.length <= 10) {
      const list = contentEl.createEl("ul");
      for (const file of this.files) {
        list.createEl("li", { text: file });
      }
    }

    const buttonContainer = contentEl.createDiv();
    buttonContainer.style.cssText = "margin-top: 15px; display: flex; gap: 10px;";

    const confirmBtn = buttonContainer.createEl("button", { text: "Export" });
    confirmBtn.style.cssText = "flex: 1; padding: 8px;";
    confirmBtn.addEventListener("click", () => {
      this.onConfirm();
      this.close();
    });

    const cancelBtn = buttonContainer.createEl("button", { text: "Cancel" });
    cancelBtn.style.cssText = "flex: 1; padding: 8px;";
    cancelBtn.addEventListener("click", () => this.close());
  }
}

// ── Main Plugin ────────────────────────────────────────────────────
class BibleVerseManager extends Plugin {
  settings: BibleVerseManagerSettings;

  async onload() {
    await this.loadSettings();
    this.addSettingTab(new BibleVerseManagerSettingTab(this.app, this));

    // Command: Create verse notes
    this.addCommand({
      id: "create-bible-verses",
      name: "Create Bible verse notes",
      callback: () =>
        new InputModal(
          this.app,
          "Create Bible verse notes",
          "e.g. Gen 1:1-12",
          (input) => this.createVerses(input)
        ).open(),
    });

    this.addCommand({
      id: "create-bible-chapter-overview",
      name: "Create Bible chapter overview",
      callback: () =>
        new InputModal(
          this.app,
          "Create Bible chapter overview",
          "e.g. Deut 20:14-18 or Deut 1-3",
          (input) => this.createChapterOverview(input)
        ).open(),
    });

    // Command: Export translations
    this.addCommand({
      id: "export-translations",
      name: "Export translations",
      callback: () => this.showExportDialog(),
    });

    // Command: Export translations from all files
    this.addCommand({
      id: "export-all-translations",
      name: "Export all translations",
      callback: () => this.runExportAll(),
    });

    this.addCommand({
      id: "export-original-language-files",
      name: "Export Original Language Files",
      callback: () => this.runExportOriginalLanguageFiles(),
    });

    // Track modifications in fetchFolder (or versesFolder)
    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        const watchFolder =
          this.settings.fetchFolder || this.settings.versesFolder;
        if (file.path.startsWith(watchFolder)) {
          this.markChanged(file.path);
        }
      })
    );
  }

  // ── Create verse notes ─────────────────────────────────────────
  async createVerses(input: string) {
    const match = input.match(/^(\S+)\s+(\d+):(\d+)(?:-(\d+))?$/);
    if (!match) {
      new Notice("Invalid format. Please use e.g. Gen 1:1-12.");
      return;
    }

    const book = match[1];
    const chap = match[2];
    const verseFrom = match[3];
    const verseTo = match[4];
    if (!book || !chap || !verseFrom) {
      new Notice("Invalid format. Please use e.g. Gen 1:1-12.");
      return;
    }

    const chapter = parseInt(chap, 10);
    const from = parseInt(verseFrom, 10);
    const to = verseTo ? parseInt(verseTo) : from;
    const info = CANON[book];

    if (!info) {
      new Notice(`Book "${book}" not found in canon.`);
      return;
    }

    // Build folder path: versesFolder/01_Gen
    const nr = String(info.nr).padStart(2, "0");
    const bookFolder = `${this.settings.versesFolder}/${nr}_${book}`;

    await this.ensureFolderExists(bookFolder);

    let created = 0;
    let firstVerseFilepath = "";
    for (let verse = from; verse <= to; verse++) {
      const chapterPadded = String(chapter).padStart(2, "0");
      const versePadded = String(verse).padStart(2, "0");
      const filename = `${book}_${chapterPadded}_${versePadded}.md`;
      const filepath = `${bookFolder}/${filename}`;

      if (this.app.vault.getAbstractFileByPath(filepath)) continue;

      const ref = `${book} ${chapter},${verse}`;
      const logosUrl = buildLogosUrl(
        info.testament === "NT"
          ? this.settings.logosUrlNewTestament
          : this.settings.logosUrl,
        info.logos,
        chapter,
        verse
      );

      const content = buildFrontmatter(this.settings.yamlTemplate, {
        ref,
        book,
        kanon_nr: info.nr,
        chapter,
        verse,
        logos_url: logosUrl,
      });

      await this.app.vault.create(filepath, content);
      await this.markChanged(filepath);
      created++;
      if (!firstVerseFilepath) {
        firstVerseFilepath = filepath;
      }
    }

    try {
      await this.ensureChapterOverview(
        book,
        { chapterStart: chapter, chapterEnd: chapter },
        bookFolder
      );
    } catch (error) {
      console.error("Bible Verse Plugin: chapter overview creation failed", error);
      const message = error instanceof Error ? error.message : String(error);
      new Notice(`Could not create chapter overview for ${book} ${chapter}: ${message}`);
    }
    new Notice(`${created} verse note(s) created.`);

    // Open the first created verse in the current leaf (same tab)
    if (firstVerseFilepath) {
      const file = this.app.vault.getAbstractFileByPath(firstVerseFilepath);
      if (file) {
        const leaf = this.app.workspace.getMostRecentLeaf();
        if (leaf) {
          await leaf.openFile(file as any);
        } else {
          // Fallback: open in new tab
          this.app.workspace.openLinkText(firstVerseFilepath, "", "tab");
        }
      }
    }
  }

  async createChapterOverview(input: string): Promise<void> {
    const match = input.trim().match(/^(\S+)\s+(\d+)(?:-(\d+)|:(\d+)(?:-(\d+))?)?$/);
    if (!match) {
      new Notice("Use a reference such as Deut 20, Deut 20:14-18, or Deut 1-3.");
      return;
    }

    const book = match[1];
    const chapterStartText = match[2];
    if (!book || !chapterStartText) {
      new Notice("Use a reference such as Deut 20, Deut 20:14-18, or Deut 1-3.");
      return;
    }

    const info = CANON[book];
    if (!info) {
      new Notice(`Book "${book}" not found in canon.`);
      return;
    }

    const chapterStart = parseInt(chapterStartText, 10);
    const chapterEnd = match[3] ? parseInt(match[3], 10) : chapterStart;
    const verseStart = match[4] ? parseInt(match[4], 10) : undefined;
    const verseEnd = verseStart === undefined
      ? undefined
      : match[5]
        ? parseInt(match[5], 10)
        : verseStart;

    if (
      chapterStart < 1 ||
      chapterEnd < chapterStart ||
      (verseStart !== undefined && (
        verseStart < 1 ||
        verseEnd === undefined ||
        verseEnd < verseStart
      ))
    ) {
      new Notice("The chapter and verse range must be positive and in ascending order.");
      return;
    }

    const range: OverviewRange = {
      chapterStart,
      chapterEnd,
      verseStart,
      verseEnd,
    };
    const bookFolder = `${this.settings.versesFolder}/${String(info.nr).padStart(2, "0")}_${book}`;
    await this.ensureFolderExists(bookFolder);
    const chapterPath = await this.ensureChapterOverview(book, range, bookFolder);
    new Notice(`Chapter overview for ${buildOverviewReference(book, range)} is ready.`);

    const file = this.app.vault.getAbstractFileByPath(chapterPath);
    if (file instanceof TFile) {
      const leaf = this.app.workspace.getMostRecentLeaf();
      if (leaf) {
        await leaf.openFile(file);
      } else {
        this.app.workspace.openLinkText(chapterPath, "", "tab");
      }
    }
  }

  async ensureChapterOverview(
    book: string,
    range: OverviewRange,
    bookFolder: string
  ): Promise<string> {
    const ref = buildOverviewReference(book, range);
    const viewName = `English translations ${ref}`;
    const baseFolder = path.posix.dirname(this.settings.versesFolder);
    const basePath = `${baseFolder === "." ? "" : `${baseFolder}/`}Bibelübersetzungen.base`;
    const chapterPath = `${bookFolder}/${buildOverviewFilename(book, range)}.md`;

    await this.ensureFolderExists(baseFolder === "." ? "" : baseFolder);
    await this.ensureChapterBaseView(basePath, viewName, book, range, bookFolder);

    if (!this.app.vault.getAbstractFileByPath(chapterPath)) {
      const content = buildFrontmatter(this.settings.chapterOverviewTemplate, {
        alias: ref,
        ref,
        book,
        chapter: range.chapterStart,
        chapter_end: range.chapterEnd,
        verse_from: range.verseStart ?? "",
        verse_to: range.verseEnd ?? "",
        base_path: basePath,
        view_name: viewName,
      });
      await this.app.vault.create(chapterPath, content);
    }

    return chapterPath;
  }

  async ensureChapterBaseView(
    basePath: string,
    viewName: string,
    book: string,
    range: OverviewRange,
    bookFolder: string
  ): Promise<void> {
    const existingFile = this.app.vault.getAbstractFileByPath(basePath);
    let baseData: Record<string, unknown> = {};

    if (existingFile) {
      if (!(existingFile instanceof TFile)) {
        throw new Error(`Cannot create chapter view: "${basePath}" is not a file.`);
      }

      const parsed = parseYaml(await this.app.vault.read(existingFile));
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error(`Cannot add chapter view: "${basePath}" does not contain a valid Bases definition.`);
      }
      baseData = parsed as Record<string, unknown>;
    }

    const existingViews = baseData.views;
    if (existingViews !== undefined && !Array.isArray(existingViews)) {
      throw new Error(`Cannot add chapter view: "${basePath}" has an invalid views list.`);
    }
    const views = (existingViews ?? []) as unknown[];
    if (views.some((view) =>
      view !== null &&
      typeof view === "object" &&
      "name" in view &&
      view.name === viewName
    )) return;

    const filters = [
      `file.inFolder(${JSON.stringify(bookFolder)})`,
      `book == ${JSON.stringify(book)}`,
      'file.hasProperty("verse")',
    ];
    if (range.verseStart !== undefined) {
      filters.push(
        `chapter == ${range.chapterStart}`,
        `verse >= ${range.verseStart}`,
        `verse <= ${range.verseEnd ?? range.verseStart}`
      );
    } else if (range.chapterStart !== range.chapterEnd) {
      filters.push(
        `chapter >= ${range.chapterStart}`,
        `chapter <= ${range.chapterEnd}`
      );
    } else {
      filters.push(`chapter == ${range.chapterStart}`);
    }

    views.push({
      type: "table",
      name: viewName,
      filters: {
        and: filters,
      },
      order: ["ref", "trans_en", "file.links", "file.backlinks"],
      sort: [
        { property: "chapter", direction: "ASC" },
        { property: "verse", direction: "ASC" },
      ],
      rowHeight: "medium",
    });
    baseData.views = views;

    const content = stringifyYaml(baseData);
    if (existingFile instanceof TFile) {
      await this.app.vault.modify(existingFile, content);
    } else {
      await this.app.vault.create(basePath, content);
    }
  }

  async ensureFolderExists(folderPath: string): Promise<void> {
    let currentPath = "";
    for (const segment of folderPath.split("/").filter(Boolean)) {
      currentPath = currentPath ? `${currentPath}/${segment}` : segment;
      if (!this.app.vault.getAbstractFileByPath(currentPath)) {
        await this.app.vault.createFolder(currentPath);
      }
    }
  }

  // ── Export ─────────────────────────────────────────────────────
  async showExportDialog(): Promise<void> {
    if (!this.settings.exportPath) {
      new Notice("Please set the LaTeX export path in settings first.");
      return;
    }

    const log = await this.loadLog();
    const changed = Object.keys(log);

    new ExportModal(this.app, changed, () => this.runExportChanged(changed)).open();
  }

  async runExportAll(): Promise<void> {
    if (!this.settings.exportPath) {
      new Notice("Please set the LaTeX export path in settings first.");
      return;
    }

    const toExport = this.getAllFilesToExport();
    await this.exportFiles(toExport);
  }

  async runExportOriginalLanguageFiles(): Promise<void> {
    if (!this.settings.exportPath) {
      new Notice("Please set the LaTeX export path in settings first.");
      return;
    }

    const toExport = this.getAllFilesToExport();
    await this.exportFiles(toExport, "original_", false);
  }

  async runExportChanged(changedPaths: string[]): Promise<void> {
    const allFiles = this.getAllFilesToExport();

    // Resolve absolute vault path
    const vaultPath = this.app.vault.adapter.basePath;

    // Filter to only changed files
    const changedAbsolute = new Set(
      changedPaths.map((p: string) => path.join(vaultPath, p))
    );
    const toExport = allFiles.filter((f) => changedAbsolute.has(f));

    await this.exportFiles(toExport);
  }

  getAllFilesToExport(): string[] {
    // Resolve absolute vault path
    const vaultPath = this.app.vault.adapter.basePath;
    const scanFolder =
      this.settings.fetchFolder || this.settings.versesFolder;
    const scanPath = path.join(vaultPath, scanFolder);

    if (!fs.existsSync(scanPath)) {
      new Notice(`Scan folder not found: ${scanFolder}`);
      return [];
    }

    // Get all .md files recursively
    return getAllMarkdownFiles(scanPath);
  }

  async exportFiles(
    toExport: string[],
    fieldPrefix = "trans_",
    clearChangeLog = true
  ): Promise<void> {
    const exportDir = this.settings.exportPath;

    if (!fs.existsSync(exportDir)) {
      fs.mkdirSync(exportDir, { recursive: true });
    }

    let exported = 0;
    for (const filePath of toExport) {
      const content = fs.readFileSync(filePath, "utf8");
      const frontmatter = parseFrontmatter(content);
      const fileBasename = path.basename(filePath, ".md");
      const baseName = buildExportBasename(frontmatter, fileBasename);

      // Export all fields with the selected prefix
      for (const [key, value] of Object.entries(frontmatter)) {
        if (!key.startsWith(fieldPrefix) || !value) continue;
        const suffix = key.slice(fieldPrefix.length);
        const texFilename = `${baseName}_${suffix}.tex`;
        fs.writeFileSync(path.join(exportDir, texFilename), value, "utf8");
        exported++;
      }
    }

    if (clearChangeLog) {
      await this.saveLog({});
    }
    new Notice(`${exported} file(s) exported.`);
  }

  // ── Change log ─────────────────────────────────────────────────
  async markChanged(filePath: string): Promise<void> {
    const log = await this.loadLog();
    log[filePath] = Date.now();
    await this.saveLog(log);
  }

  async loadLog(): Promise<Record<string, number>> {
    return (await this.loadData())?.changeLog ?? {};
  }

  async saveLog(log: Record<string, number>): Promise<void> {
    const data = (await this.loadData()) ?? {};
    data.changeLog = log;
    await this.saveData(data);
  }

  // ── Settings ───────────────────────────────────────────────────
  async loadSettings(): Promise<void> {
    const data = await this.loadData();
    this.settings = Object.assign(
      {},
      DEFAULT_SETTINGS,
      data
    );
    if (!Object.prototype.hasOwnProperty.call(data, "logosUrlNewTestament")) {
      this.settings.logosUrlNewTestament = this.settings.logosUrl;
    }
    if (!this.settings.yamlTemplate.includes("FROM [[]]")) {
      this.settings.yamlTemplate = `${this.settings.yamlTemplate.trimEnd()}\n\n${VERSE_BACKLINKS_SECTION}\n`;
    }
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }
}

export default BibleVerseManager;