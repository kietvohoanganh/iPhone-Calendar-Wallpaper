# iPhone Calendar Wallpaper — Scriptable + Shortcuts

A short setup guide for the Scriptable script that generates a calendar wallpaper from your iPhone Calendar.

<p align="center">
  <img src="images/review.png" width="50%" alt="Review">
</p>

---

## 1. Install Scriptable

1. Install **Scriptable** from the App Store.
2. Open Scriptable once and allow the requested permissions.

<p align="center">
  <img src="images/app.png" width="50%" alt="App">
</p>

---

## 2. Add the Script

1. Open **Scriptable**.
2. Create a new script.
3. Name it `Calendar Wallpaper`.
4. Copy the entire `lsw.js` script into it.
5. Save the script.


---

## 3. Add `background.png`

The script looks for a file named exactly:

```text
background.png
```

Put it here:

```text
iCloud Drive/
└── Scriptable/
    └── background.png
```

---

## 4. Allow Calendar Access

Run the script once from Scriptable.

When iOS asks for Calendar access, tap **Allow**.

The script reads Calendar events for the next 7 days.


---

## 5. Create the Shortcut

Create a new shortcut with the following action chain:

1. **Run Script** (Scriptable): Select `Lockscreen Schedule`. 

2. **Base64 Encode**: Set input to `Shortcut Result` and mode to **Decode**. 

3. **Set Wallpaper**: Set target to **Lock Screen and Home Screen**. 

   Tap the chevron (`>`) to configure:

   * **Show Preview**: Off

   * **Crop to Subject**: Off

   * **Legibility Blur**: On

<p align="center">
  <img src="images/shortcut.png" width="50%" alt="Shortcut">
</p>

---


## Optional Customization

At the top of `lsw.js`:

```javascript
const CONFIG = {
  overlayOpacity: 0.55,
  maxAgendaItems: 7,
  maxWeekBars: 4,
  cornerRadius: 12,
  fontScale: 1.0
};
```

You can change:

- `overlayOpacity` — background darkness
- `maxAgendaItems` — number of upcoming events
- `maxWeekBars` — event bars per day
- `cornerRadius` — corner radius
- `fontScale` — text size

You can also change the event colors in `TASK_COLORS`.

---

