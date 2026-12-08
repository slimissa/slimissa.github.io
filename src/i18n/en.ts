// English dictionary. The French one must have exactly the same keys (TypeScript enforces it).
// Numbers never appear as bare digits: {F01} prints fact F01, {F01|words} prints the words and
// carries F01's source for audit mode. Years (20xx) are the only digits allowed (tools/check-i18n.mjs).
export const en = {
  meta: {
    home: {
      title: 'Mohamed Salim Issa, engineering student and Founder of QuantOS (project)',
      desc: 'Engineering student at ENISo. Backend, security and systems work, and QuantOS, verifiable reference data for quantitative finance.',
    },
    notFound: { title: 'Page delisted, Mohamed Salim Issa' },
    root: { title: 'Mohamed Salim Issa' },
  },
  person: {
    name: 'Mohamed Salim Issa',
    jobTitle: 'Engineering student; Founder, QuantOS (project)',
  },
  nav: {
    skip: 'Skip to content',
    main: 'Main',
    home: 'Home',
    work: 'Work',
    quantos: 'QuantOS',
    research: 'Research',
  },
  lang: {
    switch: 'FR',
    aria: 'FR, lire cette page en français',
  },
  theme: {
    toLight: 'Switch to the light theme',
    toDark: 'Switch to the dark theme',
  },
  ticker: {
    aria: 'Ticker: registry versions and test counts',
    pause: 'Pause the ticker',
    play: 'Play the ticker',
    today: 'updated today',
    daysAgo: 'updated {n} days ago',
    oneDayAgo: 'updated yesterday',
    since: 'since {date}',
    pending: 'release pending',
    tests: '{n} tests',
    exchanges: '{F24} exchanges',
    research: 'research',
    newThisWeek: 'new this week',
  },
  contact: {
    title: "Let's talk.",
    lead: 'An internship, a collaboration or a question about my work: email is the fastest way.',
    email: 'Email me',
    copy: 'Copy the address',
    copied: 'Address copied',
    copyFailed: 'Copy failed. Select the address and copy it by hand.',
    linkedin: 'LinkedIn',
    github: 'GitHub',
  },
  footer: {
    dataAsOf: 'Data as of {date}',
    dataStale: 'Live data unavailable at build time; showing the versions saved on {date}.',
    audit: 'Audit mode',
    auditHint: 'Press A to show the source of every number.',
    auditOn: 'Audit mode on: every number shows its source.',
    auditOff: 'Audit mode off.',
    built: 'Built with Astro. No trackers, no cookies.',
    copyright: '© {year} Mohamed Salim Issa',
  },
  mail: {
    home: 'Hello from your website',
  },
  home: {
    hero: {
      role: 'Engineering student, Embedded Telecommunications Engineering, ENISo.',
      founder: 'Founder, QuantOS (project).',
      tagline: 'Lookahead bias should be a compile error.',
      photoAlt: 'Mohamed Salim Issa speaking at an ACM ENISo event',
    },
    card: {
      label: 'Where to go next',
      workTitle: 'Work',
      workLine: '{F01|Two internships} in 2026, at BNA and Move2Cloud. Seeking a final-year internship (PFE).',
      workCta: 'See my work',
      quantosTitle: 'QuantOS',
      quantosLine: '{F20|Six public registries}, {F24} exchanges, one release discipline.',
      quantosCta: 'Explore QuantOS',
      researchTitle: 'Research',
      researchLine: 'CAGOULE, a hybrid algebraic cryptosystem. Manuscript in preparation.',
      researchCta: 'Read about CAGOULE',
      soon: 'Opening soon',
    },
    board: {
      title: 'Live versions',
      lead: 'The current release of each registry, read from GitHub every time the site is built.',
      colRegistry: 'Registry',
      colVersion: 'Version',
      colSince: 'Since',
      colUpdated: 'Last update',
      unreleased: 'Release pending',
      flipAgain: 'Flip again',
      latest: 'Latest releases',
      upKey: '▲ marks a new version in the last {days} days.',
    },
  },
  err: {
    code: 'ERR 404 · PAGE DELISTED',
    body: "This page isn't listed. It may have moved, or the link is wrong.",
    home: 'Back to the home page',
  },
  root: {
    choose: 'Choose a language',
  },
} as const;

type Widen<T> = { -readonly [K in keyof T]: T[K] extends string ? string : Widen<T[K]> };
export type Dict = Widen<typeof en>;
