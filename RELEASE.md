# SmartZoom-Gesture 1.1.1

This patch renames the extension to SmartZoom-Gesture and sets the Android minimum to 142 for data declaration compatibility. Desktop Firefox still requires version 140 or later. Gesture handling is unchanged.

## Firefox Add-ons listing

**Name** — SmartZoom-Gesture

**Summary** — Smart zoom for photos, videos and page sections. Double middle-click or use two three-finger taps on a compatible touchpad.

**Description**

Point at a photo, video or page section and double middle-click to fit it to the window. Repeat or press Escape to restore the page. SmartZoom-Gesture keeps the existing video player in place.

If your touchpad sends middle-clicks with three fingers, tap twice with three fingers. You can adjust timing, spacing and motion. Blocking middle-click navigation on links is enabled by default. Hold Ctrl while middle-clicking to pass the gesture through to the browser.

SmartZoom-Gesture processes gestures on your device and saves only preferences locally. Some embedded videos, browser controls and restricted pages may not support zoom.

## Submission notes

Choose desktop Firefox and public distribution on addons.mozilla.org. Use the extension ZIP with manifest.json at its root. The source is readable and runs directly without a build step. The only stored values are local preferences. No data is transmitted. For subsequent releases increment the manifest version and retain the extension ID.

## Manual checks for reviewers

1. Double middle-click a linked image. Confirm that it grows without opening a new tab. Press Escape.
2. Double middle-click a playing web video away from the controls. Check playback and repeat to restore.
3. Zoom a fixed navigation row and check the backing color. Restore and check normal scrolling.
4. Disable link blocking and middle-click a link once. Verify normal browser behavior, then enable blocking again.
5. With autoscroll enabled, Ctrl + middle-click blank scrollable page content. SmartZoom-Gesture should leave the event alone.
