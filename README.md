# TMU D2L Dark Mode

Dark mode on the Toronto Metropolitan University Brightspace/D2L page.

## Description
This is a Chrome Extension that provides a dark theme for the TMU (Toronto Metropolitan University) D2L/Brightspace learning platform (`courses.torontomu.ca`). It uses [Dark Reader](https://darkreader.org/) under the hood to dynamically generate a clean and consistent dark mode, combined with custom CSS overrides tailored specifically for the TMU D2L interface.

## Features
- **Automatic Dark Mode:** Turns the D2L interface dark automatically when visiting the site.
- **Manifest V3:** Built using the modern Chrome Extension Manifest V3 standard.
- **Custom Tweaks:** Includes custom style rules (`style.css`) to ensure specific elements of TMU Brightspace render correctly in dark mode.

## Installation (Unpacked)
To load this extension in your browser locally for development or usage:

### Google Chrome / Microsoft Edge / Brave
1. Go to your browser's extension page:
   - Chrome/Brave: `chrome://extensions/`
   - Edge: `edge://extensions/`
2. Toggle on **Developer mode** (usually in the top right or bottom left corner).
3. Click on the **Load unpacked** button.
4. Select the directory containing this project (`TMU-D2L-Dark-Mode`).
5. Ensure the extension is toggled **ON**. Visit `courses.torontomu.ca` to see it in action!

## Project Structure
- `manifest.json`: The core configuration file defining the extension and its permissions.
- `content.js`: The content script that initializes Dark Reader on the specific URLs.
- `style.css`: Contains custom CSS properties aimed to refine the layout for TMU specific elements.
- `darkreader.min.js`: The Dark Reader library used to apply dynamic dark themes.

## Version
Current Version: **2.3**

## Permissions
The extension requests the following permissions to function:
- **Host Permission (`https://courses.torontomu.ca/*`)**: Required to inject the dark mode script and styles only on the official TMU D2L website.
