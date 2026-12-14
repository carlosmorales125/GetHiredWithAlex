import { safeStorage } from 'electron';
import type { Vault } from './secrets-service';

/** Keychain on macOS, DPAPI on Windows, the desktop's keyring on Linux. */
export const electronVault: Vault = {
  async protection() {
    if (!(await safeStorage.isAsyncEncryptionAvailable())) return 'none';
    // Without a keyring, Linux uses a fixed password that anyone can look up.
    const weak =
      process.platform === 'linux' && safeStorage.getSelectedStorageBackend() === 'basic_text';
    return weak ? 'weak' : 'strong';
  },
  encrypt: (text) => safeStorage.encryptStringAsync(text),
  async decrypt(data) {
    const { result, shouldReEncrypt } = await safeStorage.decryptStringAsync(data);
    return { text: result, outdated: shouldReEncrypt };
  },
};
