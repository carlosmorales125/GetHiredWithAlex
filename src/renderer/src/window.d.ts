import type { AlexApi } from '../../preload';

declare global {
  interface Window {
    api: AlexApi;
  }
}
