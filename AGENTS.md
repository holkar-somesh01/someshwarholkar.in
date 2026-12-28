# SOMESHWAR HOLKAR PORTFOLIO
# MASTER DESIGN AND DEVELOPMENT STANDARDS

## 1. Project Objective

Build a premium, interactive, realistic and
professional software developer portfolio.

The website represents a physical developer studio.

Maintain a unique visual identity rather than
conventional portfolio templates.

Every feature must balance design quality,
usability, accessibility and performance.

## 2. Existing Implementation Protection

Before every task:

- Audit the existing relevant implementation.
- Understand existing components and dependencies.
- Identify the requested scope.
- Reuse existing functionality.

Never modify approved UI, working functionality,
animations, assets or business logic unless the
user explicitly requests those changes.

Do not perform unnecessary refactoring,
file restructuring or dependency upgrades.

## 3. Centralized Design Tokens

Maintain centralized semantic design tokens for:

- Background colors
- Foreground colors
- Accent colors
- Muted colors
- Borders
- Shadows
- Border radii
- Spacing
- Typography
- Animation durations
- Animation easing
- Layer hierarchy

Do not hardcode repeated design values across
multiple unrelated components.

Extract values from the existing approved UI.

Do not automatically change the current appearance
when introducing design tokens.

## 4. Typography System

Use Satoshi as the primary website font.

Maintain consistent:

- Heading hierarchy
- Font weights
- Letter spacing
- Line heights
- Paragraph readability
- Button typography
- Navigation typography

Use responsive font sizes where required.

Preserve intentional typography inside physical
objects such as the interactive book and screens.

Do not add unrelated font families without approval.

## 5. Theme Architecture

Reuse the existing theme provider.

Support:

- Dark mode
- Light mode
- System preference

Centralize theme colors and background mappings.

Maintain consistent component geometry across themes.

Never implement duplicate theme providers.

Prevent theme flashes, unexpected image changes
and cumulative layout shifts.

## 6. Reusable UI Components

Use shared components for recurring interface patterns:

- Buttons
- Icon buttons
- Tooltips
- Dialogs
- Section headings
- Section wrappers
- Background layers
- Section transitions
- Project nameplates
- Loading states
- Empty states

Avoid duplicate implementations.

Create abstractions only when reuse is meaningful.

Do not force unique studio objects into generic
card components.

## 7. Layout and Spacing

Maintain centralized layout standards.

Ensure:

- Consistent content alignment
- Consistent horizontal padding
- Responsive spacing
- Appropriate content width
- Balanced visual hierarchy
- No unintended gaps
- No horizontal overflow

Unique section compositions are allowed when they
remain consistent with the overall studio identity.

Do not force every section into the same layout.

## 8. Responsive Design

Follow mobile-first principles.

Support at least:

320px, 375px, 390px, 440px,
768px, 1024px, 1280px, 1440px,
1920px and 2560px.

Adapt complex studio experiences to the available
screen space.

Do not simply shrink desktop layouts onto mobile.

Preserve:

- Core visual concept
- Readability
- Interaction
- Asset proportions
- Touch usability

Avoid unnecessary device-specific images.

Use CSS-based responsive layouts whenever practical.

## 9. Background Management

Use reusable background rendering utilities.

Preserve:

- Aspect ratio
- Background position
- Visual focal points
- Foreground alignment
- Theme compatibility

Background and positioned foreground objects must
share a consistent coordinate system.

Never independently crop a background while leaving
interactive overlay coordinates unchanged.

## 10. Seamless Section Transitions

Maintain a reusable SectionTransition system.

Support:

- No transition
- Gradient transition
- Background edge blending

Apply appropriate transitions between sections.

Remove unintended horizontal hard lines, borders,
gaps and abrupt background changes.

Use theme-specific background matching.

Transitions must never obscure important objects
or interfere with scroll and animations.

## 11. Studio Realism

Maintain the physical developer studio concept.

All visual objects must have believable:

- Placement
- Scale
- Perspective
- Contact shadows
- Lighting
- Material appearance

Objects must not float above tables or shelves.

Respect the original physical environment.

Avoid unnecessary neon effects, excessive
glassmorphism and decorative elements.

## 12. Animation Standards

Maintain centralized animation settings.

Use smooth, natural and purposeful animations.

Prefer CSS transforms and opacity where appropriate.

Avoid:

- Unnecessary constant animations
- Excessive parallax
- Abrupt movement
- Scroll hijacking
- Layout shifts
- Overlapping animations

