import type about from '../renderer/src/locales/en/about.json';
import type common from '../renderer/src/locales/en/common.json';
import type home from '../renderer/src/locales/en/home.json';
import type menu from '../renderer/src/locales/en/menu.json';

// Makes t() accept only keys that exist in English.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: {
      about: typeof about;
      common: typeof common;
      home: typeof home;
      menu: typeof menu;
    };
  }
}
