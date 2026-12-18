# Using the Reader package

The Reader package provides a wrapper component that conditionally renders the appropriate reader based on the publication profile (EPUB, WebPub, Divina, or Audio).

It automatically selects between EPUB, WebPub, Divina, and Audio readers while handling theme management, Redux integration, and accessibility features.

> [!Note]
> Thorium Web's packages are still a work in progress, and will be improved and extended in the future. Any help is appreciated if you'd like a component or a feature, or simply make it easier to use, and want to help.

## Installation

Thorium Web relies on peer dependencies to work. You must install them manually, see [Usage](../ReadMe.md#usage) for the command.

## Reader Component

The Reader Component is the main component of this package. It automatically selects and renders the appropriate reader component based on the publication profile.

You can use it like this:

```tsx
import { StatefulReaderWrapper, ThStoreProvider, usePublication } from "@edrlab/thorium-web/reader";

const PublicationReader = ({ manifestUrl }) => {
  const { publication, profile, selfLink, localDataKey, isLoading, error } = usePublication({
    url: manifestUrl,
    onError: (error) => console.error("Publication loading error:", error)
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <StatefulReaderWrapper
      profile={ profile }
      publication={ publication }
      localDataKey={ localDataKey }
      publicationKey={ selfLink }
      positionStorage={{
        get: () => getStoredPosition(localDataKey),
        set: (locator) => storePosition(localDataKey, locator)
      }}
    />
  );
};

const App = ({ manifestUrl }) => (
  <ThStoreProvider>
    <PublicationReader manifestUrl={ manifestUrl } />
  </ThStoreProvider>
);
```

`StatefulReaderWrapper` manages `ThPreferencesProvider` (or `ThAudioPreferencesProvider` for audio) and `ThI18nProvider` internally. Do not add them as outer wrappers — only `ThStoreProvider` needs to wrap the component.

The Reader expects the following props:

- `profile`: `"epub" | "webPub" | "audio" | "divina" | undefined | null` — the publication profile to determine which reader to render
- `publication`: `Publication` — the Readium Publication object
- `localDataKey`: `string | null` — a unique key for storing local reading data (bookmarks, positions, etc.)
- `publicationKey`: `string | null` (optional) — the publication’s key for its settings in IndexedDB, e.g. `usePublication`’s `selfLink`
- `positionStorage`: `PositionStorage` (optional) — an interface for persisting reading positions. EPUB and WebPub positions also carry the CSS selector and text of the first element on screen, so listening can start from it
- `settingsStorage`: `SettingsStorage` (optional) — an interface for persisting each publication’s settings, instead of IndexedDB (see [SettingsStorage Interface](#settingsstorage-interface))
- `readAloud`: `ReadAloudConfig` (optional) — factories for read aloud’s Guided Navigation provider and speech engine, and the read-aloud navigator’s configuration, for `"epub"` and `"webPub"` (see [Read Aloud](../../customization/ReadAloud.md#provider-and-engine))
- `listen`: `boolean` (optional) — opens `"epub"` and `"webPub"` publications in read aloud standalone (`StatefulReadAloudStandalone`), which reads them aloud without displaying them, from the stored position. Positions are shared with reading
- `plugins`: `ReaderPlugins` (optional) — per-profile plugin factories (see [Plugins](#plugins))
- `i18n`: `Partial<InitOptions>` (optional) — i18next initialization options forwarded to `ThI18nProvider`. Use this to add extra namespaces, change the backend load path, or pass any other i18next config (see [i18n configuration](#i18n-configuration))
- `resolveCoverUrl`: `(url: string) => string` (optional) — rewrites absolute http(s) cover URLs before they are fetched, e.g. to route them through a CORS proxy. Currently only the audio player fetches covers (see [Cover URLs](#cover-urls))
- `mediaElementSetup`: `AudioMediaElementSetup` (optional, audio only) — called with the playback element before its first `src` is assigned, so you can prepare it for MSE/EME. Loading waits until a returned promise settles
- `audioMseLoaderFactory`: `AudioMseLoaderFactory` (optional, audio only) — when provided, media reaches the playback element through Media Source Extensions: the navigator creates one loader per track with this factory, and the loader does all the fetching. Use it for EME-encrypted audio, which browsers poorly support through `src`
- `preferences`: (optional) — profile-specific preferences to pass to the underlying provider. The shape depends on `profile`:
  - For `"audio"`: `{ initialPreferences?: ThAudioPreferences; adapter?: ThAudioPreferencesAdapter }`
  - For `"epub"` / `"webPub"`: `{ initialPreferences?: ThPreferences; adapter?: ThPreferencesAdapter; readAloud?: { initialPreferences?: ThReadAloudPref; adapter?: ThReadAloudPreferencesAdapter } }`. `readAloud` is passed to `ThReadAloudPreferencesProvider` (see [Read Aloud Preferences](../../customization/ReadAloud.md#read-aloud-preferences))
  - For `"divina"`: `{ initialPreferences?: ThPreferences; adapter?: ThPreferencesAdapter }`

```tsx
import { createAudioPreferences, createPreferences } from "@edrlab/thorium-web/core/preferences";

// Audio
<StatefulReaderWrapper
  profile="audio"
  publication={ publication }
  localDataKey={ localDataKey }
  preferences={{
    initialPreferences: createAudioPreferences({ /* ... */ })
  }}
/>

// EPUB
<StatefulReaderWrapper
  profile="epub"
  publication={ publication }
  localDataKey={ localDataKey }
  preferences={{
    initialPreferences: createPreferences({ /* ... */ })
  }}
/>
```

> [!IMPORTANT]
> Due to the complexity the reader has to handle, it does not currently accept `children`. This also explains why it requires dependencies (Redux, Preferences) and is not directly stylable. We are hopeful these limitations may be removed in the future but it will require some additional effort. If you have any ideas, please let us know. In the meantime, you can build your own reader component if you want to use the other components exported from this package.

It is critical you wrap this component in a `<ThStoreProvider>` for it to work properly. The preferences provider and i18n provider are managed internally by the wrapper.

> [!CAUTION]
> When using `<StatefulReaderWrapper>` and all other components from `@edrlab/thorium-web/reader`, you must use `<ThStoreProvider>` from this same path. Using a store from a different path will result in a separate context that the components cannot access.

### Cover URLs

For audio publications, the player fetches the cover to display it and to generate the player's theme from its colors. External covers must therefore be served with CORS headers, or routed through a proxy with `resolveCoverUrl`:

```tsx
const resolveCoverUrl = (url: string) => `/my-proxy?url=${ encodeURIComponent(url) }`;

<StatefulReaderWrapper
  profile={ profile }
  publication={ publication }
  localDataKey={ localDataKey }
  resolveCoverUrl={ resolveCoverUrl }
/>
```

Only absolute http(s) URLs are passed to the resolver. Relative and `blob:` URLs are used as-is. Without `resolveCoverUrl`, cover URLs are used unchanged.

> [!NOTE]
> Previously, external cover URLs were always rewritten to `/api/proxy?url=…`, a route that only exists in the Thorium Web app. If your integration provides a route at that path, pass a resolver pointing to it to keep using it.

If you use `StatefulPlayer` directly instead of `StatefulReaderWrapper`, provide the resolver with `ThCoverUrlResolverContext`, as described in the [Audio package documentation](../Audio/ReadMe.md#cover-urls).

### i18n configuration

`StatefulReaderWrapper` mounts `ThI18nProvider` internally. Pass an `i18n` prop to forward i18next initialization options — useful when you need extra namespaces for your own translated strings or a custom backend load path.

```tsx
<StatefulReaderWrapper
  profile={ profile }
  publication={ publication }
  localDataKey={ localDataKey }
  i18n={{
    ns: ["thorium-shared", "thorium-web", "my-app"],
    defaultNS: ["my-app", "thorium-web", "thorium-shared"],
    backend: {
      loadPath: "/locales/{{lng}}/{{ns}}.json"
    }
  }}
/>
```

> [!IMPORTANT]
> `initI18n` merges your options with the defaults using a shallow spread, so array fields like `ns` and `defaultNS` are **replaced**, not merged. Always include the built-in namespaces (`"thorium-shared"`, `"thorium-web"`) when extending them.

See the [i18n documentation](../Core/i18n.md) for the full list of available options.

### Plugins

Plugins let you extend the reader UI with custom actions and settings components. Each profile has its own factory so only the relevant code is loaded.

Factories can be async, which allows you to use dynamic imports and avoid loading plugin components until the reader actually mounts.

```tsx
const epubPlugins = async (): Promise<ThPlugin[]> => {
  const { createDefaultPlugin } = await import("@edrlab/thorium-web/reader");
  const { MyActionTrigger } = await import("./actions/MyActionTrigger");
  const { MyActionContainer } = await import("./actions/MyActionContainer");

  return [
    createDefaultPlugin(),
    {
      id: "my-plugin",
      name: "My Plugin",
      version: "1.0.0",
      components: {
        actions: {
          myAction: {
            Trigger: MyActionTrigger,
            Target: MyActionContainer
          }
        }
      }
    }
  ];
};

<StatefulReaderWrapper
  profile="epub"
  publication={ publication }
  localDataKey={ localDataKey }
  plugins={{ epub: epubPlugins }}
/>
```

Besides `actions` and `settings`, `components` accepts `primaryAudioActions` for the audio player’s media bar, and `readAloudActions` for the read-aloud players. Read-aloud actions are Trigger/Target pairs like reader actions, keyed by the `readAloudAction` custom key (see [Read Aloud](../../customization/ReadAloud.md#extending-read-aloud)).

The wrapper will not mount the reader until the factory has resolved, ensuring the plugin registry is initialised with the correct plugins from the start. Only the factory matching the active profile is called — unused factories are never loaded. With `listen`, it is `listen`, for read aloud standalone, whose default plugin is `createReadAloudStandaloneDefaultPlugin`: like the audio player’s, it registers its settings in `actions`, for its header, with the read-aloud actions and the reader’s settings components.

### ReaderPlugins Interface

```typescript
type ThPluginFactory = () => ThPlugin[] | Promise<ThPlugin[]>;

interface ReaderPlugins {
  epub?: ThPluginFactory;
  webPub?: ThPluginFactory;
  audio?: ThPluginFactory;
  divina?: ThPluginFactory;
  listen?: ThPluginFactory; // Read aloud standalone, for EPUB and WebPub
}
```

### PositionStorage Interface

```typescript
interface PositionStorage {
  get: () => Locator | undefined; // Get current reading position
  set: (locator: Locator) => void | Promise<void>; // Set reading position
}
```

### SettingsStorage Interface

Each publication keeps its glocal and local settings in IndexedDB, keyed by `publicationKey`, according to their [storage strategies](../Core/API/Store.md#settings-storage-strategies). On its first opening, a publication starts from the last glocal values set in any publication, and from the defaults of local ones. After that, changes in other publications don’t affect it. Global settings aren’t stored per publication. Where IndexedDB is unavailable, the global settings are used. Without `publicationKey` nor `settingsStorage`, settings are only stored globally.

```typescript
interface SettingsStorage {
  get: () => StoredSettings | undefined | Promise<StoredSettings | undefined>; // Get the publication’s settings
  set: (settings: StoredSettings) => void | Promise<void>; // Set the publication’s settings
}

interface StoredSettings {
  settings?: Partial<SettingsReducerState>;             // EPUB
  webPubSettings?: Partial<WebPubSettingsReducerState>; // WebPub
  divinaSettings?: Partial<DivinaSettingsReducerState>; // Divina
  audioSettings?: Partial<AudioSettingsState>;          // Audio
  readAloudSettings?: Partial<ReadAloudSettingsReducerState>; // EPUB and WebPub
  readAloudPlayer?: Pick<ReadAloudPlayerReducerState, "isActive" | "layout">; // EPUB and WebPub, this publication only
  theme?: ThemeStateObject;                    // EPUB, Divina and Audio, as WebPub has no theme
}
```

Only the reader’s profile settings that aren’t global are stored. The reading theme and verbosity are stored for the publication’s format only, e.g. `theme.fxl` for a fixed-layout EPUB. `readAloudPlayer` is never stored globally: a publication without its own starts with read aloud off. `get` is read once per `publicationKey`, when the reader mounts, which waits for it: a new `publicationKey` remounts the reader with that publication’s settings. The storage object can be created inline: the latest one is used. `set` is called once on the first opening, and after each change, with all the publication’s glocal and local settings.

### Supported Profiles

- **"epub"**: Renders the EPUB StatefulReader with FXL or reflow rendition
- **"webPub"**: Renders the WebPub ExperimentalStatefulReader
- **"divina"**: Renders the [Divina](../Divina/ReadMe.md) StatefulDivinaReader, paged or scrolled
- **"audio"**: Renders the audio StatefulPlayer

### Features

- **Conditional Rendering**: Automatically renders EPUB, WebPub, Divina, or Audio readers based on profile
- **Theme Management**: Initializes the theme system automatically
- **Preferences Management**: Sets up preferences for each profile
- **Redux State Management**: Integrates with Thorium's Redux store for theme, publication, and settings state
- **Accessibility**: Manages breakpoints, color schemes, contrast, and motion preferences
- **Position Storage**: Optional interface for overriding the built-in position persistence

## Hooks

See the [Reader Hooks](./Hooks.md) reference for the full API.
