---
name: open-pr
description: Finish a change in this blog and open its pull request - run the checks, tick each AC with evidence, fill in the template, ask, push. Use at the end of feature, fix-bug and maintain, or for "tạo PR", "mở PR", "đánh AC", "open the pull request". Never pushes without a yes and never merges.
---

# Open the pull request

1. **Run the checks** in `docs/WORKFLOW.md`, section "Checks before the pull request". Do not repeat one that passed on the same code.
2. **Compare with Gate 1.** Everything in `git diff origin/main...HEAD` belongs to the approved plan. Take out what does not.
3. **Fill in** `.github/pull_request_template.md` and save it to a temporary file outside the repository. List every AC of the change, one per line:

   ```
   - [x] AUTH-07: a wrong password shows the message of the API. Evidence: POST /login with "x" gave 401, the toast showed "Email hoặc mật khẩu không đúng".
   - [ ] AUTH-12: two tabs share one refresh. Not checked: needs a second browser profile.
   ```

4. **Check the text** the way CI does:

   ```
   PR_BODY_FILE=<file> BASE=origin/main node .github/scripts/check-pr.mjs
   ```

5. **Read it as a stranger would.** The repository is public: no secret, no personal data, no unfixed hole (H7).
6. **Report and ask.** Show the AC with evidence, what was not checked and what you left alone. Ask for a yes to push and open the pull request.
7. **After the yes,** commit what is left, push the branch and open the pull request with that text. Without `gh`, give the user the compare link and the text.
8. **Stop.** A person merges. When review comments arrive, check each one against the code, fix it on the same branch, and update the AC evidence it affects.
