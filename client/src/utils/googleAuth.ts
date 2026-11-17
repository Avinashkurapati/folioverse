/**
 * Google Identity Services (GIS) / One-Tap Lifecycle Utilities
 * Ensures Google One Tap prompt (#credential_picker_container) is cleanly
 * dismissed and never displayed once a user has logged in or signed up.
 */

export const dismissGoogleOneTap = (): void => {
  if (typeof window === 'undefined') return;

  // 1. Google's official GIS SDK cancellation API
  try {
    const google = (window as any).google;
    if (google?.accounts?.id) {
      google.accounts.id.cancel();
      google.accounts.id.disableAutoSelect();
    }
  } catch (err) {
    console.debug('[GIS] SDK cancel error:', err);
  }

  // 2. Direct DOM sweep of Google One Tap prompt containers and iframes
  try {
    const targetIds = [
      'credential_picker_container',
      'credential_picker_iframe',
      'g_id_onload',
    ];
    targetIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });

    // Remove any floating Google One Tap prompt iframes created at body level
    const floatingGisFrames = document.querySelectorAll('iframe[src*="accounts.google.com/gsi"]');
    floatingGisFrames.forEach((frame) => {
      // Preserve inline button iframes inside the modal (tagged with data-gis-button="true")
      if (!frame.closest('[data-gis-button="true"]')) {
        const parent = frame.parentElement;
        if (parent && parent !== document.body && !parent.closest('#root')) {
          parent.remove();
        } else {
          frame.remove();
        }
      }
    });
  } catch (err) {
    console.debug('[GIS] DOM cleanup error:', err);
  }
};
