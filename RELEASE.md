# SmartZoom-Gesture 1.1.5

ChatGPT zoom now targets the conversation pane when it has room to enlarge the selected item. This keeps the sidebar at its normal scale and avoids searching through earlier messages for videos. Narrow layouts fall back to full-window zoom. Animation timings, permissions and middle-click paste protection remain unchanged.

## ChatGPT checks

1. In a long conversation with the sidebar open, zoom a paragraph. Restore with Escape and confirm the scroll position.
2. Repeat with an image and restore with a second double tap. Verify no text was pasted.
3. Make the conversation pane narrow enough that a paragraph fills it. Check that full-window zoom is still available.

## Paste regression checks

1. Select text and focus a chat editor. Single middle-click inside the editor and on the page outside it. Neither should paste.
2. Double middle-click a message or image. The editor should remain unchanged as the page zooms.
3. With native middle-click paste enabled, hold Ctrl while middle-clicking an editor. Check the browser's normal behavior. Verify Ctrl + V separately.

## Firefox Add-ons listing

**Name** — SmartZoom-Gesture

**Summary** — Smart zoom for photos, videos and page sections. Double middle-click or use two three-finger taps on a compatible touchpad.

**Description**

Point at a photo, video or page section and double middle-click to fit it to the window. Repeat or press Escape to restore the page. SmartZoom-Gesture keeps the existing video player in place.

If your touchpad sends middle-clicks with three fingers, tap twice with three fingers. You can adjust timing, spacing and motion. Ordinary middle-clicks suppress accidental paste and autoscroll. Link blocking is enabled by default. Hold Ctrl while middle-clicking to pass the gesture through to the browser.

SmartZoom-Gesture processes gestures on your device and saves only preferences locally. Some embedded videos, browser controls and restricted pages may not support zoom.

## Submission notes

Choose desktop Firefox and public distribution on addons.mozilla.org. Use the extension ZIP with manifest.json at its root. The source is readable and runs directly without a build step. The only stored values are local preferences. No data is transmitted. For subsequent releases increment the manifest version and retain the extension ID.

## Manual checks for reviewers

1. Double middle-click a linked image. Confirm that it grows without opening a new tab. Press Escape.
2. Double middle-click a playing web video away from the controls. Check playback and repeat to restore.
3. Zoom a fixed navigation row and check the backing color. Restore and check normal scrolling.
4. Disable link blocking and middle-click a link once. Verify normal browser behavior, then enable blocking again.
5. With autoscroll enabled, Ctrl + middle-click blank scrollable page content. SmartZoom-Gesture should leave the event alone.
