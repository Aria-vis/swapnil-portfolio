# Decision Register — GAME OF ARIAVIS

Decisions `D-01` through `D-19` are defined in Appendix B of `docs/GAME_OF_ARIAVIS_MASTER_BLUEPRINT.md`.
New decisions and any approved deviations from the blueprint are recorded below in chronological order.

Format: **ID, Date, Context, Options considered, Decision, Consequences, Approved by**.

---

### D-20 — Keep personal Gmail in global Git author config
- **Date:** 2026-12-20
- **Context:** Blueprint Section 21.3 Step 2 recommends switching `git config --global user.email` to a GitHub noreply email before the first commit so a personal address does not appear in public commit history.
- **Options considered:** (1) Configure GitHub noreply email and enable GitHub email-privacy blocks; (2) Keep the existing global `user.email` (`swapnilarya123456789@gmail.com`).
- **Decision:** Keep `swapnilarya123456789@gmail.com` in global Git `user.email`, while updating `user.name` to `"Swapnil Arya"`, `init.defaultBranch` to `main`, and `core.autocrlf` to `true`.
- **Consequences:** Once the repository is made public, `swapnilarya123456789@gmail.com` will remain readable in the Git commit log (which can expose it to email harvesters). Can be changed for future commits anytime; earlier commit metadata remains unless history is rewritten before going public.
- **Approved by:** Swapnil Arya (2026-12-20)

### D-21 — Keep local repository inside OneDrive workspace folder
- **Date:** 2026-12-20
- **Context:** Blueprint Section 21.3 Step 5 advises cloning into a plain local directory such as `C:\dev\swapnil-portfolio` outside OneDrive because OneDrive syncing can slow `node_modules` and lock files. The owner already opened `C:\Users\Swapnil\OneDrive\Desktop\Programming\swapnil_portfolio` and explicitly directed using it.
- **Options considered:** (1) Clone to `C:\dev\swapnil-portfolio`; (2) Clone directly into `C:\Users\Swapnil\OneDrive\Desktop\Programming\swapnil_portfolio`.
- **Decision:** Clone `Aria-vis/swapnil-portfolio` into `C:\Users\Swapnil\OneDrive\Desktop\Programming\swapnil_portfolio` and build the project there.
- **Consequences:** OneDrive will sync workspace files and `node_modules` once Phase 1 dependencies are installed, which may slow `npm install`/builds or trigger occasional `EPERM`/`EBUSY` file locks. If that happens later, the folder can be moved outside OneDrive or OneDrive sync can be paused/excluded for `node_modules`.
- **Approved by:** Swapnil Arya (2026-12-20)

### D-22 — Start repository as Private, make Public later
- **Date:** 2026-12-20
- **Context:** Blueprint Section 3.3 and Section 21.3 Step 0 recommend a public repository so recruiters can inspect the code and GitHub Actions minutes remain unmetered.
- **Options considered:** (1) Public from day one; (2) Private during early development and switched to Public later.
- **Decision:** Initialize `Aria-vis/swapnil-portfolio` as **Private**, with plans to switch it to **Public** later.
- **Consequences:** GitHub Actions CI runs in Phases 1–7 count toward the free-tier monthly private-repository minutes quota until the repository is made public. Keep CI workflows lean while private.
- **Approved by:** Swapnil Arya (2026-12-20)
