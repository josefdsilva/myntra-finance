<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules
- Tests import from `bun:test` and run with `bun test <file>`; why: vitest types are not installed, so a vitest import fails the typecheck.
- "Clear past history" (`clear_household_history`) and "Start fresh" (`reset_household`) are server-only database functions called with the verified owner's id; a new household table holding activity/history must be added to the clear function's delete list, and setup tables left out; why: the clear action keeps setup and removes only activity.
- Project balances are `initial_balance` + funding + movements; any action that deletes funding history must first fold the balance into `initial_balance`; why: balances must survive history removal.
- A project's monthly amount comes only from `projectMonthlyNeed` in `src/lib/project-need.ts`, fed the project's current balance; funding "this cycle" is matched by `confirmed_at` inside the cycle window, never by the `period` key; why: screens disagreed and re-asked for money already saved, and a corrected cycle start orphaned period keys.
