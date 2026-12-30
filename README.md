# SmartZoom-Gesture

<img width="128" height="128" alt="SmartZoom-Gesture-128" src="https://github.com/user-attachments/assets/3d25122e-613a-41eb-bea1-896c8698543c" />

Smart zoom for photos, videos and page sections in desktop Firefox and LibreWolf.

Point at a video and double middle-click. The player grows to fit the window while the same video keeps playing. Repeat the gesture or press **Esc** to return.

On a touchpad that maps a three-finger tap to a middle click, tap twice with three fingers. Lift all three fingers between taps.

## Controls

| Gesture | Action |
| --- | --- |
| Double middle-click | Zoom or restore |
| Esc | Restore |
| Single middle-click | Block paste and autoscroll. Link opening is blocked by default. |
| Ctrl + middle-click | Pass the gesture through to the browser or site |
| Ctrl + left-click | Open a link in a new tab on Linux and Windows |

Hold Ctrl through the entire tap for native middle-click behavior. Firefox decides what happens based on the target and browser preferences. In a text box it may paste the selection as a quotation. Use Ctrl + V for ordinary clipboard paste. The extension never reads your clipboard or changes browser preferences.

Open the toolbar menu to adjust timing (400 ms by default), padding and animation. Link blocking is on by default for both touchpads and physical mice. Turn it off to restore ordinary middle-click link navigation. The first tap on a link may then open a tab before zoom begins.

## Try it locally

1. Download and extract the repository, or clone it.
2. In Firefox 140 or newer, open `about:debugging#/runtime/this-firefox`.
3. Choose **Load Temporary Add-on** and select `extension/manifest.json`.
4. Refresh already open pages. Temporary installation ends on browser restart.

## Scope and privacy

The script runs on ordinary HTTP and HTTPS pages and their matching frames. Each frame zooms within its own boundaries. Browser pages, protected sites, native video controls and some custom players may intercept gestures. Already large elements may have no room to grow. Zoom is capped at 6×.

SmartZoom-Gesture stores preferences locally. It sends no data, makes no network requests and has no background process. See [Privacy](PRIVACY.md).

## Development

The extension uses plain JavaScript, HTML, CSS and SVG. No compilation is required. Run the following from the repository root with Mozilla web-ext installed.

```sh
web-ext lint --source-dir extension
web-ext build --source-dir extension
```

See [Release notes and manual checks](RELEASE.md). Licensed under [MIT](LICENSE).
