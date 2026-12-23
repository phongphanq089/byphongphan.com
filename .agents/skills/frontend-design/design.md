# AGENTS.md

## 1. Project overview

This project is a personal developer portfolio.

The goal is to create a clean, minimal, refined, and professional website inspired by the Vercel design language.

The website must prioritize real content, selected projects, typography, and visual clarity over decorative effects.

Preserve the existing portfolio content, personal identity, and functionality unless explicitly requested otherwise.

### Design principles

- Minimal, but not empty.
- Clean, but not generic.
- Professional, but still personal.
- Typography-first.
- Content-first.
- Precise alignment and consistent spacing.
- Restrained use of color and visual effects.
- Strong visual hierarchy.
- Responsive and accessible by default.

Every visual element must have a clear purpose.

Do not add decorative elements simply to fill empty space.

## 2. Design direction

Use Vercel's design philosophy as inspiration, not as a brand to copy.

The visual direction should feel:

- Modern
- Editorial
- Minimal
- Precise
- Calm
- Technical
- Timeless

Prefer monochromatic interfaces with subtle neutral surfaces.

Use project imagery and actual work as the primary source of visual interest.

Avoid generic SaaS landing page aesthetics.

## 3. Typography

### Font families

- Primary: Geist Sans
- Monospace: Geist Mono
- Fallback: system-ui, sans-serif

Use monospace for technical metadata, code, dates, and project identifiers when appropriate.

### Typography scale

| Element | Desktop size | Line height |
|---|---:|---:|
| Display | 72px | 1.0 |
| Hero | 64px | 1.0 |
| Large heading | 56px | 1.0 |
| Heading | 48px | 1.17 |
| Section heading | 32px | 1.25 |
| Subheading | 24px | 1.33 |
| Small heading | 20px | 1.3 |
| Body | 16px | 1.5 |
| Small body | 14px | 1.43 |
| Label | 13px | 1.38 |

### Typography rules

- Use font weights 400, 500, and 600.
- Use 400 for body text.
- Use 500 for labels and subtle emphasis.
- Use 600 sparingly for strong emphasis.
- Prefer sentence case.
- Use negative letter spacing for large headings.
- Use approximately -0.06em for display headings.
- Use approximately -0.04em for section headings.
- Use approximately -0.02em for smaller headings.
- Keep reading lines around 60–68 characters.
- Maintain readable body text.
- Use fluid typography with clamp() where appropriate.
- Do not shrink text to compensate for poor layout.

## 4. Color system

Use neutral colors as the foundation.

### Light theme

```css
--background: #ffffff;
--surface: #fafafa;
--foreground: #171717;
--muted: #4d4d4d;
--border: #eaeaea;
```

### Dark theme

```css
--background: #000000;
--surface: #171717;
--foreground: #ededed;
--muted: #a1a1a1;
--border: #2e2e2e;
```

### Color rules

- Prefer black, white, and neutral grays.
- Use color only when it communicates meaning or belongs to actual project content.
- Maintain sufficient contrast.
- Do not use color as the only indicator of a state.
- Respect the system color scheme when dark mode is supported.
- Use subtle borders to separate surfaces.
- Do not introduce arbitrary accent colors.

### Avoid

- Decorative gradients
- Gradient text
- Neon colors
- Glow effects
- Glassmorphism
- Decorative blobs
- Excessive shadows
- Decorative grid backgrounds
- Unnecessary textures

## 5. Layout and grid

Use a consistent responsive grid.

### Grid system

- Desktop: 12 columns
- Tablet: 6 columns
- Mobile: 4 columns

### Container

- Default maximum width: 1200px
- Wide content maximum width: 1400px
- Desktop gutter: 24px
- Mobile horizontal padding: 20px

### Layout rules

- Align elements to a shared grid.
- Maintain consistent left and right edges.
- Use whitespace to establish hierarchy.
- Allow important content to occupy more space.
- Do not force every section into equal-sized cards.
- Use asymmetrical layouts when they improve hierarchy.
- Keep reading content narrower than project galleries.
- Avoid unnecessary nested containers.
- Avoid horizontal overflow.

## 6. Spacing system

Use a spacing scale based on 4px.

