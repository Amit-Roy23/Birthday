# Birthday

A one-page birthday surprise. She makes a cake over three nights, and it comes alive at midnight on her birthday.

| Opens (12:00 AM, her phone's time) | What happens |
| --- | --- |
| Before 31 December | A countdown, a box with Crumb living in it, and four hidden secrets that earn a voucher |
| 31 December | She mixes and bakes the cake |
| 1 January | She picks the icing and throws sprinkles on it |
| 2 January | She hides a wish inside; the last 10 seconds before midnight fill the screen |
| 3 January, and after | She lights the candles, blows them out, and gets her wish back |

## The surprises under the cake

| Opens (her phone's time) | What it is |
| --- | --- |
| 1 January, 12 AM | **Happy New Year**: a ten second countdown, she pushes the 6 out of 2026, then fireworks, her name in the sky and five wish lanterns |
| 1 January, 12 AM | **How we met**: a request to join her world. Decline runs away, Accept reveals the Genshin photos |
| 1 January, 12 AM | **The height case**: she shrinks him, he springs back taller, and Crumb brings a photo as evidence |
| 2 January, 12 AM | **A thousand kilometres**: she drags the train from West Bengal to Jhansi, video calls connect on the way |
| 2 January, 10 PM | **Three boxes**: she may "choose one", cannot, and gets all three. Each opens with a riddle |
| 3 January, 12 AM | **Cover girl**: three camera flashes reveal the magazine cover, then one pick-up line |
| 3 January, 12 AM | **What I see**: he tries to answer her questions while looking at his favourite photo |
| 3 January, 12 AM | **Join the stars**: she joins blinking stars into a heart with both names in it |
| 3 January, 12 AM | **Every little us**: every photo on one string of lights. Each gift joins it only after its riddle is solved |

The surprises are a shelf of tulips in pots. Each one sleeps until its time, then blooms. Anything she reveals stays revealed.

Riddle answers: 1 `ring`, 2 `tulip` (or "two lips"), 3 `snacks` (or cookies, brownie, nuts, chocolate). Capitals and small spelling mistakes are fine.
Each box has one hint: it shows one letter of the word, never the first, and it cannot be used twice.
Times, words, riddles, hints and accepted answers are all in `CONFIG` in `index.html`. `story.js` and `story.css` hold how the surprises work and look. Photos are in `photos/`.

The photos of people are stored locked (`.lock`, AES-GCM), because this repository is public. They open only through the secret link, `https://<the page>/#love-<key>`, once per browser. The key is not in this repository, so keep the link safe: without it the photos have to be locked again with a new key.

If she misses a night, it waits for her. Her progress is saved in her own browser.

## Personalise

Open `index.html` and edit the `CONFIG` block at the top: names, notes, candles, riddles, photos.

## Preview any night

Add one of these to the end of the page address: `#peek-before`, `#peek-1`, `#peek-2`, `#peek-3`, `#peek-newyear` (12 seconds before the New Year), `#peek-10pm` (12 seconds before the boxes open), `#peek-gifts`, `#peek-hour`, `#peek-midnight`, `#peek-birthday`.
Previews remember which surprises you opened, apart from her real progress. `#reset` clears both.
Send her the address **without** a `#peek` ending.

## Reset

Open the page with `#reset` at the end to clear the progress saved in that browser. It only affects that device. Never send her that link.
