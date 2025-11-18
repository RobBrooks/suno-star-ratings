Here is a clean, polished README.md you can drop straight into the project folder or GitHub.
It’s written for normal users (no coding knowledge needed), with clear installation steps.

⸻

Suno Star Ratings

A simple Chrome extension that adds ⭐ star ratings to your Suno songs on the web.

This extension lets you personally rate your Suno tracks (1–5 stars) directly inside the Create page and the Library page. Ratings persist locally in your browser profile (and sync across devices if you use Chrome Sync).
Nothing is uploaded anywhere.

⸻

✨ Features
	•	Adds clickable 1–5 star ratings to each song row
	•	Stars appear next to the version badge (v5, v6, etc.)
	•	Ratings are stored per actual song, using the song’s artwork UUID
	•	Works on:
	•	https://suno.com/create
	•	https://suno.com/me → Library → Songs
	•	Uses Chrome’s built-in storage, no external servers
	•	Easy to install, easy to remove

⸻

📦 Installation (Chrome / Brave / Edge)
	1.	Download or clone this folder:

SunoStarRatings/
  ├─ manifest.json
  ├─ content.js
  └─ README.md


	2.	Open Chrome and go to:

chrome://extensions


	3.	In the top-right, enable:
Developer mode
	4.	Click:
Load unpacked
	5.	Select the SunoStarRatings folder.
	6.	Go to Suno:
	•	https://suno.com/create
	•	or https://suno.com/me → Library
	7.	Refresh the page (Ctrl+R / ⌘R).

You should now see stars next to each song’s version badge:

Execution Style    v5 ★★★★☆

Click the stars to set a rating. Refresh the page — the ratings will stay.

⸻

🗂 How it works
	•	Each song row on Suno includes an artwork image like:

https://cdn2.suno.ai/image_large_cf065102-b00f-4e23-aaf3-e226523a7bdf.jpeg


	•	The extension extracts the UUID:

cf065102-b00f-4e23-aaf3-e226523a7bdf

and uses it as a stable, per-song ID.

	•	Ratings are stored in:

chrome.storage.sync

under the key:

suno_ratings_v3



This means:
	•	Each song has its own rating
	•	Sorting or pagination won’t scramble them
	•	Ratings travel with your Chrome profile (if you use sync)

⸻

🔄 Updating the extension

If you change content.js or manifest.json:
	1.	Go to chrome://extensions
	2.	Click Reload (circular arrow) on Suno Star Ratings
	3.	Refresh your Suno tabs

⸻

❌ Uninstalling
	1.	Go to chrome://extensions
	2.	Find Suno Star Ratings
	3.	Click Remove

All star UI disappears immediately.
You can also clear the stored ratings:

chrome.storage.sync.clear()

(Only needed if you want to reset everything.)

⸻

🔒 Privacy
	•	No data leaves your machine.
	•	No analytics, no network requests, no API calls.
	•	Ratings are stored locally in your browser profile.

⸻

🧩 Files

manifest.json

Chrome extension configuration (permissions, content script injection).

content.js

Injects the star rating widgets, detects Suno song rows, extracts the artwork UUID, and maintains your rating data.

README.md

This file.

⸻

❤️ Credits

Created by the Suno community.
Built to help you organise, curate, and navigate your expanding collection of AI-generated songs.

If you have ideas (filters, export options, emoji ratings, colour themes), contributions are welcome.

⸻
