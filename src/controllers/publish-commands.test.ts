import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The publish controller decides what goes into the index, and therefore what
 * the bridge writes and what it deletes. It was the largest untested file in
 * the plugin, which is a poor place for that to be true.
 *
 * Obsidian is a types-only dependency with no runtime module, so it is stubbed;
 * the plan and commit calls are stubbed too, and the tests assert on the index
 * the controller hands them.
 */
vi.mock("../ui/publish-modals", () => ({
  PublishPlanModal: class {
    constructor(
      _app: unknown,
      _account: unknown,
      _plan: unknown,
      private readonly onConfirm: (() => void) | null
    ) {}
    onClose(): void {}
    // As Obsidian's does: closed first, the choice reported after.
    open(): void {
      this.onClose();
      this.onConfirm?.();
    }
  },

  PublishAccountModal: class {
    constructor(
      _app: unknown,
      private readonly accounts: { id: string }[],
      private readonly onChoose: (account: unknown) => void
    ) {}
    open(): void {
      this.onChoose(this.accounts[0]);
    }
  }
}));

// Whether the token may go to the bridge is asked in a dialogue; a test
// answers it, and can see that it was asked.
const trust = vi.hoisted(() => ({ ask: vi.fn() }));
vi.mock("../ui/bridge-origin-modal", () => ({ askToSendToken: trust.ask }));

const client = vi.hoisted(() => ({
  plan: vi.fn(),
  commit: vi.fn(),
  uploadSource: vi.fn(),
  uploadAsset: vi.fn(),
  uploadThumbnail: vi.fn(),
  health: vi.fn(),
  resize: vi.fn()
}));

vi.mock("../platform/publish-client", () => ({
  // The real client always answers with a thumbnail list, empty from a
  // protocol-1 bridge; a test's plan names one only when it asks for some.
  planPublish: async (...args: unknown[]) => ({
    uploadThumbnails: [],
    conflicts: [],
    ...(await client.plan(...args))
  }),
  commitPublish: client.commit,
  uploadSource: client.uploadSource,
  uploadAsset: client.uploadAsset,
  uploadThumbnail: client.uploadThumbnail,
  listTargets: vi.fn(async () => []),
  bridgeHealth: client.health,
  checkTarget: vi.fn()
}));

// Drawing needs a document and the drawing plugin; what is tested here is
// what the publish does with the pictures it is given.
const capture = vi.hoisted(() => ({ capture: vi.fn() }));
vi.mock("./diagram-capture", () => ({
  DiagramCapture: class {
    capture = capture.capture;
  }
}));

// The model's answer is the provider's; what is tested here is when it is
// asked, how long it is waited for, and where its answer goes.
const llm = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock("../platform/llm-client", () => ({ sendRequest: llm.send }));

// A canvas is the platform's; what is tested here is what is done with it.
vi.mock("../services/image-resize", async (original) => ({
  ...(await original<typeof import("../services/image-resize")>()),
  resizeImageToBytes: client.resize
}));

const { Notice } = await import("../testing/obsidian-stub");
const { fakeVault } = await import("../testing/fake-app");
const { PublishCommands } = await import("./publish-commands");
const { listTargets } = await import("../platform/publish-client");

const { DEFAULT_SETTINGS, normalizeSettings } = await import("../services/plugin-settings");
const { DESCRIPTION_TIMEOUT_MS } = await import("../services/publish-description");
const { PROTOCOL_VERSION } = await import("../services/publish-protocol");
const { setLanguage } = await import("../i18n");

setLanguage("en");

const account = {
  id: "blog",
  name: "Schreibstube",
  folder: "Blog",
  target: "blog",
  writeBack: true,
  aiDescription: true,
  headerTags: []
};

function settings(overrides = {}) {
  return normalizeSettings({
    ...DEFAULT_SETTINGS,
    publishBridgeUrl: "https://bridge.example.app",
    publishTokenSecretName: "publish-token",
    publishAccounts: [account],
    ...overrides
  });
}

const published = { published: true };

function controller(vault: ReturnType<typeof fakeVault>, overrides = {}) {
  const state = { settings: settings(overrides) };
  const saved: Record<string, unknown>[] = [];

  const commands = new PublishCommands(
    vault.app as never,
    () => state.settings,
    async (patch) => {
      saved.push(patch as Record<string, unknown>);
      state.settings = normalizeSettings({ ...state.settings, ...patch });
    },
    { debug: () => {}, warn: () => {}, error: () => {} } as never
  );

  return { commands, saved, state };
}

/**
 * Wait for a confirmed publish to end. The dialog starts the run without
 * waiting for it, and every run ends in a notice that says how it went.
 */
async function runEnded(): Promise<void> {
  await vi.waitFor(() => {
    if (!Notice.shown.some((message) => /published —|publication failed/.test(message))) {
      throw new Error("the run has not ended yet");
    }
  });
}

/** The index the controller handed to the plan call. */
function plannedIndex() {
  expect(client.plan).toHaveBeenCalled();
  return client.plan.mock.calls.at(-1)?.[2];
}

beforeEach(() => {
  Notice.shown = [];
  trust.ask.mockReset();
  trust.ask.mockResolvedValue(true);
  client.plan.mockReset();
  // A bridge that has everything already: the plan counts the notes it was
  // given, as the real one does, and asks for no upload.
  client.plan.mockImplementation(
    async (_bridge: unknown, _target: unknown, index: { notes: unknown[] }) => ({
      target: "blog",
      baseUrl: "https://blog.example.com",
      uploadSources: [],
      uploadAssets: [],
      willDelete: [],
      unchangedSources: index.notes.length,
      notes: index.notes.length
    })
  );
  client.commit.mockReset();
  client.commit.mockResolvedValue({
    target: "blog",
    baseUrl: "https://blog.example.com",
    written: 2,
    unchanged: 1,
    deleted: 3,
    pruned: 0,
    collected: 0,
    durationMs: 10
  });
  client.uploadSource.mockReset();
  client.uploadAsset.mockReset();
  client.uploadThumbnail.mockReset();
  client.resize.mockReset();
  client.resize.mockResolvedValue({
    bytes: new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]),
    mimeType: "image/jpeg"
  });
  client.health.mockReset();
  client.health.mockResolvedValue({
    version: "3.5.0",
    protocol: PROTOCOL_VERSION,
    capabilities: ["publish"]
  });
  capture.capture.mockReset();
  capture.capture.mockResolvedValue({ pictures: [], expected: 0, title: "" });
});

