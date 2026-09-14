# StudyAlone Analytics UI Parity Design

## Scope

Complete the first UI-parity batch from `/home/codxbrexx/DS/todo.md` and
`/home/codxbrexx/DS/remaining_work.md` with a targeted change limited to the
analytics summary modal and scene picker modal.

## Design

`ActivitiesSummaryModal` will derive the selected day's focus sessions from
`useHistoryStore`, render them on a 24-hour horizontal timeline, and show the
reference hour labels (`12AM`, `4AM`, `8AM`, `12PM`, `4PM`, `8PM`) plus duration
labels on the vertical axis. Each session becomes an emerald bar positioned by
start time and sized by duration, with safe clamping for overlapping or long
sessions. A compact “Track Your Digital Habits” card will sit below the chart,
using a browser/globe icon, explanatory copy, and a white install CTA that
opens the Chrome Web Store in a new tab.

`ScenePickerModal` will replace the thumbnail title gradient with a flat
translucent black overlay (`bg-black/60`) so the StudyAlone design remains
gradient-free.

Existing modal structure, stores, review sessions, clock-in flow, media/chat
panels, and responsive overflow behavior remain unchanged.

## Validation

Run the frontend Vitest suite, TypeScript no-emit compilation, and the
production build. Confirm no new gradient utility is introduced in the edited
components.
