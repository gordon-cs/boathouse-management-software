# boathouse-management-software
Boathouse management software senior project for Gordon Rowing Association

## UI components

The app uses [shadcn/ui](https://ui.shadcn.com/) with Tailwind CSS v4. The
dashboard view composes its generated UI primitives from `src/components/ui`
with the existing boats, users, and checkout data hooks.

To add another shadcn/ui component, run this from the project directory:

```sh
npx shadcn@latest add <component>
```

Generated components follow the aliases in `components.json`; the Tailwind
theme and global styles are in `src/index.css`.

## Local Supabase development

Install Docker Desktop and the Supabase CLI, then start the local services:

```sh
npm run db:start
```

In another terminal, copy `.env.development.example` to
`.env.development.local` and set `VITE_SUPABASE_PUBLISHABLE_KEY` to the local
publishable key shown by `supabase status`. The local API is at
<http://127.0.0.1:54330>; Supabase Studio is at
<http://127.0.0.1:54333>. The development-specific env file
overrides `.env.local`, so `npm run dev` uses local Supabase without changing
the hosted project settings.

Use `npm run db:reset` to recreate the local database from migrations and
`supabase/seed.sql`; this deletes local database data and repopulates it with
fictional boats, ergs, users, a checkout, and a repair. The seeded user profiles
are not login accounts; sign up through the local app to test authentication.
Use `npm run db:stop` when finished.

[Problem Statement](https://docs.google.com/document/d/1xPRC_YmjQq9dh2R2LygagJhpdu-roNbhPdt--BVLfn4/edit?usp=sharing)

[Design Document](https://docs.google.com/document/d/1TBnAEsTlM1u4e00dk1lqTMHM6mWBoMf3rtxF-puDJuU/edit?usp=sharing)

[Style Guide](https://docs.google.com/document/d/1p8rICcYYqYdwA_BfcFUZdxj-KcatZ-O4OyVQd7l-rp0/edit?tab=t.0#heading=h.r0ejx4grdqup)

[End to End Hello World and Tool Proposal](https://docs.google.com/document/d/1QMlFSSwhWOb0-G6SxFqp8mQp00fu2watGJk57Y6POFU/edit?tab=t.0#heading=h.6ab3k4tnymg4)

[Instructions/Handoff Document](https://docs.google.com/document/d/1x4I4EGzzWWElWJV94g7WDkuo4rQxXAjKfQi9Dj8jqI4/edit?usp=sharing)

[MVP Document](https://docs.google.com/document/d/1DAbsCBCpTNm_nul-0a_D_skDWCg7ycjHhKQs6zo-bWk/edit?usp=sharing)

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
