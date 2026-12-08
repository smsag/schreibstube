/**
 * Search by meaning: the switch, how far it reaches, and where it stands.
 *
 * The status line is the part a person needs most. A first build takes
 * minutes and a phone may refuse the model, and without a line that says so
 * the feature just looks broken.
 */
import { Platform, Setting } from "obsidian";
import { t } from "../i18n";
import { MAX_SEMANTIC_NOTES, MIN_SEMANTIC_NOTES } from "../services/plugin-settings";
import { semanticStatusText } from "../services/semantic/status-text";
import { reportRows } from "../services/semantic/index-report";
import { consentOf } from "../services/semantic/semantic-api";
import { communityPluginName } from "../services/workspace-internals";
import type { SettingsContext } from "./context";
import { section } from "./layout";

/** How often the status line is redrawn while a build runs. */
const REPORT_EVERY_MS = 1000;
/** How often the numbers under it are, while a build runs: they read the
 *  index's coverage of every note in scope, which is not a per-note cost. */
const DETAILS_EVERY_MS = 5000;

export function renderSemantic(ctx: SettingsContext): void {
  const strings = t().semantic;
  const engine = ctx.plugin.semantic;
  section(ctx, { name: strings.heading, desc: strings.intro, indexed: true });

  new Setting(ctx.containerEl)
    .setName(strings.enabled)
    .setDesc(strings.enabledDesc(engine?.downloadMb() ?? 0))
    .addToggle((toggle) => {
      toggle.setValue(ctx.plugin.settings.semanticSearchEnabled).onChange(async (value) => {
        await ctx.update({ semanticSearchEnabled: value });
        engine?.settingsChanged();
        ctx.refresh();
      });
    });

  if (!ctx.plugin.settings.semanticSearchEnabled || !engine) return;

  new Setting(ctx.containerEl)
    .setName(strings.maxNotes)
    .setDesc(strings.maxNotesDesc(MIN_SEMANTIC_NOTES, MAX_SEMANTIC_NOTES))
    .addText((text) => {
      text.setValue(String(ctx.plugin.settings.semanticMaxNotes));
      text.inputEl.type = "number";
      text.inputEl.min = String(MIN_SEMANTIC_NOTES);
      text.inputEl.max = String(MAX_SEMANTIC_NOTES);
      text.inputEl.style.width = "80px";
      text.inputEl.addEventListener("blur", async () => {
        // An emptied field is no number. Read as zero it became the minimum,
        // and the next full pass cut the index down to it.
        const typed = text.inputEl.value.trim();
        if (typed !== "") await ctx.update({ semanticMaxNotes: Number(typed) });
        text.setValue(String(ctx.plugin.settings.semanticMaxNotes));
        engine.settingsChanged();
      });
    });

  // Only a desktop keeps the index, so only a desktop can share it.
  if (!Platform.isMobile) {
    new Setting(ctx.containerEl)
      .setName(strings.shareIndex)
      .setDesc(strings.shareIndexDesc)
      .addToggle((toggle) => {
        toggle.setValue(ctx.plugin.settings.semanticShareIndex).onChange(async (value) => {
          await ctx.update({ semanticShareIndex: value });
          engine.settingsChanged();
        });
      });
  }

  const status = new Setting(ctx.containerEl).setName(strings.status).addButton((button) => {
    button.setButtonText(strings.buildNow).onClick(() => engine.buildNow());
  });
  // The numbers behind the status: coverage, files, model and pace.
  const details = ctx.containerEl.createDiv({ cls: "schreibstube-semantic-report" });
  const drawDetails = async (): Promise<void> => {
    const facts = await engine.report();
    details.empty();
    if (!facts) return;
    details.createDiv({
      cls: "schreibstube-semantic-report-heading",
      text: strings.report.heading
    });
    const rows = reportRows(
      { ...facts, text: ctx.plugin.textSearchStats() },
      strings.report,
      Date.now()
    );
    for (const row of rows) {
      const line = details.createDiv({ cls: "schreibstube-semantic-report-row" });
      line.createSpan({ cls: "schreibstube-semantic-report-label", text: row.label });
      line.createSpan({ cls: "schreibstube-semantic-report-value", text: row.value });
    }
  };
  let detailsAt = 0;
  const draw = async (): Promise<void> => {
    const state = await engine.status();
    status.setDesc(semanticStatusText(state, strings.state));
    const busy = state.state === "loading" || state.state === "building";
    if (busy && Date.now() - detailsAt < DETAILS_EVERY_MS) return;
    detailsAt = Date.now();
    await drawDetails();
  };
  void draw();
  // A build emits on every note; the line is drawn at most once a second, and
  // once more when the build goes quiet.
  let last = 0;
  let trailing: number | null = null;
  // The tab is redrawn from scratch, so each drawing listens only until the
  // next, or until the tab closes. Handed to the plugin instead, every
  // drawing stayed in its list until the plugin unloaded, and with it the
  // whole tab it was drawn into.
  const off = engine.onChange(() => {
    if (!status.settingEl.isConnected) {
      release();
      return;
    }
    const wait = last + REPORT_EVERY_MS - Date.now();
    if (wait <= 0) {
      last = Date.now();
      void draw();
    } else if (trailing === null) {
      trailing = window.setTimeout(() => {
        trailing = null;
        last = Date.now();
        if (status.settingEl.isConnected) void draw();
      }, wait);
    }
  });
  const release = (): void => {
    off();
    if (trailing !== null) window.clearTimeout(trailing);
    trailing = null;
  };
  ctx.onClose(release);

  new Setting(ctx.containerEl)
    .setName(strings.rebuild)
    .setDesc(Platform.isMobile ? strings.rebuildDescPhone : strings.rebuildDesc)
    .addButton((button) => {
      button
        .setButtonText(strings.rebuild)
        .setWarning()
        .onClick(() => engine.rebuild());
    });

  renderSources(ctx);
}

