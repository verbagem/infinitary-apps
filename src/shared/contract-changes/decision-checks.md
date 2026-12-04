# A provider's decision model is asked one test question on a pick

Setting the decision model to a provider's model asks that model one fixed test question first, and the setting is saved only when it answers with a choice.
The Decisions view's provider row may carry `check`, what the newest pick's test question came to: `answered`, `refused` or `unreachable`, with a short `reason`.
A provider's model may carry `refused: true` when its test question was refused on this home and no later one passed.
A home sends both only to a view that lists this change.
A view from before reads the view without them, and sees the setting unchanged after a refused or unreachable pick.
