# Thorium Web

Thorium Web is a web-based reader for EPUB and other digital publications, built using Next.js and modern web technologies. It is designed to provide a fast, responsive, and accessible reading experience.

![Thorium Web in a browser with settings and table of contents panels open. Default settings such as font-size, font-family, and themes are visible in the overflowing settings panel. In table of contents, the current entry is indicated, and its parent entry is expanded.](./thorium-web.png)

## Features

- Supports EPUB (reflowable and fixed layout), Web Publications, Divina (comics) and audiobooks
- Read aloud with text-to-speech, highlighting the sentence and word being read
- Fast and responsive rendering of publications using Next.js
- Accessible design for readers with disabilities
- Customizable reading experience with themes, adjustable font sizes, line heights, word- and letter-spacing, etc.

## Getting Started

There are two ways to get started with Thorium Web:

- Using the Next.JS App as is
- Using the Thorium Web package in your own project

You can take a look at the [Implementers’ Guide](./docs/ImplementersGuide.md) for more details.

### Using the Next.JS App as is

To get started with Thorium Web, follow these steps:

- Fork or clone the repository: `git clone https://github.com/edrlab/thorium-web.git`
- Install dependencies: `pnpm install`
- Start the development server: `pnpm dev`
- Open the reader in your web browser: [http://localhost:3000](http://localhost:3000)

The development server will automatically reload the page when you make changes to the code.

### Using the Thorium Web package in your own project

To use Thorium Web in your own project, install the package and its peer dependencies:

```bash
npm install @edrlab/thorium-web "@readium/css@^2.0.5" "@readium/navigator@~2.19.0" "@readium/navigator-html-injectables@~2.11.3" "@readium/shared@~2.11.0" "@reduxjs/toolkit@^2.11.2" "i18next@^26.4.2" "i18next-browser-languagedetector@^8.2.1" "i18next-http-backend@^4.0.2" "motion@^12.34.3" "react@^19.3.0" "react-aria@^3.52.1" "react-aria-components@^1.21.1" "react-dom@^19.3.0" "react-i18next@^17.0.15" "react-modal-sheet@5.2.1" "react-redux@^9.3.0" "react-resizable-panels@^4.13.3" "react-stately@^3.50.0"
```

Then you can import and use the components in your own code:

```tsx
import { StatefulReaderWrapper, ThStoreProvider, usePublication } from "@edrlab/thorium-web/reader";

// usePublication updates the store, so it must be called inside ThStoreProvider
const Reader = ({ manifestUrl }) => {
  const { publication, profile, selfLink, localDataKey, isLoading, error } = usePublication({ url: manifestUrl });

  if (isLoading || error) return null;

  return (
    <StatefulReaderWrapper
      profile={ profile }
      publication={ publication }
      localDataKey={ localDataKey }
      publicationKey={ selfLink }
    />
  );
};

const MyApp = ({ manifestUrl }) => (
  <ThStoreProvider>
    <Reader manifestUrl={ manifestUrl } />
  </ThStoreProvider>
);
```

`StatefulReaderWrapper` renders the same reader as the Next.JS App for the publication’s profile, with your own [plugins, store and preferences](./docs/packages/Reader/ReadMe.md). Or you can use its components to build your own custom reader, see [the packages](./docs/packages/ReadMe.md).

> [!IMPORTANT]
> At this point in time, when using components from `@edrlab/thorium-web/epub`, you have to import the store/lib, hooks and Preferences Provider from the same path, otherwise your custom app will use another instance.

## Customizing

You can customize this project extensively through [Preferences](./src/preferences/defaultPreferences.ts): breakpoints, which and how to display actions, themes provided to users, configuration of the docking system, sizes and offsets of icons, etc.

See [Customization in docs](./docs/customization/Customization.md) for further details.

## Building and Deploying

To build and deploy Thorium Web, run the following commands:

```bash
pnpm build
pnpm run deploy
```

This will create a production-ready build of the reader and deploy it to the specified hosting platform.

This repository is using the following configuration:

- Go-Toolkit on Google Cloud Run
- Thorium Web App on Cloudflare Workers
- Assets e.g. demo EPUBs stored on Google Cloud Storage

To deploy, the following script is run: 

```bash
npx opennextjs-cloudflare build && npx opennextjs-cloudflare deploy
```

It’s running with defaults, which means a commit triggers a build and deploy for the current branch to preview. You can then access the app from a subdomain using this branch name. 

More details in [the @opennextjs/cloudflare repo](https://github.com/opennextjs/opennextjs-cloudflare).

## Known Issues

- Fullscreen is not available on iOS and very limited on iPadOS. We encountered so many issues on iPadOS that it has been disabled for the time being.
- on iPadOS, when the app is requested in its desktop version, some interventions are implemented in Safari to provide users with a “desktop-class experience.” Unfortunately, one of this intervention is impacting the font-size setting, and requires a flag to be toggled in the Preferences API in order to apply a patch. However, this patch may not catch all edge cases.

## Contributing

We welcome contributions to Thorium web! If you're interested in helping out, please fork this repository and submit a pull request with your changes.

The only exception to this rule is localization files, which are managed through a separate process. Please see the [Localization](./docs/Localization.md) documentation for more details.

## License

Thorium Web is licensed under the [BSD-3-Clause license](https://opensource.org/licenses/BSD-3-Clause).

## Acknowledgments

Thorium Web is built using a number of open-source libraries and frameworks, including [Readium](https://readium.org/), [React](https://reactjs.org/), [React Aria](https://react-spectrum.adobe.com/react-aria/index.html), and [Material Symbols and Icons](https://fonts.google.com/icons). We are grateful for the contributions of the developers and maintainers of these projects.