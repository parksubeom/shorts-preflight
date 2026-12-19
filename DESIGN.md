# Design

## Overview
쇼츠 프리플라이트 uses its own bumpist-design theme `preflight`, profile consumer, **dark mode by default** (design-mode): the root carries `data-mode="dark"`. Light values stay in the theme and pass the same gate, but v0 ships dark only. The theme source is `.bumpist/theme.tokens.json`; it passed the bumpist-design gate (22 contrast pairs, UI-003/005/010). Only Bumpist tokens exist: Tailwind's default colors, radii and shadows are reset.

Quality bar (design-reference, chosen by the person): the craft level of 토스 · 토스페이먼츠 (large type, wide spacing, plain sentences) and Descript · Frame.io (the product's timeline, frames and waveform carry the page). The landing page shows a real result from the checker in an app window instead of describing it. The approved comp is `.bumpist/comps/landing/index.html`; build matches it.

## Colors
| Token (Tailwind) | Role | Light (not used in v0) | Dark (default) |
|---|---|---|---|
| `bg` | Page background | #FAFAFB | #0E1116 |
| `surface` | Bands, track backgrounds, selected row | #F1F3F5 | #161A21 |
| `surface-raised` | App window, cards, inputs | #FEFEFE | #1D222B |
| `fg` | Body text | #161A21 | #E8EBF0 |
| `fg-muted` | Secondary text, captions | #5B6472 | #9AA3B2 |
| `primary` | Primary action, links, playhead, waveform | #1F5EEA | #7AA2FF |
| `on-primary` | Text on primary | #FBFCFF | #0E1116 |
| `accent` | Source of the issue colors; not used on its own | #D92D3A | #FF7B82 |
| `on-accent` | Text on numbered issue markers | #FFF8F8 | #0E1116 |
| `positive` | 통과 | #0B4AD5 | #97B7FF |
| `notice` | 확인 필요, issue spans and markers | #C30828 | #FF9EA0 |
| `negative` | Form errors | #890018 | #FFD9D9 |
| `focus-ring` | Keyboard focus, drag-over outline | #1F5EEA | #7AA2FF |
| `input` | Input borders | #7E8794 | #5D6675 |

Derived values, all mixed from the tokens above with `color-mix(in oklab, …)`; never new hex values:
- Lines: `fg` at 9% (dividers) and 15% (card and button borders).
- Tints: `primary` at 6% (closing band), 10% (status badge), 20% (text selection); `notice` at 9% (issue badge) and 13% (issue span fill, with a 75% inset edge).
- Waveform bars: `primary` at 72%; bars that reach full scale use `notice`.
- 검사 못 함 uses `fg-muted` with a dashed icon, so it never looks like 통과.
- Labels laid over video frames use `bg` at 82% with `fg` text, so they read as a dark scrim on any frame.

## Typography
Pretendard Variable for headings and body (Inter and system-ui fall back). Japanese falls back to the system font because Pretendard has no Japanese glyphs.

| Use | Desktop | Mobile (≤760px) |
|---|---|---|
| h1 | 58px / 1.22, weight 700, letter-spacing -0.035em | 34px / 1.3 |
| h2 | 42px / 1.3, weight 700 | 28px / 1.35 |
| Row and step titles (h3) | 20–21px, weight 700 | 19–20px |
| Lead | 20px, `fg-muted` | 17px |
| Body | 17px / 1.65 | 16px |
| Captions, fine print, sources | 13px, `fg-muted` | 13px |
| Labels inside visuals (ruler, frame times) | 11–12px | 11–12px |

Body text never goes below 15px. Labels under 13px appear only inside visuals, and the same facts are repeated in text (the results list, the criteria column). Korean uses `word-break: keep-all`; headings use `text-wrap: balance`, and phrases that must not split (검은 화면과) are kept on one line.

## Layout
- Content width 1120px with 32px side padding (20px on mobile). Hero text is centered; sections below are left-aligned.
- Sections: 136px vertical padding on desktop, 88px on mobile. Alternate `bg` and `surface` bands. The closing signup band uses the 6% primary tint.
- Consumer profile: designed from 375px up. `gap-stack` (24px) between blocks inside a section.
- First viewport at 1440×900 shows the headline, the signup form and the product window's timeline with all four numbered issues.

## Shape and depth
Radius: `rounded-control` (12px) for buttons, inputs, badges and result rows; `rounded-container` (16px) for the app window and cards (UI-005). One shadow, `shadow-overlay`, on the app window and the cards that sit beside text. Thumbnails and track ends use 4px corners inside the window; that is image cropping, not a new radius token.

## Components
All from `@bumpist/ui` 0.1.0 unless marked as a page element.
- `Button`: 출시 알림 받기 (56px in the hero and closing band, 38px in the top bar), 관심 있어요, 신청 취소.
- `Field` + `Input`: the email field with label, help and error text. Desktop puts the input and button on one line; mobile stacks them.
- `Badge`: 출시 준비 중 next to the brand, 확인할 곳 4개 in the app bar, 준비 중 inside the try button.
- `Select`: language (한국어, 日本語, English) in the top bar and footer.
- `Card`: the timing panel, the 검사 못 함 example, and blocks on the done and privacy screens.
- `Dialog`: confirming 신청 취소. `Toast`: feedback after saving interest or deleting a signup. `EmptyState`, `ErrorState`, `Skeleton`: the done screen and 404.
- Page element, the app window: app bar (file name, metadata, badge, try button), timeline (ruler, 30 frame thumbnails, waveform, numbered issue spans, playhead), preview frame and results list. Built from plain elements and the tokens. Numbered markers 1–4 connect the spans to the list rows; color is never the only signal.
- Page element, the drop overlay: on drag-over the window shows a dashed `focus-ring` outline and two lines of text. Dropping or pressing the try button goes to /[locale]/try. The file is never read.
- Page element, spec rows: visual, title and description, and a 기준 column with the exact threshold.

## Imagery
Every frame, thumbnail and waveform comes from a synthetic 60-second test video made for this page (`.bumpist/comps/landing/source/`). The footer says so. No stock photos, people, logos or testimonials.

## Motion
Color changes on hover only (150ms ease-out). The drop overlay appears without animation. `prefers-reduced-motion` turns transitions and smooth scrolling off.

## Rules
- No pure white backgrounds or pure black text (UI-003). Status colors only from positive, notice, negative (UI-010).
- Numbers on the page come from a source shown next to them: the day-0 test, the detector run on the demo video, or YouTube help. Don't add numbers without one.
- Every state in .bumpist/screens.json exists in the UI. Words come from its `copy`; ja and en are translations of the same keys.
- No eyebrow labels above headings. The status badge lives in the top bar.
- Don't add colors, fonts or radii. Propose changes to the person instead.
