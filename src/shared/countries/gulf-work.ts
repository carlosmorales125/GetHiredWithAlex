import { joined } from './southern-africa';

/** A phone or an address abroad: which one is asked, never who the person is. */
export const ABROAD = joined(
  ['Home country'],
  ['phone', 'mobile', 'address', 'contact', 'telephone', 'number', 'tel'],
);
