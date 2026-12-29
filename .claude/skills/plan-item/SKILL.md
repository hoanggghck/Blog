---
name: plan-item
description: Take one item of docs/OPTIMIZATION_PLAN.md, check that it is still open, reproduce it and carry it out through feature, fix-bug or maintain. Use when the user names a plan task or finding by id (0.4, 1.1, S3, D2, P1), or says "làm mục 0.4", "làm tiếp plan", "fix D2", "do the next plan item". Never pushes without a yes.
---

# Work on one plan item

The plan is `docs/OPTIMIZATION_PLAN.md`. It is git-ignored, so a worktree does not have it: read it from the main checkout, which `git worktree list` prints first.

1. **Read the item.** A task (`0.4`) is in section 4. A finding (`D2`) is in section 2; search section 4 for the task that fixes it. Read its order constraints in section 5. If the user named none, take the first unfinished task and say which one.
2. **Check it is still open.** Look for work in progress with `git worktree list`, `git branch -a` and `git log --all --oneline`, then confirm the problem in the current code. If another branch already covers it, or a task it depends on is not merged, stop and say so.
3. **Reproduce the problem first.** Findings marked **Run** were reproduced by execution, so do it again and keep the output. For **Read** findings, prove the problem from the code or a request.
4. **Continue with the skill for its kind**: `feature` when behaviour changes, `fix-bug` for a defect, `maintain` for the rest. Take the AC from the item's "Done when" line or its row in section 6. The plan is not Gate 1: send that message and wait for a yes. If the plan is wrong or a better fix exists, say so there.
5. **At the end, report** the item id beside the AC, and which item is next.

Commits and pull requests must not cite the plan or describe an unfixed hole. Describe the behaviour that changed.