```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
--space-8: 32px;
--space-10: 40px;
--space-12: 48px;
--space-16: 64px;
--space-24: 96px;
--space-30: 120px;
```

### Spacing guidelines

| Relationship | Spacing |
|---|---:|
| Label to value | 8–16px |
| Heading to description | 12–16px |
| Items within a group | 16–24px |
| Content groups | 24–32px |
| Sections | 48–96px |
| Major desktop sections | 96–120px |
| Major mobile sections | 64px |

Keep headings closer to the content they introduce than to the preceding section.

Use whitespace intentionally. Do not add arbitrary margins to fix individual alignment problems.

## 7. Components and surfaces

Prefer a continuous, clean canvas over a collection of cards.

### Design tokens

```css
--radius-control: 6px;
--radius-surface: 8px;
--border-width: 1px;
```

### Buttons

- Use clear action labels.
- Use a solid primary button for the main action.
- Use subtle secondary buttons or text links.
- Avoid multiple competing primary actions.
- Use pill shapes selectively.
- Provide visible hover, focus, and disabled states.

### Cards

Use cards only when they provide meaningful grouping or interaction.

- Prefer subtle borders.
- Keep card styling consistent.
- Avoid card nesting.
- Avoid excessive shadows.
- Do not wrap every section in a card.
- Do not add icons or badges without a functional reason.

### Navigation

- Keep navigation simple.
- Prefer a small number of links.
- Use a consistent header height of approximately 64px.
- Make the active location clear.
- Ensure mobile navigation is accessible.

## 8. Portfolio structure

Adapt the existing content to the following hierarchy without inventing new information.

### Header

- Personal logo or wordmark
- Work
- About
- Contact

Keep the header visually quiet.

### Hero

- Clearly communicate the developer's name and role.
- Use a concise introduction.
- Establish one dominant typographic element.
- Include a relevant primary action when needed.
- Avoid generic marketing language.
- Avoid decorative illustrations that compete with the introduction.

### Selected work

- Make real projects the primary focus.
- Use actual project screenshots and existing assets.
- Display project names and concise descriptions.
- Include relevant technology or project metadata.
- Use a consistent image aspect ratio where appropriate.
- Allow important projects to receive more visual emphasis.
- Make project links clearly interactive.

### About

- Use existing personal and professional information.
- Keep the content concise and readable.
- Present experience and technologies with clear hierarchy.
- Avoid unnecessary skill progress bars and decorative badges.

### Contact

- Provide a clear way to connect.
- Use existing contact and social links.
- Avoid unnecessary forms or complicated interactions.

### Footer

- Keep the footer simple and intentional.
- Preserve the personal concept of recreating the Vietnamese countryside.
- Treat this visual experience as a distinctive personal feature.
- Keep it visually separate from the main portfolio content.
- Do not let decorative artwork compromise readability or performance.

## 9. Images and visual assets

- Prefer real project screenshots.
- Use existing assets before introducing new ones.
- Do not invent product screenshots.
- Do not use generic stock imagery as filler.
- Do not generate decorative images unless explicitly requested.
- Preserve image proportions.
- Provide meaningful alternative text.
- Optimize image sizes and loading.
- Lazy-load below-the-fold images when appropriate.
- Reserve image dimensions to prevent layout shifts.

## 10. Motion and interaction

The default experience should be stable and calm.

Use animation only to:

- Explain a state change.
- Confirm an action.
- Maintain continuity between states.
- Improve usability.

### Motion guidelines

- Prefer subtle opacity and transform transitions.
- Keep ordinary transitions around 150–250ms.
- Avoid layout-shifting hover effects.
- Respect prefers-reduced-motion.
- Ensure the website remains usable without animation.

### Avoid

- Automatic marquees
- Decorative typing effects
- Unnecessary parallax
- Excessive bounce
- Scroll reveal on every section
- Long entrance animations
- Custom cursors
- Animations that delay access to content

## 11. Responsive design

Design for mobile, tablet, and desktop.

- Use flexible layouts.
- Use CSS Grid and Flexbox.
- Use clamp() for responsive typography where useful.
- Stack columns when content becomes cramped.
- Maintain readable text and touch targets.
- Avoid fixed widths that cause overflow.
- Preserve content hierarchy across breakpoints.
- Test at approximately 390px, 768px, 1024px, and 1440px.

