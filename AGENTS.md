# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v54.0.0/ before writing any code.

This project is pinned to SDK 54 (not the latest) to match the Expo Go client used for testing.
Do not upgrade the `expo` package without checking that Expo Go on the device has also been
updated to a version that supports the newer SDK.

# Content model

Mandarin and Cantonese share one vocab bank (`lib/vocabData.ts`) — each entry carries both a
`pinyin` and `jyutping` reading for the same `hanzi`/`english`. The active track (set in
`lib/storage.ts`) only changes which romanization and `expo-speech` locale is shown/spoken; it
never forks the content itself. Keep it that way — don't duplicate vocab entries per language.
