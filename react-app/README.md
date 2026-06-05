# NBA Finals Matchup App

## Created by: Adam Pajak

---

## What This App Does

The NBA Finals Matchup App is an interactive scouting and forecasting dashboard designed for basketball fans analyzing the championship teams. It dynamically pulls live team data and active rosters from an external Google Sheets database using a seamless JSONP architecture. 

Users can toggle views between the competing finalists, inspect deep individual player metrics (Points, Rebounds, and Assists per game), bookmark their favorite impact players, and lock in a multi-game series outcome prediction.

---

## How to Use It

1. **Switch Team Views:**
   - Tap either team's button in the **Select Active View** control panel to instantly load and display that team's full roster.

2. **Predict the Series Champion:**
   - Click the dropdown inside the **Predict Trophy Winner** card.
   - Choose a team and their exact series outcome (ranging from a 4-0 Sweep up to an intense 7-game series victory).
   - See your selection instantly highlighted on the large **Championship Pick** headline banner. Click **Reset Pick** if you want to change it.

3. **Bookmark Favorite Players:**
   - Click the **Star icon** on any individual player's card to add them to your personalized "Star Favorites" watch list at the bottom of the page.
   - Click the star again, or use the **Remove** button in the favorites tray, to clear them from your list.

---

## Features

- **Live Database Integration:** Real-time data pulling directly via custom Google Apps Script APIs.
- **Dynamic Series Prediction Center:** Sophisticated dropdown and high-impact billboard tracking 4, 5, 6, or 7-game winner forecasts.
- **Dynamic Star Favorites System:** State-tracked array that duplicates full player stat records to a separate, persistent bookmark tray.
- **Comprehensive Analytics Cards:** Modern, readable UI highlighting Points Per Game (PPG), Rebounds Per Game (RPG), and Assists Per Game (APG).
- **Responsive Dark-Mode Interface:** Styled completely using premium Tailwind CSS gradients, glassmorphism card backgrounds, and adaptive mobile-friendly grid layouts.

---

## React Concepts Used

- `useState` for managing remote data arrays, structural load indicators, runtime exceptions, active UI tab indices, series forecasts, and deep player object bookmark arrays.
- `useEffect` paired with rigorous cleanup routines to safely append script elements to the DOM, avoiding memory leaks on asynchronous data handshakes.
- Array `.map()` methods parsing multi-layered nested API nodes down into structured child data components.
- Short-circuit conditional rendering (`&&`) and ternary operators (`? :`) executing fallbacks for loading frames, missing parameters, error screens, and empty bookmark states.

---

## Stretch Goals (Completed)

- [x] Implemented case-insensitive property matching fallback hooks for flexible, resilient external spreadsheet column headers (`ppg` vs `pts`).
- [x] Advanced prediction center accommodating expanded 5 and 6 game series forecasts alongside sweeps and 7-game outcomes.
- [x] Full-object retention state array saving comprehensive player profiles to a dedicated persistent dashboard tray.
- [ ] Connect favorites list to a browser-based `localStorage` memory loop (future optimization).

---

## Reused Code Documentation

- **Asynchronous JSONP External Script Injector Pattern:**  
  Utilized clean DOM element injection methods inspired by [MDN Web Docs](https://developer.mozilla.org/) to handle cross-origin script executions from Google Apps Script macros securely inside React life cycles without encountering restrictive CORS blocks.