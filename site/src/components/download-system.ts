/**
 * Highlights the download for the visitor's system. Every download stays listed. Browsers don't
 * say which kind of Mac they run on, so both Mac files are marked.
 */
export function systemPlatforms(userAgent: string, platform: string): string[] {
  const text = `${platform} ${userAgent}`;
  if (/Win/i.test(text)) return ['windows'];
  if (/iPhone|iPad|Android/i.test(text)) return [];
  if (/Mac/i.test(text)) return ['macArm', 'macIntel'];
  if (/Linux|X11/i.test(text)) return ['deb', 'appImage'];
  return [];
}

export function markYourSystem(): void {
  const navigatorData = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platforms = systemPlatforms(
    navigator.userAgent,
    navigatorData.userAgentData?.platform ?? navigator.platform,
  );
  for (const item of document.querySelectorAll<HTMLElement>('[data-downloads] [data-platform]')) {
    if (!platforms.includes(item.dataset.platform ?? '')) continue;
    item.classList.add('recommended');
    item.querySelector<HTMLElement>('.for-you')?.removeAttribute('hidden');
  }
}