/**
 * Every plugin that registered a source this session, and every one answered
 * for before, each with its switch: what is allowed here is read, what is not
 * is never touched. Switched off, a source's items leave search and memory at
 * once and its files are removed; Forget also removes the answer, so its
 * plugin is asked again.
 */
function renderSources(ctx: SettingsContext): void {
  const engine = ctx.plugin.semantic;
  if (!engine) return;
  const words = t().semantic.sources;
  section(ctx, { name: words.heading, desc: words.intro });

  const live = new Map(engine.sources.registered().map((entry) => [entry.id, entry]));
  const ids = new Set([...live.keys(), ...Object.keys(ctx.plugin.settings.semanticSources)]);
  if (ids.size === 0) {
    ctx.containerEl.createEl("p", { text: words.none, cls: "setting-item-description" });
    return;
  }
  for (const id of [...ids].sort()) {
    const entry = live.get(id);
    const answer = consentOf(ctx.plugin.settings.semanticSources, id);
    const desc = !entry
      ? ""
      : answer === "pending"
        ? words.pending
        : answer === "allowed" && !entry.listed
          ? words.notRead(entry.descriptor.plural)
          : words.item(entry.descriptor.plural, entry.size);
    const row = new Setting(ctx.containerEl)
      .setName(communityPluginName(ctx.app, id) ?? id)
      .setDesc(desc)
      .addToggle((toggle) => {
        toggle.setValue(answer === "allowed").onChange(async (value) => {
          await ctx.plugin.answerSource(id, value);
          ctx.refresh();
        });
      });
    if (answer !== "pending") {
      row.addExtraButton((button) => {
        button
          .setIcon("trash-2")
          .setTooltip(`${words.forget}: ${words.forgetDesc}`)
          .onClick(async () => {
            await ctx.plugin.forgetSource(id);
            ctx.refresh();
          });
      });
    }
  }
}
