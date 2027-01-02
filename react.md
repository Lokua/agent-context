# React

## Files and Folders

- Organize files by the component hierarchy, so opening folders follows the page
  from its layout down to its parts. Avoid flat folders of unrelated components.
- Define one component per file, including small helper components.
- Start every component as a single file, such as `About.tsx`. Once it needs
  other components of its own to build itself, move it to a folder: `Foo.tsx`
  becomes `Foo/Foo.tsx`, with a `Foo/index.tsx` that only re-exports it. Do the
  same once it gains its own styles, helpers, assets or tests.
- Put everything only that component uses inside its folder. Its children follow
  the same rule, starting as files and becoming folders when they grow:

  ```text
  Products/
    index.tsx            export { default } from './Products'
    Products.tsx
    Products.css
    ProductSummary/      Shared by Products and its children
    Tonverk/
      index.tsx
      Tonverk.tsx
      TonverkHero.tsx    No styles or children, so no folder
      Downloads/
        index.tsx
        Downloads.tsx
        Downloads.css
        DownloadRow.tsx
  ```

- Keep generic design system components, such as buttons, links and modals, in
  `src/components/`, even with a single caller. They know nothing about the
  feature using them. Never nest a `components/` folder inside a component's
  folder. Those components aren't generic, so they sit directly beside their
  parent's main file.
- Put other shared code in the closest folder that contains everything using it.
  Move it up when something outside that folder needs it, never in advance.
- The application's root folder belongs to `App`. Its pages, layout and app-wide
  code live there.

## Components

- Export each component as a named default function. Start with imports,
  reusable styles, constants and types. Put helper function declarations below
  the component. When using `const` helpers, define them above the component
  that uses them. Keep pure helpers outside the component when they need no
  component state. Choose the form that reads best in context.
- Declare local props as `Props` and give exported props a component-specific
  name. Inline a trivial children-only type. List data before callbacks and
  destructure props in the parameter list. Derive native wrappers from the
  element's attribute types, override changed fields and forward `...rest`.
- Name hooks and their files `useName`. Call hooks unconditionally before early
  returns. Order state, refs, other hooks and effects first, then derived
  values, event handlers and JSX. Name callbacks and handlers
  `on<Event><Target>`, such as `onClickSave`.
- Pass a named function to `useEffect` that describes the effect's purpose. For
  `useCallback`, use an anonymous arrow function. The `const` binding already
  names the handler.
- Keep render pure. Register effect-specific listeners inside the effect and
  remove the same listeners in cleanup. Use a block body for effect cleanups.
  Use literal JSX strings for static text. Use `htmlFor` for label associations.
  Split long prop lists across lines and expand nonempty object literals in
  JSX props across multiple lines.
- Give a shared context separate `Context.ts`, `Provider.tsx` and `useName.ts`
  modules. Expose its API through `index.ts`. Preserve Fast Refresh by keeping
  unrelated exports out of component modules.
