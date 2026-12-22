export const OPEN_COMMAND_PALETTE_EVENT = 'danshyar:open-search';

/** Opens the global command palette from any header button or client component. */
export function openCommandPalette(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE_EVENT));
}
