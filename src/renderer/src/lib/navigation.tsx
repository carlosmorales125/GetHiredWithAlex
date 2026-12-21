import { createContext, use } from 'react';

import type { ScreenName } from '@shared/screen-context';

export type { ScreenName };
export interface Place {
  screen: ScreenName;
  /** The resume that is open for editing. */
  resume?: string;
  /** The job that is open for editing. */
  job?: string;
  /** The application that is open. */
  application?: string;
  /** The page of Your details that is open. */
  page?: string;
}

export const NavigateContext = createContext<(place: Place) => void>(() => {});
export const useNavigate = () => use(NavigateContext);