Do not simply scale down the desktop layout.

## 12. Accessibility

- Use semantic HTML.
- Maintain a logical heading hierarchy.
- Provide accessible names for controls.
- Support keyboard navigation.
- Provide visible focus indicators.
- Maintain sufficient color contrast.
- Use descriptive link text.
- Respect reduced motion preferences.
- Ensure interactive elements have adequate touch targets.
- Do not rely on hover alone to reveal essential information.

## 13. Content and writing

Use clear, concise, and direct language.

- Preserve the user's existing content and meaning.
- Prefer sentence case.
- Use specific action labels.
- Avoid exaggerated marketing claims.
- Avoid unnecessary exclamation marks.
- Do not invent statistics, achievements, clients, or testimonials.
- Do not add placeholder content to the final implementation.

### Examples

Prefer:

- View project
- Selected work
- About me
- Get in touch

Avoid:

- Unlock the power
- Revolutionary solutions
- Experience the future
- Supercharge your workflow

## 14. Engineering rules

Before making changes:

1. Inspect the existing project structure.
2. Identify the framework and styling system.
3. Review existing components and design tokens.
4. Identify reusable assets.
5. Preserve existing functionality.

### Implementation

- Keep the existing framework and routing.
- Do not replace the project stack without approval.
- Reuse existing components where possible.
- Use CSS custom properties for shared design tokens.
- Prefer semantic HTML and CSS.
- Add JavaScript only when interaction requires it.
- Avoid unnecessary dependencies.
- Avoid duplicated styles.
- Keep components small and maintainable.
- Do not hardcode repeated design values.
- Preserve existing SEO metadata and social preview configuration.
- Do not remove working features during visual redesign.

## 15. Social preview and OG images

When creating social preview assets:

- Use a 1200 × 630px canvas.
- Communicate one primary message.
- Use the existing personal logo.
- Use a neutral background.
- Maintain generous margins.
- Keep text readable at small sizes.
- Avoid decorative gradients and unnecessary effects.
- Verify that the image is publicly accessible.
- Preserve correct Open Graph and Twitter card metadata.

## 16. Design anti-patterns

Do not introduce:

- Generic centered hero sections followed by identical card grids.
- Excessive pills and badges.
- Card-in-card layouts.
- Decorative icon containers.
- Gradients used to compensate for weak typography.
- Large empty areas without a clear purpose.
- Low-contrast gray text.
- Unnecessary section borders.
- Repeated content.
- Fake metrics or testimonials.
- Overly rounded surfaces.
- Excessive animation.
- Generic AI-generated landing page aesthetics.

## 17. Agent workflow

For each design task:

1. Understand the requested change.
2. Inspect the relevant existing files.
3. Preserve the current content and functionality.
4. Apply the design system consistently.
5. Implement the smallest effective change.
6. Check responsive behavior.
7. Verify accessibility.
8. Run available lint, type-check, and build commands.
9. Review the rendered result when browser access is available.
10. Summarize the changes and any remaining limitations.

Do not redesign unrelated sections unless explicitly requested.

## 18. Final quality checklist

Before completing a task, verify:

- [ ] The primary message is immediately clear.
- [ ] The page has one dominant visual focal point.
- [ ] Typography is consistent.
- [ ] Spacing follows the design scale.
- [ ] Elements align to the grid.
- [ ] Colors are restrained and intentional.
- [ ] Borders and shadows are minimal.
- [ ] Real content and assets are preserved.
- [ ] Mobile layouts do not overflow.
- [ ] Keyboard navigation works.
- [ ] Focus states are visible.
- [ ] Reduced motion is respected.
- [ ] Existing functionality remains intact.
- [ ] The project builds successfully.
- [ ] The result feels personal, polished, and professional.

## 19. Reference

Design inspiration:

https://vercel.com/design.md

This project is an independent personal portfolio. Do not copy Vercel branding, logos, or product-specific layouts.

Apply the principles of clarity, precision, restraint, and consistency while maintaining the portfolio's own identity.
