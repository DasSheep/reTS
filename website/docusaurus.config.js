// @ts-check
// Docusaurus site configuration for the public reTS knowledge base + devblog.
// Static output; host-agnostic. Initial deploy target: GitHub Pages (project site).
const { themes } = require('prism-react-renderer');

const lightCodeTheme = themes.github;
const darkCodeTheme = themes.dracula;

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'reTS',
  tagline: 'Documentation for reTS, the Tiberian Sun and Red Alert 2 engine rebuilt in Rust',
  // Compact reTS wordmark, transparent background. SVG is the primary icon
  // (crisp + scalable); the PNG/ICO fallbacks in headTags/static cover the few
  // browsers without SVG-favicon support. All three are the same transparent
  // compact artwork (regenerated from rets-wordmark-compact.svg).
  favicon: 'img/brand/rets-wordmark-compact.svg',

  // PNG fallback for browsers that don't render SVG favicons; the primary SVG
  // link is emitted from the `favicon` field above, and legacy root
  // /favicon.ico auto-fetch resolves to static/img/favicon.ico.
  headTags: [
    {
      tagName: 'link',
      attributes: {
        rel: 'icon',
        type: 'image/png',
        href: '/img/favicon.png',
      },
    },
  ],

  // Production URL + base path.
  // Custom domain (GitHub Pages, see static/CNAME): serves from the domain
  // root, so baseUrl is '/'. The old project-site form was
  // url 'https://dassheep.github.io' + baseUrl '/reTS/'.
  url: 'https://rets.dassheep.tech',
  baseUrl: '/',

  organizationName: 'DasSheep',
  projectName: 'reTS',
  deploymentBranch: 'gh-pages',
  trailingSlash: false,

  onBrokenLinks: 'throw',

  customFields: {
    // GA4 via the unified Google tag; loaded on consent only.
    googleTag: 'GT-5NXSXLXK',
  },

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },

  themes: [
    // Diagrams-as-code. Mermaid (dagre default; ELK opt-in per-diagram via
    // %%{init: {"flowchart": {"defaultRenderer": "elk"}}}%% for dense graphs).
    '@docusaurus/theme-mermaid',
    // Offline, zero-infra client-side search — indexed at build time (right
    // fit for a static GH-Pages site; no server, unlike Typesense/Algolia).
    // Covers the docs and Engine Reference instances, the devblog, and pages.
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      {
        hashed: true,
        language: ['en'],
        indexDocs: true,
        indexBlog: true,
        indexPages: true,
        docsRouteBasePath: ['docs', 'reference'],
        docsDir: ['docs', 'reference'],
        blogRouteBasePath: 'devblog',
        blogDir: 'blog',
        highlightSearchTermsOnTargetPage: true,
      },
    ],
  ],

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl: 'https://github.com/DasSheep/reTS/tree/main/website/',
        },
        blog: {
          path: 'blog',
          routeBasePath: 'devblog',
          blogTitle: 'reTS Devblog',
          blogDescription: 'News and progress from the reTS engine.',
          blogSidebarTitle: 'Recent posts',
          showReadingTime: true,
          editUrl: 'https://github.com/DasSheep/reTS/tree/main/website/',
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
        // Analytics: no preset gtag. src/theme/Root.js loads the Google tag
        // (customFields.googleTag) only after the visitor accepts; nothing is
        // loaded or stored before that. One tag only (the old GTM container
        // double-counted the same GA4 property and is gone).
        // SVG-as-React-component support (@docusaurus/plugin-svgr) is already
        // bundled and active via preset-classic since Docusaurus 3.6 — no
        // separate plugins[] entry needed (adding one would double-register).
      }),
    ],
  ],

  plugins: [
    // Engine Reference: how the engine behaves, checked against the current
    // reTS engine code (re-verified 2026-12-14).
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'reference',
        path: 'reference',
        routeBasePath: 'reference',
        sidebarPath: require.resolve('./sidebarsReference.js'),
      },
    ],
    // Responsive/lazy images: wrap with <Image> from '@theme/IdealImage'.
    // Inert for plain markdown images; active in production builds only.
    '@docusaurus/plugin-ideal-image',
    // "Copy page (as markdown)" button — lets readers hand a page straight to
    // an LLM. Auto-placed in the ToC rail (falls back to article top).
    'docusaurus-plugin-copy-page-button',
    // Emits /llms.txt (+ per-page markdown) so LLMs can crawl the docs.
    // NOTE: the maintained @signalwire fork — din0s/docusaurus-plugin-llms-txt
    // is a stale Dec-2024 build predating the Docusaurus 3.x plugin API.
    [
      '@signalwire/docusaurus-plugin-llms-txt',
      {
        siteTitle: 'reTS documentation',
        siteDescription:
          'reTS is a standalone Rust engine for Tiberian Sun, Firestorm, Red Alert 2 and Yuri\'s Revenge that runs the original games from the player\'s own game data and matches them exactly. This index lists the developer documentation, the Engine Reference (exact engine behaviour per game) and project status. Every page is also available as markdown by adding .md to its URL; machine-readable status is at /status.json.',
        depth: 2,
        content: {
          includeBlog: true,
          includePages: true,
          includeGeneratedIndex: false,
          enableLlmsFullTxt: true,
          excludeRoutes: [
            '/search',
            '/devblog/tags/**',
            '/devblog/page/**',
            '/devblog/archive',
            '/devblog/authors',
            '/docs/category/**',
            // Archived July 2026 posts describe the earlier approach; keep
            // them out of the agent index so they are not read as current.
            '/devblog/damage-is-a-pipeline',
            '/devblog/welcome',
            '/devblog/canbuild-is-not-a-boolean',
            '/devblog/time-and-chance',
            '/devblog/engine-foundations',
            '/devblog/engine-seams',
            '/devblog/before-the-first-tank-moves',
            '/devblog/a-bridge-over-water',
          ],
        },
        includeOrder: [
          '/docs/**',
          '/reference/**',
          '/status',
          '/roadmap',
          '/faq',
          '/devblog/**',
        ],
      },
    ],
    // Machine-readable status for tools and LLM agents: /status.json is the
    // same data the status page renders (src/data/status.json).
    function statusJson() {
      return {
        name: 'status-json',
        async postBuild({ outDir }) {
          const fs = require('fs');
          const path = require('path');
          fs.copyFileSync(
            path.join(__dirname, 'src/data/status.json'),
            path.join(outDir, 'status.json'),
          );
        },
      };
    },
    // Offline/installable PWA. Service worker + manifest; offline mode
    // activates per the strategies below (standalone/queryString/mobile).
    [
      '@docusaurus/plugin-pwa',
      {
        offlineModeActivationStrategies: ['appInstalled', 'standalone', 'queryString'],
        pwaHead: [
          { tagName: 'link', rel: 'manifest', href: '/manifest.json' },
          { tagName: 'meta', name: 'theme-color', content: '#17181c' },
          { tagName: 'link', rel: 'apple-touch-icon', href: '/img/pwa-icon-192.png' },
          { tagName: 'meta', name: 'apple-mobile-web-app-capable', content: 'yes' },
          {
            tagName: 'meta',
            name: 'apple-mobile-web-app-status-bar-style',
            content: 'black-translucent',
          },
        ],
      },
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/social-card.png',
      mermaid: {
        theme: { light: 'neutral', dark: 'dark' },
      },
      colorMode: {
        defaultMode: 'dark',
        respectPrefersColorScheme: true,
      },
      navbar: {
        title: 'reTS',
        logo: {
          alt: 'reTS logo',
          src: 'img/brand/rets-wordmark-compact.svg',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'docsSidebar',
            position: 'left',
            label: 'Docs',
          },
          { to: '/reference/intro', label: 'Engine Reference', position: 'left' },
          { to: '/status', label: 'Status', position: 'left' },
          { to: '/roadmap', label: 'Roadmap', position: 'left' },
          { to: '/devblog', label: 'Devblog', position: 'left' },
          { to: '/faq', label: 'FAQ', position: 'right' },
          {
            href: 'https://github.com/DasSheep/reTS',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Project',
            items: [
              { label: 'Status', to: '/status' },
              { label: 'Roadmap', to: '/roadmap' },
              { label: 'FAQ', to: '/faq' },
              { label: 'Devblog', to: '/devblog' },
            ],
          },
          {
            title: 'Docs',
            items: [
              { label: 'Introduction', to: '/docs/intro' },
              { label: 'Build from source', to: '/docs/guides/build-from-source' },
              { label: 'Architecture', to: '/docs/architecture/overview' },
              { label: 'Engine Reference', to: '/reference/intro' },
              { label: 'For AI agents', to: '/docs/ai/using-these-docs' },
              { label: 'llms.txt', href: 'https://rets.dassheep.tech/llms.txt' },
            ],
          },
          {
            title: 'About',
            items: [
              { label: 'Credits', to: '/credits' },
              { label: 'Legal notice', to: '/legal' },
              { label: 'GitHub', href: 'https://github.com/DasSheep/reTS' },
            ],
          },
        ],
        copyright: `Tiberian Sun, Firestorm, Red Alert 2 and Yuri's Revenge were created by <a href="/credits">Westwood Studios</a>. reTS is an independent fan project, not affiliated with or endorsed by Electronic Arts, which owns the Command & Conquer trademarks. reTS ships no game assets.`,
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
        additionalLanguages: ['lua', 'toml', 'rust', 'ini', 'bash'],
      },
    }),
};

module.exports = config;