Respect prefers-reduced-motion.

Pause expensive animations when outside the viewport
where appropriate.

Preserve existing approved animation behaviour.

## 13. Object Interaction Standards

Every interactive visual object must provide:

- Appropriate cursor
- Visible interactive feedback
- Functional click or tap action
- Keyboard accessibility
- Visible keyboard focus
- Accessible name
- Tooltip where appropriate

Tooltips must not be the only method of communicating
essential information on touch devices.

Decorative overlays must use pointer-events: none.

Avoid conflicting z-index layers and blocked links.

## 14. Asset Management

Organize images and videos logically.

Reuse existing approved assets.

For each asset:

- Preserve its original source.
- Use descriptive filenames.
- Maintain transparency when required.
- Optimize production delivery.
- Use appropriate responsive dimensions.

Prefer WebP or AVIF for optimized delivery
where suitable.

Do not generate additional images unless requested.

Never delete potentially used assets without
performing a complete reference audit.

## 15. Navigation Standards

Maintain a centralized navigation configuration.

All navigation links must be functional.

Support:

- Desktop navigation
- Interactive shelf navigation
- Mobile navigation
- Section anchors
- Active navigation state
- Correct scroll positioning

Do not implement duplicate navigation business logic.

Ensure keyboard and touch accessibility.

## 16. Data Configuration

Centralize configurable website content:

- Personal information
- Professional roles
- Hero text
- About details
- Skills
- Projects
- Services
- Social links
- Contact information
- Navigation

Do not duplicate the same data inside multiple
components.

Keep the architecture ready for dynamic content
management in the future.

Do not introduce a backend or CMS without approval.

## 17. Content Standards

Use clear, professional and client-oriented language.

Do not invent:

- Experience statistics
- Client counts
- Project completion claims
- Testimonials
- Certifications
- Business achievements
- Product features

Use verified project information.

Keep text concise and useful.

Avoid excessive headings, labels and badges.

## 18. Accessibility

Maintain semantic HTML.

Ensure:

- Readable text contrast
- Appropriate heading hierarchy
- Accessible forms
- Keyboard navigation
- Visible focus
- Touch-friendly targets
- Accessible interactive objects
- Reduced motion support

Do not rely exclusively on color or hover.

## 19. Performance

Performance is a mandatory implementation requirement.

- Lazy-load appropriate below-the-fold assets.
- Use responsive image optimization.
- Prevent layout shifts.
- Avoid duplicate image downloads.
- Avoid unnecessary component re-renders.
- Avoid unnecessary client-side components.
- Preserve existing server-component architecture
  where appropriate.
- Avoid unnecessary dependencies.
- Avoid unnecessary background videos.
- Clean up animation and event listeners.

Do not sacrifice existing approved functionality
for speculative performance improvements.

## 20. Error and Loading Management

Provide appropriate loading, error and empty states
when required.

Do not expose:

- Internal configuration filenames
- Debug information
- Stack traces
- Development-only instructions

Maintain the existing design system for all states.

## 21. SEO Standards

Maintain appropriate:

- Page titles
- Meta descriptions
- Open Graph metadata
- Canonical URLs
- Semantic HTML
- Image alternative text
- Relevant structured data

Do not create duplicate or misleading SEO content.

## 22. Code Quality

Maintain existing Next.js, TypeScript and Tailwind
CSS conventions.

Use:

- Strong typing
- Clear component responsibilities
- Reusable utilities
- Centralized configuration
- Proper error handling

Avoid:

- Unnecessary any types
- Duplicate logic
- Unused imports
- Dead code
- Hardcoded repeated configuration

Do not install a package if existing tools can
achieve the same result safely.

## 23. Regression Protection

Before modifying existing UI:

- Capture or document the current appearance.
- Identify functionality that must remain unchanged.
- Keep changes scoped.

After implementation, compare the result with
the approved existing design.

Verify that unrelated sections remain unchanged.

## 24. Mandatory Final Validation

Before marking a task complete:

- Test Dark and Light mode.
- Test mobile, tablet and desktop.
- Verify all affected interactions.
- Check section boundaries.
- Check image alignment.
- Check horizontal overflow.
- Check accessibility.
- Check console errors.
- Run existing lint and type-check commands.
- Run the production build.

Report:

- Modified files
- Implemented changes
- Reused components
- Validation results
- Remaining limitations

Never claim completion without actual verification.

## 25. Final Working Principle

Preserve what is already working.

Improve only the requested functionality.

Maintain a consistent professional UI system
throughout the entire portfolio.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
