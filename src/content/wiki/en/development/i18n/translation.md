---
title: Translation files
description: Development notes on the translation files.
order: 3
tags: [Internationalization, Translation]
date: 2026-10-20
stableId: 5a193b4d-634a-4126-a3ec-6b9de73df7b4
---
Translation files are placed under `@i18n/`. The system-standard and user-editable ones are placed separately, like `ja.ts` and `ja.custom.ts`.
- The notation format is `[key]: [value]`.

## System-standard translation files
Files that describe translations the system requires as standard and that, in principle, the user does not need to change. The output name becomes the locale name.
- After also combining the translations defined in the user-editable translation files, type-checks the translation keys with <code>[[keys.ts#TranslationKey|TranslationKey]]</code> and verifies there are no excesses or deficiencies.

## User-editable translation files
Files that describe translations the user must change (such as the site name and site description), translations of category names, and other user-specific translations.
- Type-checks the translation keys with <code>[[keys.custom.ts#CustomKey|CustomKey]]</code> and verifies there are no excesses or deficiencies.
