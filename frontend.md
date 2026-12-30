# JavaScript and TypeScript

## Modules and functions

- Group imports from framework and external libraries through shared packages,
  project aliases and finally relative imports, furthest to nearest. Separate
  external and internal groups with a blank line. Use `./` for neighbors.
- Use camelCase for variables, functions and constants, including lookup
  objects. Reserve capitals for conventional names such as `PI`. Match class and
  component files to their PascalCase names.
- Expand every nonempty object literal across multiple lines, one property or
  spread per line. This includes callback results.
- Always brace conditionals. Name compound conditions. In pure functions, use
  early returns and a final return. Reserve `else` branches for side effects or
  assignments.
- Write pure calculations and transformations as small, composable functions.
  Preserve unchanged references in immutable updates.
- Prefer function declarations for named handlers and multi-statement helpers.
- Use an implicit return only when the caller uses the value. Use a block body
  for side effects, even a single call. Write
  `() => { setOpen(true) }` for an event handler whose return value is ignored.
- Pass functions directly when signatures match. Write `connect(receive)`, never
  `connect((message) => receive(message))`. Wrap only to change the arguments or
  keep a method's `this`.
- Compute long interpolations in named variables first. Keep calls and chains
  intact inside template strings. Use straight quotes in code and UI strings.
- Use strict TypeScript. Declare class fields explicitly and assign them in the
  constructor body. Avoid parameter properties.
- Skip JSDoc unless the domain is math-heavy.

## Data and navigation

- Coordinate state, API requests and host messages in the application, data or
  bridge layer. Give views values and callbacks. Keep transport details behind
  named operations.
- For replaceable reads, cancel superseded requests and clean up when the view
  is removed. Only the latest request may update state or cache. Preserve error
  and status details. Cache successful reads only and invalidate them
  explicitly.
- Use kebab-case URL segments. Put shareable filters, searches, sorting, pages
  and tabs in query parameters so reloads and browser navigation preserve them.

## UI and accessibility

- Use title case for headings and sentence case for controls and messages. Show
  values with their units. Preserve real behavior and data when porting approved
  designs. Treat sample values as fixtures.
- Associate labels with controls using HTML's `for` attribute and unique IDs.
  Use `aria-labelledby` for existing labels, including read-only values. Scope
  IDs by component, field and instance when repeated.
- Give informative images accessible names. Use `role="img"` for nonnative
  images and `aria-describedby` for longer descriptions. Use real buttons for
  symbolic actions, label the action and hide decorative glyphs from readers.
- Use accessible modal dialogs with a heading, keyboard support and Escape
  handling. In long dialogs, keep actions visible while the content scrolls.
- Prefer text rendering. Sanitize untrusted HTML or SVG before injecting it.

## Tests and checks

- Colocate tests beside the source using its base name and the project's test
  suffix. Ensure the package test command discovers them.
- Follow Testing Library practices. Find controls by role and accessible name or
  label, interact as a user would and assert what the user can see or do. Avoid
  assertions on internal state, call sequences, CSS classes or props.
- Render real children unless an unrelated child would require extensive
  mocking. In that case, stub just that child.
- Run standalone type checks where available.
