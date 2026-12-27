# Night Sky design system

The approved multi-page reference governs composition. Run the local app and compare the same viewport against the extracted preview/dist pages. Desktop Home uses a portrait at right, an orbital track and two brief glints. Narrow portrait devices lead with the picture. All project cards are single focusable links with distinct figures.

| Token | Role | Default |
| --- | --- | --- |
| --paper | Canvas | #09151f |
| --panel | Raised surface | #0e1f2e |
| --line | Dividers | #2a4051 |
| --ink | Main text | #f5f6f4 |
| --dim | Body and secondary labels | #b6c7d3 |
| --a | Actions and selected state | #9de5d7, locally overridden per project |
| --step, --gutter | Spacing | 8 px base and fluid 18–40 px inset |

Local Manrope 400 and 700 carry text and headings. DM Mono labels quantities, units and timelines. The supplied font licenses are in public/fonts/OFL.txt. Main headings use fluid sizes and tight tracking. Reading sections use a relaxed 1.72–1.75 line height. Layout widths are capped at 1340 px and 1080 px for reading. Gallery columns change at 1190 and 760 px. Controls stack at 970 px. The narrowest refinements start at 390 and 360 px. Navigation follows its available container width. Extra-wide photos soften at the outer edge.

Use Heading, Entry, Bullets, Schema and Chips from src/components/UI.tsx. Use .wrap and .reading for layout, .primary for the priority action, .secondary for alternatives and .textlink for inline destinations. ProjectCard supports the compact Home variant. The lab Frame pairs a 16:9 interactive viewport and live reading with ranges, options, playback and reset. StoryRail pairs a chapter with a source figure.

The footer toggles a higher-luminance theme. The default is Night Sky. Use an explicit focus outline, current-page state, native links and buttons, meaningful image text and numeric readings alongside diagrams. A cover repeats a link label and is decorative. Pointer gestures have range or arrow equivalents. The map supports arrows and Space. The search dialog accepts Ctrl+K or Cmd+K, Enter and Escape. Announcements exclude animation frames. Clicking a GIF link is deliberate. Reduced motion suppresses glints, zoom transitions and continuous playback. Avoid blocking reveals or hijacking scroll.
