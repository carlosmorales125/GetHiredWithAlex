// The full notices the speech models' licences ask Alex to ship with them (About → Open-source
// licenses). MIT asks for its copyright and permission notice; CC BY 4.0 for the credit, a link
// to the licence and a note of changes. GPL-3.0's whole text is a file of its own in the
// renderer (`components/legal/gpl-3.0.txt`). CC0 and public-domain voices ask for nothing.

import type { VoiceModelLicense } from './voice-models';

/** The MIT License's permission notice, word for word (as in OpenAI's Whisper LICENSE). */
export const MIT_PERMISSION =
  'Permission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the "Software"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.';

export const CC_BY_4_0 = 'https://creativecommons.org/licenses/by/4.0/legalcode';

/** The notice a model's licence asks to ship with it, or null when it asks for none. */
export function licenseNotice(license: VoiceModelLicense): string | null {
  if (license.spdx === 'MIT' && license.copyright) {
    return ['MIT License', license.copyright, MIT_PERMISSION].join('\n\n');
  }
  if (license.spdx === 'CC-BY-4.0' && license.attribution) {
    return [
      license.attribution,
      `Licensed under the Creative Commons Attribution 4.0 International License (CC BY 4.0): ${CC_BY_4_0}`,
      'Changes: Alex uses an 8-bit ONNX version of the voice, made for sherpa-onnx (https://github.com/k2-fsa/sherpa-onnx).',
    ].join('\n\n');
  }
  return null;
}