describe("which notes are published", () => {
  it("takes the notes in the folder that are marked", async () => {
    const vault = fakeVault({
      notes: [
        { path: "Blog/Erste.md", content: "# Erste", frontmatter: published },
        { path: "Blog/Zweite.md", content: "# Zweite", frontmatter: published }
      ]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex().notes.map((note: { slug: string }) => note.slug)).toEqual([
      "erste",
      "zweite"
    ]);
  });

  it("leaves an unmarked note alone, because silence has to mean no", async () => {
    const vault = fakeVault({
      notes: [
        { path: "Blog/Erste.md", content: "# Erste", frontmatter: published },
        { path: "Blog/Entwurf.md", content: "# Entwurf" }
      ]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex().notes).toHaveLength(1);
  });

  it("takes the last page down when its flag is set to false", async () => {
    const vault = fakeVault({
      notes: [{ path: "Blog/Erste.md", content: "# Erste", frontmatter: { published: false } }]
    });
    client.plan.mockImplementationOnce(async () => ({
      target: "blog",
      baseUrl: "https://blog.example.com",
      uploadSources: [],
      uploadAssets: [],
      willDelete: ["erste/index.html"],
      unchangedSources: 0,
      notes: 0
    }));

    await controller(vault).commands.publish();
    await runEnded();
    // Stopping at "nothing is marked" used to leave this page online for good.
    expect(plannedIndex().notes).toEqual([]);
    expect(client.commit).toHaveBeenCalled();
    expect(client.commit.mock.calls.at(-1)?.[2].notes).toEqual([]);
  });

  it("stops without a commit when nothing is marked and nothing is left online", async () => {
    const vault = fakeVault({
      notes: [{ path: "Blog/Entwurf.md", content: "# Entwurf" }]
    });

    await controller(vault).commands.publish();
    expect(client.plan).toHaveBeenCalled();
    expect(client.commit).not.toHaveBeenCalled();
    expect(Notice.shown.join(" ")).toMatch(/no note in Blog is marked/);
  });

  it("never asks the bridge when the folder holds no notes at all", async () => {
    // A mistyped folder, or a phone that has not synced yet, would otherwise
    // send an empty index and take the whole site down.
    const vault = fakeVault({
      notes: [{ path: "Anderswo/Erste.md", content: "# Erste", frontmatter: published }]
    });

    await controller(vault).commands.publish();
    expect(client.plan).not.toHaveBeenCalled();
    expect(client.commit).not.toHaveBeenCalled();
    expect(Notice.shown.join(" ")).toMatch(/Blog holds no notes/);
  });

  it("ignores a marked note outside the folder", async () => {
    const vault = fakeVault({
      notes: [
        { path: "Blog/Erste.md", content: "# Erste", frontmatter: published },
        { path: "Privat/Geheim.md", content: "# Geheim", frontmatter: published }
      ]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex().notes.map((note: { sourcePath: string }) => note.sourcePath)).toEqual([
      "Blog/Erste.md"
    ]);
  });

  it("includes a note in a subfolder", async () => {
    const vault = fakeVault({
      notes: [{ path: "Blog/2026/Erste.md", content: "# Erste", frontmatter: published }]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex().notes).toHaveLength(1);
  });

  it("reads the frontmatter keys the settings name", async () => {
    const vault = fakeVault({
      notes: [
        { path: "Blog/Erste.md", content: "# Erste", frontmatter: { veroeffentlicht: true } },
        { path: "Blog/Zweite.md", content: "# Zweite", frontmatter: published }
      ]
    });

    const { commands } = controller(vault, {
      publishFrontmatterKeys: { published: "veroeffentlicht" }
    });
    await commands.preview();

    expect(plannedIndex().notes.map((note: { slug: string }) => note.slug)).toEqual(["erste"]);
  });

  it("refuses when two notes claim one address", async () => {
    const vault = fakeVault({
      notes: [
        { path: "Blog/Erste.md", content: "# A", frontmatter: { ...published, slug: "gleich" } },
        { path: "Blog/Zweite.md", content: "# B", frontmatter: { ...published, slug: "gleich" } }
      ]
    });

    await controller(vault).commands.preview();
    expect(client.plan).not.toHaveBeenCalled();
    expect(Notice.shown.join(" ")).toContain("Blog/Zweite.md");
  });

  it("tells the bridge which note is the start page, and that it lists the rest", async () => {
    const vault = fakeVault({
      notes: [
        {
          path: "Blog/Start.md",
          content: "# Start",
          frontmatter: { ...published, schreibstubeHome: "list" }
        },
        { path: "Blog/Zweite.md", content: "# Zweite", frontmatter: published }
      ]
    });

    await controller(vault).commands.preview();
    const index = plannedIndex();
    expect(index.homeList).toBe(true);
    expect(index.notes.find((note: { slug: string }) => note.slug === "start").home).toBe(true);
    expect(index.notes.find((note: { slug: string }) => note.slug === "zweite")).not.toHaveProperty(
      "home"
    );
  });

  it("sends no start page, and no list, when no note asks to be one", async () => {
    const vault = fakeVault({
      notes: [{ path: "Blog/Zweite.md", content: "# Zweite", frontmatter: published }]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex()).not.toHaveProperty("homeList");
  });

  it("tells the bridge the site's language, the footer and a note's own language", async () => {
    const vault = fakeVault({
      notes: [
        { path: "Blog/Start.md", content: "# Start", frontmatter: published },
        {
          path: "Blog/Impressum.md",
          content: "# Impressum",
          frontmatter: { ...published, schreibstubePageLanguage: "de" }
        },
        {
          path: "Blog/Footer.md",
          content: "Impressum",
          frontmatter: { ...published, schreibstubeFooter: true }
        }
      ]
    });

    await controller(vault, {
      publishAccounts: [{ ...account, language: "en" }]
    }).commands.preview();
    const index = plannedIndex();
    const bySlug = (slug: string) =>
      index.notes.find((note: { slug: string }) => note.slug === slug);
    expect(index.language).toBe("en");
    expect(bySlug("footer").footer).toBe(true);
    expect(bySlug("impressum").language).toBe("de");
    expect(bySlug("start")).not.toHaveProperty("language");
  });

  it("refuses when two notes want to be the footer", async () => {
    const footer = { ...published, schreibstubeFooter: true };
    const vault = fakeVault({
      notes: [
        { path: "Blog/Erste.md", content: "A", frontmatter: footer },
        { path: "Blog/Zweite.md", content: "B", frontmatter: footer }
      ]
    });

    await controller(vault).commands.preview();
    expect(client.plan).not.toHaveBeenCalled();
    expect(Notice.shown.join(" ")).toContain("Blog/Erste.md");
  });

  it("lets the start page and the footer share a slug with a page, since neither takes its address", async () => {
    const vault = fakeVault({
      notes: [
        {
          path: "Blog/Start/Impressum.md",
          content: "# Willkommen",
          frontmatter: { ...published, schreibstubeHome: "marketing" }
        },
        {
          path: "Blog/Fuss/Impressum.md",
          content: "© Blog",
          frontmatter: { ...published, schreibstubeFooter: true }
        },
        { path: "Blog/Recht/Impressum.md", content: "# Impressum", frontmatter: published }
      ]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex().notes).toHaveLength(3);
  });

  it("refuses when two notes want to be the start page", async () => {
    const home = { ...published, schreibstubeHome: "marketing" };
    const vault = fakeVault({
      notes: [
        { path: "Blog/Erste.md", content: "# A", frontmatter: home },
        { path: "Blog/Zweite.md", content: "# B", frontmatter: home }
      ]
    });

    await controller(vault).commands.preview();
    expect(client.plan).not.toHaveBeenCalled();
    expect(Notice.shown.join(" ")).toContain("Blog/Erste.md");
    expect(Notice.shown.join(" ")).toContain("Blog/Zweite.md");
  });
});

describe("what each note says about itself", () => {
  it("fills in title, date and slug when the frontmatter does not", async () => {
    const vault = fakeVault({
      notes: [
        {
          path: "Blog/Hallo Welt.md",
          content: "# Die Überschrift\n\nText",
          frontmatter: published,
          createdMs: new Date(2026, 0, 5).getTime()
        }
      ]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex().notes[0]).toMatchObject({
      slug: "hallo-welt",
      title: "Die Überschrift",
      date: "2026-01-05"
    });
  });

  it("prefers what the frontmatter says", async () => {
    const vault = fakeVault({
      notes: [
        {
          path: "Blog/Hallo.md",
          content: "# Aus der Datei",
          frontmatter: {
            ...published,
            title: "Aus dem Frontmatter",
            date: "2026-09-12",
            slug: "anders",
            description: "Kurz"
          }
        }
      ]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex().notes[0]).toMatchObject({
      title: "Aus dem Frontmatter",
      date: "2026-09-12",
      slug: "anders",
      description: "Kurz"
    });
  });

  it("hashes the content, so an unchanged note is recognised as unchanged", async () => {
    const vault = fakeVault({
      notes: [{ path: "Blog/Erste.md", content: "# Erste", frontmatter: published }]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex().notes[0].sha256).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe("which attachments travel", () => {
  const image = { path: "Blog/bild.png", bytes: new Uint8Array([1, 2, 3]) };
  const unused = { path: "Blog/ungenutzt.png", bytes: new Uint8Array([9]) };

  it("takes only what a published note refers to", async () => {
    const vault = fakeVault({
      notes: [{ path: "Blog/Erste.md", content: "![[bild.png]]", frontmatter: published }],
      binaries: [image, unused]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex().assets.map((asset: { sourcePath: string }) => asset.sourcePath)).toEqual([
      "Blog/bild.png"
    ]);
  });

  it("follows a link into another folder, as Obsidian does", async () => {
    const vault = fakeVault({
      notes: [{ path: "Blog/Erste.md", content: "![[haus.jpg]]", frontmatter: published }],
      binaries: [{ path: "Anhänge/haus.jpg", bytes: new Uint8Array([7]) }]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex().assets[0].sourcePath).toBe("Anhänge/haus.jpg");
  });

  it("lists an attachment once, however many notes embed it", async () => {
    const vault = fakeVault({
      notes: [
        { path: "Blog/Erste.md", content: "![[bild.png]]", frontmatter: published },
        { path: "Blog/Zweite.md", content: "![[bild.png]]", frontmatter: published }
      ],
      binaries: [image]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex().assets).toHaveLength(1);
  });

  it("refuses a file type a site has no business serving", async () => {
    const vault = fakeVault({
      notes: [{ path: "Blog/Erste.md", content: "![[tabelle.xlsx]]", frontmatter: published }],
      binaries: [{ path: "Blog/tabelle.xlsx", bytes: new Uint8Array([1]) }]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex().assets).toEqual([]);
  });
});

describe("the rest of the index", () => {
  it("takes the site title from the account", async () => {
    const vault = fakeVault({
      notes: [{ path: "Blog/Erste.md", content: "# Erste", frontmatter: published }]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex().siteTitle).toBe("Schreibstube");
  });

  it("sends a theme.css from the publish folder", async () => {
    const vault = fakeVault({
      notes: [
        { path: "Blog/Erste.md", content: "# Erste", frontmatter: published },
        { path: "Blog/theme.css", content: "body { color: red }" }
      ]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex().themeCss).toBe("body { color: red }");
  });

  it("sends nothing for the theme when the folder has none", async () => {
    const vault = fakeVault({
      notes: [{ path: "Blog/Erste.md", content: "# Erste", frontmatter: published }]
    });

    await controller(vault).commands.preview();
    expect(plannedIndex().themeCss).toBeUndefined();
  });
});

describe("publishing", () => {
  const vault = () =>
    fakeVault({
      notes: [{ path: "Blog/Erste.md", content: "# Erste", frontmatter: published }]
    });

  it("uploads what the plan asked for, then commits", async () => {
    // The bridge answers with the hashes it has not seen, which are the ones
    // the controller just computed.
    client.plan.mockImplementation(
      async (
        _bridge: unknown,
        _target: unknown,
        index: { notes: { sourcePath: string; sha256: string }[] }
      ) => ({
        target: "blog",
        baseUrl: "https://blog.example.com",
        uploadSources: index.notes.map((note) => ({
          sourcePath: note.sourcePath,
          sha256: note.sha256
        })),
        uploadAssets: [],
        willDelete: [],
        unchangedSources: 0,
        notes: index.notes.length
      })
    );

    const { commands } = controller(vault());
    await commands.publish();
    await runEnded();

    expect(client.uploadSource).toHaveBeenCalledTimes(1);
    expect(client.commit).toHaveBeenCalled();
  });

  it("uploads the note without its frontmatter and its comments", async () => {
    client.plan.mockImplementation(
      async (
        _bridge: unknown,
        _target: unknown,
        index: { notes: { sourcePath: string; sha256: string }[] }
      ) => ({
        target: "blog",
        baseUrl: "https://blog.example.com",
        uploadSources: index.notes.map((note) => ({
          sourcePath: note.sourcePath,
          sha256: note.sha256
        })),
        uploadAssets: [],
        willDelete: [],
        unchangedSources: 0,
        notes: index.notes.length
      })
    );
    const { commands } = controller(
      fakeVault({
        notes: [
          {
            path: "Blog/Erste.md",
            content: "---\npublished: true\nprivat: ja\n---\n# Erste\n\nOffen %%geheim%% hier.\n",
            frontmatter: published
          }
        ]
      })
    );
    await commands.publish();
    await runEnded();

    const sent = new TextDecoder().decode(client.uploadSource.mock.calls[0]?.[3] as ArrayBuffer);
    expect(sent).toBe("# Erste\n\nOffen  hier.\n");
  });

  it("does not send the token to a bridge this device has not confirmed", async () => {
    trust.ask.mockResolvedValue(false);
    const target = fakeVault({
      notes: [{ path: "Blog/Erste.md", content: "# Erste", frontmatter: published }],
      device: { "schreibstube-publish-bridge-origin": "https://mine.example.app" }
    });
    const { commands } = controller(target);
    await commands.publish();

    expect(trust.ask).toHaveBeenCalledTimes(1);
    expect(client.plan).not.toHaveBeenCalled();
    expect(client.health).not.toHaveBeenCalled();
    expect(target.deviceStorage.get("schreibstube-publish-bridge-origin")).toBe(
      "https://mine.example.app"
    );
  });

  it("sends it without asking to the bridge it went to before", async () => {
    const target = fakeVault({
      notes: [{ path: "Blog/Erste.md", content: "# Erste", frontmatter: published }],
      device: { "schreibstube-publish-bridge-origin": "https://bridge.example.app" }
    });
    const { commands } = controller(target);
    await commands.publish();
    await runEnded();

    expect(trust.ask).not.toHaveBeenCalled();
    expect(client.commit).toHaveBeenCalled();
  });

  it("shows the files in the way and publishes nothing when the bridge names any", async () => {
    client.plan.mockImplementation(async () => ({
      target: "blog",
      baseUrl: "https://blog.example.com",
      uploadSources: [{ sourcePath: "Blog/Erste.md", sha256: "a".repeat(64) }],
      uploadAssets: [],
      willDelete: [],
      conflicts: ["index.html"],
      unchangedSources: 0,
      notes: 1
    }));
    const { commands } = controller(vault());
    await commands.publish();

    expect(client.uploadSource).not.toHaveBeenCalled();
    expect(client.commit).not.toHaveBeenCalled();
  });

  it("records what the last run did, so the settings can show it", async () => {
    const { commands, state } = controller(vault());
    await commands.publish();

    // Recorded after the notice, so the record itself is what is waited for.
    await vi.waitFor(() =>
      expect(state.settings.publishLastRun.blog).toMatchObject({ written: 2, deleted: 3 })
    );
  });

  it("writes the publication back into the note", async () => {
    const target = vault();
    const { commands } = controller(target);
    await commands.publish();

    await vi.waitFor(() =>
      expect(target.frontmatterOf("Blog/Erste.md")).toMatchObject({
        publishedUrl: "https://blog.example.com/erste/"
      })
    );
  });

  it("leaves the note alone when write-back is off", async () => {
    const target = vault();
    const { commands, state } = controller(target, {
      publishAccounts: [{ ...account, writeBack: false, aiDescription: true, headerTags: [] }]
    });
    expect(state.settings.publishAccounts[0]?.writeBack).toBe(false);
    await commands.publish();
    await vi.waitFor(() => expect(state.settings.publishLastRun.blog).toBeDefined());

    expect(target.frontmatterOf("Blog/Erste.md").publishedUrl).toBeUndefined();
  });

  it("says so when the bridge is behind the plugin", async () => {
    client.health.mockResolvedValue({ version: "2.0.0", protocol: 0, capabilities: [] });

    const { commands } = controller(vault());
    await commands.preview();

    expect(Notice.shown.join(" ")).toMatch(/redeploy the bridge/);
  });

  it("asks the bridge once per session, not once per command", async () => {
    const { commands } = controller(vault());
    await commands.preview();
    await commands.preview();

    expect(client.health).toHaveBeenCalledTimes(1);
  });

  it("asks a bridge found behind again, since it may have been redeployed, but says so once", async () => {
    client.health.mockResolvedValue({ version: "3.4.0", protocol: 9, capabilities: [] });
    const { commands } = controller(vault());
    await commands.preview();
    await commands.preview();

    expect(client.health).toHaveBeenCalledTimes(2);
    expect(Notice.shown.filter((message) => /redeploy the bridge/.test(message))).toHaveLength(1);
  });

  it("publishes a plain site through a bridge that is behind, as before", async () => {
    client.health.mockResolvedValue({ version: "3.4.0", protocol: 9, capabilities: [] });
    const { commands } = controller(vault());
    await commands.preview();

    expect(client.plan).toHaveBeenCalled();
  });

  it("publishes nothing through a bridge that would drop the start page, the footer or a language", async () => {
    client.health.mockResolvedValue({ version: "3.4.0", protocol: 9, capabilities: [] });
    const sites = [
      { ...published, schreibstubeHome: "list" },
      { ...published, schreibstubeFooter: true },
      { ...published, schreibstubePageLanguage: "en" }
    ];
    for (const frontmatter of sites) {
      Notice.shown = [];
      const target = fakeVault({
        notes: [{ path: "Blog/Erste.md", content: "# Erste", frontmatter }]
      });
      await controller(target).commands.preview();

      expect(client.plan).not.toHaveBeenCalled();
      expect(Notice.shown.join(" ")).toMatch(/protocol 10.*speaks 9/);
    }
    const language = fakeVault({
      notes: [{ path: "Blog/Erste.md", content: "# Erste", frontmatter: published }]
    });
    await controller(language, {
      publishAccounts: [{ ...account, language: "en" }]
    }).commands.preview();
    expect(client.plan).not.toHaveBeenCalled();
  });

  it("forgets the address of a page that became the footer, which this publish takes down", async () => {
    const target = fakeVault({
      notes: [
        { path: "Blog/Erste.md", content: "# Erste", frontmatter: published },
        {
          path: "Blog/Footer.md",
          content: "© Blog",
          frontmatter: {
            ...published,
            schreibstubeFooter: true,
            publishedUrl: "https://blog.example.com/footer/"
          }
        }
      ]
    });
    const { commands } = controller(target);
    await commands.publish();
    await runEnded();

    await vi.waitFor(() =>
      expect(target.frontmatterOf("Blog/Footer.md").publishedAt).toBeDefined()
    );
    expect(target.frontmatterOf("Blog/Footer.md")).not.toHaveProperty("publishedUrl");
    expect(target.frontmatterOf("Blog/Erste.md").publishedUrl).toBe(
      "https://blog.example.com/erste/"
    );
  });

  it("asks another bridge the settings switch to, once as well", async () => {
    const { commands, state } = controller(vault());
    await commands.preview();

    state.settings = settings({ publishBridgeUrl: "https://other.example.app" });
    await commands.preview();
    await commands.preview();

    expect(client.health).toHaveBeenCalledTimes(2);
  });
});

describe("one command at a time", () => {
  function vault() {
    return fakeVault({
      notes: [{ path: "Blog/Erste.md", content: "# Erste", frontmatter: published }]
    });
  }

  it("refuses a preview while another is still reading the folder", async () => {
    let release: (plan: unknown) => void = () => {};
    const held = new Promise((resolve) => (release = resolve));
    client.plan.mockImplementationOnce(() => held);
    const { commands } = controller(vault());

    const first = commands.preview();
    await commands.preview();
    expect(Notice.shown.join(" ")).toMatch(/already running/);

    release({
      target: "blog",
      baseUrl: "https://blog.example.com",
      uploadSources: [],
      uploadAssets: [],
      willDelete: [],
      unchangedSources: 1,
      notes: 1
    });
    await first;
    expect(client.plan).toHaveBeenCalledTimes(1);
  });

  it("lets the next command through once the first is done", async () => {
    const { commands } = controller(vault());
    await commands.preview();
    await commands.preview();

    expect(client.plan).toHaveBeenCalledTimes(2);
    expect(Notice.shown.join(" ")).not.toMatch(/already running/);
  });
});

describe("opening the site", () => {
  beforeEach(() => {
    vi.stubGlobal("window", { open: vi.fn() });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("opens the web address the bridge names for the target", async () => {
    vi.mocked(listTargets).mockResolvedValueOnce([
      { name: "blog", baseUrl: "https://blog.example.com" }
    ] as never);
    const { commands } = controller(fakeVault());

    await commands.openSite();

    expect(vi.mocked(window.open)).toHaveBeenCalledWith("https://blog.example.com", "_blank");
  });

  it("refuses an address that is not a web address, and says so", async () => {
    vi.mocked(listTargets).mockResolvedValueOnce([
      { name: "blog", baseUrl: "javascript:alert(1)" }
    ] as never);
    const { commands } = controller(fakeVault());

    await commands.openSite();

    expect(vi.mocked(window.open)).not.toHaveBeenCalled();
    expect(Notice.shown.join(" ")).toMatch(/not a web address/);
  });
});

describe("uploading from a phone's point of view", () => {
  const pictures = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
      path: `Blog/bild-${i}.png`,
      bytes: new Uint8Array([137, 80, 78, 71, i])
    }));

  /** A plan that asks for exactly the assets named, and no source. */
  function planAsking(assetPaths: string[]) {
    client.plan.mockImplementation(
      async (
        _bridge: unknown,
        _target: unknown,
        index: { notes: unknown[]; assets: { sourcePath: string; sha256: string; name: string }[] }
      ) => ({
        target: "blog",
        baseUrl: "https://blog.example.com",
        uploadSources: [],
        uploadAssets: index.assets
          .filter((asset) => assetPaths.includes(asset.sourcePath))
          .map((asset) => ({
            sourcePath: asset.sourcePath,
            sha256: asset.sha256,
            name: asset.name
          })),
        willDelete: [],
        unchangedSources: index.notes.length,
        notes: index.notes.length
      })
    );
  }

  it("reads an attachment the bridge already has once, to hash it, and never again", async () => {
    const [kept, wanted] = pictures(2);
    const vault = fakeVault({
      notes: [
        {
          path: "Blog/Erste.md",
          content: "![[bild-0.png]] ![[bild-1.png]]",
          frontmatter: published
        }
      ],
      binaries: [kept!, wanted!]
    });
    const reads = vi.spyOn(vault.app.vault, "readBinary");
    planAsking([wanted!.path]);

    await controller(vault).commands.publish();
    await runEnded();

    const readPaths = reads.mock.calls.map(([file]) => file.path);
    expect(readPaths.filter((path) => path === kept!.path)).toHaveLength(1);
    expect(readPaths.filter((path) => path === wanted!.path)).toHaveLength(2);
    expect(client.uploadAsset).toHaveBeenCalledTimes(1);
    expect(new Uint8Array(client.uploadAsset.mock.calls[0]?.[4])).toEqual(wanted!.bytes);
    expect(client.commit).toHaveBeenCalled();
  });

  it("stops, and says which file, when an attachment changed after it was hashed", async () => {
    const [picture] = pictures(1);
    const vault = fakeVault({
      notes: [{ path: "Blog/Erste.md", content: "![[bild-0.png]]", frontmatter: published }],
      binaries: [picture!]
    });
    planAsking([picture!.path]);
    const planned = client.plan.getMockImplementation()!;
    client.plan.mockImplementation(async (...args: unknown[]) => {
      const plan = await planned(...(args as Parameters<typeof planned>));
      picture!.bytes[4] = 99; // edited between the plan and the upload
      return plan;
    });

    await controller(vault).commands.publish();
    await runEnded();

    expect(client.uploadAsset).not.toHaveBeenCalled();
    expect(client.commit).not.toHaveBeenCalled();
    expect(Notice.shown.join(" ")).toMatch(/Blog\/bild-0\.png changed while publishing/);
  });

  it("uploads equal bytes under each name the plan gives, not under the last one read", async () => {
    const bytes = new Uint8Array([137, 80, 78, 71, 1]);
    const vault = fakeVault({
      notes: [
        {
          path: "Blog/Erste.md",
          content: "![[Pasted image 1.png]] ![[Pasted image 2.png]]",
          frontmatter: published
        }
      ],
      binaries: [
        { path: "Blog/Pasted image 1.png", bytes },
        { path: "Blog/Pasted image 2.png", bytes }
      ]
    });
    planAsking(["Blog/Pasted image 1.png", "Blog/Pasted image 2.png"]);

    await controller(vault).commands.publish();
    await runEnded();

    const names = client.uploadAsset.mock.calls.map((call) => call[3]).sort();
    expect(names).toEqual(["Pasted image 1.png", "Pasted image 2.png"]);
    expect(client.commit).toHaveBeenCalled();
  });

  it("stops and names the file when an attachment is too large to read", async () => {
    const vault = fakeVault({
      notes: [{ path: "Blog/Erste.md", content: "![[film.mp4]]", frontmatter: published }],
      binaries: [{ path: "Blog/film.mp4", bytes: new Uint8Array([1]) }]
    });
    vault.file("Blog/film.mp4").stat.size = 800_000_000;
    const reads = vi.spyOn(vault.app.vault, "readBinary");

    await controller(vault).commands.publish();

    expect(reads).not.toHaveBeenCalled();
    expect(client.plan).not.toHaveBeenCalled();
    expect(Notice.shown.join(" ")).toMatch(/Blog\/film\.mp4/);
  });

  it("uploads a few at a time, never more than three", async () => {
    const all = pictures(8);
    const vault = fakeVault({
      notes: [
        {
          path: "Blog/Erste.md",
          content: all.map((picture) => `![[${picture.path.split("/").pop()}]]`).join(" "),
          frontmatter: published
        }
      ],
      binaries: all
    });
    planAsking(all.map((picture) => picture.path));
    let running = 0;
    let most = 0;
    client.uploadAsset.mockImplementation(async () => {
      running += 1;
      most = Math.max(most, running);
      await new Promise((resolve) => setTimeout(resolve, 2));
      running -= 1;
    });

    await controller(vault).commands.publish();
    await runEnded();

    expect(client.uploadAsset).toHaveBeenCalledTimes(8);
    expect(most).toBe(3);
    expect(client.commit).toHaveBeenCalled();
  });
});

describe("a strip's picture sizes", () => {
  it("are sent for its pictures only, and left out for one that cannot be read", async () => {
    vi.stubGlobal("window", globalThis);
    vi.stubGlobal(
      "Image",
      class extends EventTarget {
        naturalWidth = 0;
        naturalHeight = 0;
        set src(url: string) {
          const readable = !url.includes("kaputt");
          if (readable) [this.naturalWidth, this.naturalHeight] = [900, 1200];
          queueMicrotask(() => this.dispatchEvent(new Event(readable ? "load" : "error")));
        }
      }
    );
    const bytes = (last: number) => new Uint8Array([0xff, 0xd8, 0xff, last]);
    const vault = fakeVault({
      notes: [
        {
          path: "Blog/Erste.md",
          content:
            "![](Blog/Bilder/spaeter.jpg)\n![](Blog/Bilder/frei.jpg)\n\n" +
            "```schreibstube-slideshow\nlayout: strip\n![](Blog/Bilder/haus.jpg)\n" +
            "![](Blog/Bilder/kaputt.jpg)\n```",
          frontmatter: published
        },
        {
          path: "Blog/Zweite.md",
          content:
            "```schreibstube-slideshow\nlayout: strip\n![](Blog/Bilder/spaeter.jpg)\n" +
            "![](Blog/Bilder/haus.jpg)\n```",
          frontmatter: published
        }
      ],
      binaries: ["spaeter", "frei", "haus", "kaputt"].map((name, i) => ({
        path: `Blog/Bilder/${name}.jpg`,
        bytes: bytes(i)
      }))
    });
    try {
      await controller(vault).commands.preview();
    } finally {
      vi.unstubAllGlobals();
    }
    const assets = plannedIndex().assets as { name: string; width?: number; height?: number }[];
    expect(
      Object.fromEntries(assets.map((asset) => [asset.name, [asset.width, asset.height]]))
    ).toEqual({
      "spaeter.jpg": [900, 1200],
      "haus.jpg": [900, 1200],
      "frei.jpg": [undefined, undefined],
      "kaputt.jpg": [undefined, undefined]
    });
  });
});

describe("filmstrip thumbnails", () => {
  const photo = { path: "Blog/Bilder/haus.jpg", bytes: new Uint8Array([0xff, 0xd8, 0xff, 9]) };
  const other = { path: "Blog/Bilder/garten.jpg", bytes: new Uint8Array([0xff, 0xd8, 0xff, 8]) };
  const drawing = { path: "Blog/Bilder/plan.svg", bytes: new TextEncoder().encode("<svg/>") };

  // Vault paths: the fake vault resolves those and bare names, not paths
  // relative to the note.
  const block = (layout: string, ...lines: string[]) =>
    "```schreibstube-slideshow\nlayout: " + layout + "\n" + lines.join("\n") + "\n```";

  const assetsPlanned = () =>
    plannedIndex().assets as { sourcePath: string; sha256: string; thumbnail?: boolean }[];

  /** A plan that asks for the thumbnail of every asset the index marked. */
  function planAskingThumbnails() {
    client.plan.mockImplementation(
      async (
        _bridge: unknown,
        _target: unknown,
        index: {
          notes: unknown[];
          assets: { sourcePath: string; sha256: string; name: string; thumbnail?: boolean }[];
        }
      ) => ({
        target: "blog",
        baseUrl: "https://blog.example.com",
        uploadSources: [],
        uploadAssets: [],
        uploadThumbnails: index.assets
          .filter((asset) => asset.thumbnail)
          .map((asset) => ({
            sourcePath: asset.sourcePath,
            sha256: asset.sha256,
            name: asset.name
          })),
        willDelete: [],
        unchangedSources: index.notes.length,
        notes: index.notes.length
      })
    );
  }

  it("asks for a thumbnail of a filmstrip's photographs only", async () => {
    const vault = fakeVault({
      notes: [
        {
          path: "Blog/Erste.md",
          content:
            block("filmstrip", "![](Blog/Bilder/haus.jpg)", "![](Blog/Bilder/plan.svg)") +
            "\n\n" +
            block("strip", "![](Blog/Bilder/garten.jpg)", "![](Blog/Bilder/haus.jpg)"),
          frontmatter: published
        }
      ],
      binaries: [photo, other, drawing]
    });

    await controller(vault).commands.preview();
    const marked = Object.fromEntries(
      assetsPlanned().map((asset) => [asset.sourcePath, asset.thumbnail === true])
    );
    expect(marked).toEqual({
      "Blog/Bilder/haus.jpg": true,
      "Blog/Bilder/plan.svg": false,
      "Blog/Bilder/garten.jpg": false
    });
  });

  it("asks for it when a picture shown plainly first is in a filmstrip later", async () => {
    const vault = fakeVault({
      notes: [
        { path: "Blog/A.md", content: "![[haus.jpg]]", frontmatter: published },
        {
          path: "Blog/B.md",
          content: block("filmstrip", "![](Blog/Bilder/haus.jpg)", "![](Blog/Bilder/garten.jpg)"),
          frontmatter: published
        }
      ],
      binaries: [photo, other]
    });

    await controller(vault).commands.preview();
    expect(assetsPlanned().every((asset) => asset.thumbnail === true)).toBe(true);
  });

  it("makes and sends the thumbnails the plan asks for, named after their picture", async () => {
    const vault = fakeVault({
      notes: [
        {
          path: "Blog/Erste.md",
          content: block("filmstrip", "![](Blog/Bilder/haus.jpg)", "![](Blog/Bilder/garten.jpg)"),
          frontmatter: published
        }
      ],
      binaries: [photo, other]
    });
    planAskingThumbnails();

    await controller(vault).commands.publish();
    await runEnded();

    expect(client.resize).toHaveBeenCalledTimes(2);
    expect(client.resize.mock.calls[0]?.slice(3)).toEqual([0.8, "image/jpeg"]);
    expect(client.uploadThumbnail).toHaveBeenCalledTimes(2);
    const [, target, source, name, sha256, body] = client.uploadThumbnail.mock.calls[0]!;
    expect(target).toBe("blog");
    expect(assetsPlanned().map((asset) => asset.sha256)).toContain(source);
    expect(name).toMatch(/\.jpg$/);
    expect(sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(new Uint8Array(body)).toEqual(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]));
    expect(client.commit).toHaveBeenCalled();
  });

  it("publishes without a thumbnail it could not make, or one too large to send", async () => {
    const vault = fakeVault({
      notes: [
        {
          path: "Blog/Erste.md",
          content: block("filmstrip", "![](Blog/Bilder/haus.jpg)", "![](Blog/Bilder/garten.jpg)"),
          frontmatter: published
        }
      ],
      binaries: [photo, other]
    });
    planAskingThumbnails();
    client.resize
      .mockRejectedValueOnce(new Error("image failed to load"))
      .mockResolvedValueOnce({ bytes: new Uint8Array(300_000), mimeType: "image/jpeg" });

    await controller(vault).commands.publish();
    await runEnded();

    expect(client.uploadThumbnail).not.toHaveBeenCalled();
    expect(client.commit).toHaveBeenCalled();
    expect(Notice.shown.some((message) => /published —/.test(message))).toBe(true);
  });

  it("decodes one photograph at a time", async () => {
    const vault = fakeVault({
      notes: [
        {
          path: "Blog/Erste.md",
          content: block("filmstrip", "![](Blog/Bilder/haus.jpg)", "![](Blog/Bilder/garten.jpg)"),
          frontmatter: published
        }
      ],
      binaries: [photo, other]
    });
    planAskingThumbnails();
    let running = 0;
    let most = 0;
    client.resize.mockImplementation(async () => {
      running += 1;
      most = Math.max(most, running);
      await new Promise((resolve) => setTimeout(resolve, 5));
      running -= 1;
      return { bytes: new Uint8Array([0xff, 0xd8, 0xff, 1]), mimeType: "image/jpeg" };
    });

    await controller(vault).commands.publish();
    await runEnded();
    expect(most).toBe(1);
  });
});

describe("header tags", () => {
  it("sends the header tags, and for each note only the ones it carries", async () => {
    const vault = fakeVault({
      notes: [
        {
          path: "Blog/Erste.md",
          content: "# Erste",
          frontmatter: { ...published, tags: ["Projekt/Alpha", "privat"] }
        },
        { path: "Blog/Zweite.md", content: "# Zweite", frontmatter: published }
      ]
    });

    await controller(vault, {
      publishAccounts: [{ ...account, headerTags: ["essay", "projekt"] }]
    }).commands.preview();

    const index = plannedIndex();
    expect(index.headerTags).toEqual(["essay", "projekt"]);
    const byPath = Object.fromEntries(
      index.notes.map((note: { sourcePath: string; tags?: string[] }) => [
        note.sourcePath,
        note.tags
      ])
    );
    // A note's own tags stay in the vault: "privat" never travels.
    expect(byPath).toEqual({ "Blog/Erste.md": ["projekt"], "Blog/Zweite.md": undefined });
  });

  it("sends no header tags when the connection sets none", async () => {
    const vault = fakeVault({
      notes: [
        {
          path: "Blog/Erste.md",
          content: "# Erste",
          frontmatter: { ...published, tags: ["essay"] }
        }
      ]
    });
    await controller(vault).commands.preview();
    expect(plannedIndex().headerTags).toBeUndefined();
    expect(plannedIndex().notes[0].tags).toBeUndefined();
  });
});

describe("canvases drawn for the site", () => {
  const canvasNote = ["# Plan", "", "```vizardry", "type: swot", "```", "", "after"].join("\n");
  const vault = () =>
    fakeVault({
      notes: [{ path: "Blog/Plan.md", content: canvasNote, frontmatter: published }]
    });
  const png = (byte: number) => new Uint8Array([0x89, 0x50, 0x4e, 0x47, byte]);

  // A bridge that has nothing yet: it asks for every source and every asset.
  const askForEverything = () =>
    client.plan.mockImplementation(
      async (
        _bridge: unknown,
        _target: unknown,
        index: {
          notes: { sourcePath: string; sha256: string }[];
          assets: { sourcePath: string; sha256: string }[];
        }
      ) => ({
        target: "blog",
        baseUrl: "https://blog.example.com",
        uploadSources: index.notes.map(({ sourcePath, sha256 }) => ({ sourcePath, sha256 })),
        uploadAssets: index.assets.map(({ sourcePath, sha256 }) => ({ sourcePath, sha256 })),
        willDelete: [],
        unchangedSources: 0,
        notes: index.notes.length
      })
    );

  function uploadedSource(): string {
    const content = client.uploadSource.mock.calls.at(-1)?.[3] as ArrayBuffer;
    return new TextDecoder().decode(content);
  }

  it("publishes a canvas as the picture drawn of it, and leaves the note alone", async () => {
    askForEverything();
    capture.capture.mockResolvedValue({ pictures: [png(1)], expected: 1, title: "SWOT [Q3]" });

    const { commands } = controller(vault());
    await commands.publish();
    await runEnded();

    const [asset] = plannedIndex().assets;
    expect(asset.name).toMatch(/^schreibstube-diagram-[0-9a-f]{16}-1\.png$/);
    expect(asset.sourcePath).toBe(asset.name);
    expect(uploadedSource()).toBe(
      ["# Plan", "", `![SWOT (Q3)](${asset.name})`, "", "after"].join("\n")
    );
    // The picture is sent from memory: there is no file in the vault to read.
    expect(client.uploadAsset.mock.calls[0]?.[4]).toEqual(png(1).buffer);
  });

  it("carries every name a page points at when two canvases draw the same picture", async () => {
    askForEverything();
    capture.capture.mockResolvedValue({ pictures: [png(1)], expected: 1, title: "" });
    const twice = fakeVault({
      notes: [
        {
          path: "Blog/Plan.md",
          content: "```vizardry\ntype: swot\n```\n\n```vizardry\ntype: grid\n```",
          frontmatter: published
        }
      ]
    });

    await controller(twice).commands.publish();
    await runEnded();

    const names = plannedIndex().assets.map((asset: { name: string }) => asset.name);
    expect(new Set(names).size).toBe(2);
    expect(uploadedSource()).toContain(`](${names[0]})`);
    expect(uploadedSource()).toContain(`](${names[1]})`);
  });

  it("publishes a canvas it could not draw as its source, and says so", async () => {
    askForEverything();

    const { commands } = controller(vault());
    await commands.publish();
    await runEnded();

    expect(plannedIndex().assets).toEqual([]);
    expect(uploadedSource()).toBe(canvasNote);
    expect(Notice.shown).toContain(
      "Schreibstube: 1 diagram could not be drawn and is published as its source."
    );
  });

  it("keeps a canvas that lost a panel as its source rather than publish it short", async () => {
    capture.capture.mockResolvedValue({ pictures: [png(1)], expected: 2, title: "" });

    await controller(vault()).commands.preview();

    expect(plannedIndex().assets).toEqual([]);
  });

  it("draws an unchanged canvas once per session, not once per publish", async () => {
    capture.capture.mockResolvedValue({ pictures: [png(1)], expected: 1, title: "" });

    const { commands } = controller(vault());
    await commands.preview();
    await commands.preview();

    expect(capture.capture).toHaveBeenCalledTimes(1);
    expect(plannedIndex().assets).toHaveLength(1);
  });

  it("describes a picture whose canvas has no title", async () => {
    askForEverything();
    capture.capture.mockResolvedValue({ pictures: [png(1)], expected: 1, title: "" });

    const { commands } = controller(vault());
    await commands.publish();
    await runEnded();

    expect(uploadedSource()).toContain("![Diagram](schreibstube-diagram-");
  });

  it("publishes a site without canvases without drawing or saying anything about them", async () => {
    const plain = fakeVault({
      notes: [{ path: "Blog/Erste.md", content: "# Erste", frontmatter: published }]
    });

    await controller(plain).commands.preview();

    expect(capture.capture).not.toHaveBeenCalled();
    expect(Notice.shown.some((message) => /diagram/i.test(message))).toBe(false);
  });
});

describe("descriptions written by the model", () => {
  const ai = { llmSecretName: "ai-key" };
  const vault = (frontmatter: Record<string, unknown>) =>
    fakeVault({
      notes: [
        {
          path: "Blog/Erste.md",
          content: "# Erste\n\nÜber das Backen von Brot mit Sauerteig.",
          frontmatter
        }
      ],
      secrets: { "publish-token": "t".repeat(32), "ai-key": "k".repeat(32) }
    });

  /** The note as the bridge was told to build it. */
  const committed = () => client.commit.mock.calls.at(-1)?.[2].notes[0];

  beforeEach(() => {
    llm.send.mockReset();
    llm.send.mockResolvedValue("„Wie man Brot mit Sauerteig bäckt.“");
    // The deadline is the window's timer, as it is in Obsidian.
    vi.stubGlobal("window", globalThis);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("writes one for a note without, publishes it and keeps it in the note", async () => {
    const target = vault({ published: true });
    const { commands } = controller(target, ai);
    await commands.publish();
    await runEnded();

    expect(llm.send).toHaveBeenCalledTimes(1);
    expect(committed().description).toBe("Wie man Brot mit Sauerteig bäckt.");
    await vi.waitFor(() =>
      expect(target.frontmatterOf("Blog/Erste.md")).toMatchObject({
        description: "Wie man Brot mit Sauerteig bäckt.",
        publishedUrl: "https://blog.example.com/erste/"
      })
    );
  });

  it("asks for none for the footer, which has nowhere to show one", async () => {
    const target = vault({ published: true, schreibstubeFooter: true });
    const { commands } = controller(target, ai);
    await commands.publish();
    await runEnded();

    expect(llm.send).not.toHaveBeenCalled();
    expect(committed()).not.toHaveProperty("description");
    await vi.waitFor(() => expect(target.frontmatterOf("Blog/Erste.md").publishedAt).toBeDefined());
    expect(target.frontmatterOf("Blog/Erste.md")).not.toHaveProperty("description");
  });

  it("fills an empty one, and writes it even when the publication is not recorded", async () => {
    const target = vault({ published: true, description: "" });
    const { commands } = controller(target, {
      ...ai,
      publishAccounts: [{ ...account, writeBack: false }]
    });
    await commands.publish();
    await runEnded();

    expect(committed().description).toBe("Wie man Brot mit Sauerteig bäckt.");
    await vi.waitFor(() =>
      expect(target.frontmatterOf("Blog/Erste.md").description).toBe(
        "Wie man Brot mit Sauerteig bäckt."
      )
    );
    expect(target.frontmatterOf("Blog/Erste.md").publishedUrl).toBeUndefined();
  });

  it("never asks for a note whose description holds anything, a single space included", async () => {
    const target = vault({ published: true, description: " " });
    const { commands } = controller(target, ai);
    await commands.publish();
    await runEnded();

    expect(llm.send).not.toHaveBeenCalled();
    expect(committed().description).toBeUndefined();
    expect(target.frontmatterOf("Blog/Erste.md").description).toBe(" ");
  });

  it("publishes without one when the model misses its deadline", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    llm.send.mockImplementation(() => new Promise(() => {}));
    const target = vault({ published: true });
    const { commands } = controller(target, ai);

    const running = commands.publish();
    await vi.waitFor(() => expect(llm.send).toHaveBeenCalled());
    expect(client.commit).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(DESCRIPTION_TIMEOUT_MS);
    await running;
    await runEnded();

    expect(client.commit).toHaveBeenCalled();
    expect(committed().description).toBeUndefined();
    expect(Notice.shown.join(" ")).toMatch(/1 note was published without a description/);
    expect(target.frontmatterOf("Blog/Erste.md").description).toBeUndefined();
  });

  it("publishes without one when the model fails", async () => {
    llm.send.mockRejectedValue(new Error("Anthropic: 529 overloaded"));
    const target = vault({ published: true });
    const { commands } = controller(target, ai);
    await commands.publish();
    await runEnded();

    expect(committed().description).toBeUndefined();
    expect(Notice.shown.join(" ")).toMatch(/1 note was published without a description/);
  });

  it("asks nothing when the account has it switched off, or a preview is shown", async () => {
    const off = controller(vault({ published: true }), {
      ...ai,
      publishAccounts: [{ ...account, aiDescription: false }]
    });
    await off.commands.publish();
    await runEnded();

    const preview = controller(vault({ published: true }), ai);
    await preview.commands.preview();

    expect(llm.send).not.toHaveBeenCalled();
  });

  it("asks nothing, and says nothing, when no AI key was ever chosen", async () => {
    const { commands } = controller(vault({ published: true }));
    await commands.publish();
    await runEnded();

    expect(llm.send).not.toHaveBeenCalled();
    expect(Notice.shown.join(" ")).not.toMatch(/description/);
  });

  it("says so, and publishes, when the chosen AI key is missing", async () => {
    const { commands } = controller(
      fakeVault({
        notes: [{ path: "Blog/Erste.md", content: "# Erste\n\nText.", frontmatter: published }]
      }),
      ai
    );
    await commands.publish();
    await runEnded();

    expect(llm.send).not.toHaveBeenCalled();
    expect(client.commit).toHaveBeenCalled();
    expect(Notice.shown.join(" ")).toMatch(/published without one/);
  });
});
