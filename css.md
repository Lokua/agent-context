# CSS

## Where styles belong

- Default to CSS files. Avoid inline `style` attributes and JSX `style` props.
- If the project already uses CSS-in-JS, follow its established approach. A
  small, isolated layout adjustment can go inline. Move color, typography and
  groups of layout adjustments into styled components.
- In CSS-in-JS, start with a styled container that targets its children. Extract
  individual styled components when their styles depend on props or become
  complex enough to stand alone.

## Structure

- Follow the project's class naming convention. Use BEM when starting fresh.
- Group related rules under the owning selector with native CSS nesting. Use `>`
  for direct children and `&` for states and modifiers.
- Leave one blank line between rules at every nesting level. Also leave one
  blank line between declarations and the first nested rule.
- Use `clsx/lite` where available for conditional classes. Avoid assembling
  class names by string concatenation.
- Follow Recess order loosely. Start with positioning and offsets (top, right,
  bottom, left), then display and layout, dimensions, padding and margins,
  typography and paint. Preserve order where it affects the cascade.

## Sizing and themes

- Follow the project's conventions for all units, including line heights.
- Define reusable spacing, sizing and colors as custom properties. Keep raw
  colors in the theme. Name tokens by role and keep distinct roles separate even
  when they currently share a color.
- Resolve light and dark colors centrally. For system themes, set
  `color-scheme: light dark` on `:root` and use `light-dark()` in semantic
  tokens. Components consume those tokens without checking the active theme.
