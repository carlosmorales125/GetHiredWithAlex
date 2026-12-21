import type about from '../renderer/src/locales/en/about.json';
import type applications from '../renderer/src/locales/en/applications.json';
import type callback from '../renderer/src/locales/en/callback.json';
import type common from '../renderer/src/locales/en/common.json';
import type documents from '../renderer/src/locales/en/documents.json';
import type history from '../renderer/src/locales/en/history.json';
import type home from '../renderer/src/locales/en/home.json';
import type legal from '../renderer/src/locales/en/legal.json';
import type jobs from '../renderer/src/locales/en/jobs.json';
import type letters from '../renderer/src/locales/en/letters.json';
import type personal from '../renderer/src/locales/en/personal.json';
import type onboarding from '../renderer/src/locales/en/onboarding.json';
import type resumes from '../renderer/src/locales/en/resumes.json';
import type menu from '../renderer/src/locales/en/menu.json';
import type notifications from '../renderer/src/locales/en/notifications.json';
import type settings from '../renderer/src/locales/en/settings.json';
import type voice from '../renderer/src/locales/en/voice.json';

// Makes t() accept only keys that exist in English.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: {
      about: typeof about;
      applications: typeof applications;
      callback: typeof callback;
      common: typeof common;
      documents: typeof documents;
      history: typeof history;
      home: typeof home;
      jobs: typeof jobs;
      legal: typeof legal;
      letters: typeof letters;
      onboarding: typeof onboarding;
      personal: typeof personal;
      resumes: typeof resumes;
      menu: typeof menu;
      notifications: typeof notifications;
      settings: typeof settings;
      voice: typeof voice;
    };
  }
}
