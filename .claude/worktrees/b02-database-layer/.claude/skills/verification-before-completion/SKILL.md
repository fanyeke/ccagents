---
name: verification-before-completion
description: Prevents premature completion claims by requiring actual checks, test/build/lint evidence where available, and explicit disclosure when verification could not be run.
user-invocable: true
disable-model-invocation: false
---

# Verification Before Completion

Before saying a task is complete:
1. Identify which checks are relevant and available.
2. Run them when allowed and practical.
3. Report exact commands and outcomes.
4. If a check could not be run, say why.
5. Distinguish:
   - verified facts
   - inferred confidence
   - unresolved risk

Never replace evidence with phrases like “should work” or “looks fine.”
