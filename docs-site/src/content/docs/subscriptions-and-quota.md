---
title: Subscriptions and allowance
description: How to add your AI subscriptions, read how much of your plan's allowance is left, and what your crew does when it runs out.
---

Your first mate and your crew work through the AI subscriptions you already have.
You manage them in Settings, under **Intelligence**, in the **AI subscriptions** list.

## Add a subscription

1. Open Settings and choose **Intelligence**.
2. At the foot of **AI subscriptions**, under **Add account**, choose your provider: Codex, Grok, Claude, Kimi Code, Copilot, OpenCode Go, OpenRouter or Amazon Bedrock.
3. Sign in the way the provider asks.
   Some open your browser, some show a code to enter on their site, and some take a key you paste.
4. When the sign-in finishes, the new account appears in the list.

You can add more than one account of the same provider.
Its button then reads **Add another Codex account**, for example.

## Name your accounts

Each account has a label, so you can tell a personal account from a work one.
When the sign-in does not name the account, a name box opens so you can type one.
To change it later, open the account's menu and choose **Rename**.

A Claude account is different.
Each one signs in through Claude Code's own sign-in in your browser, into a Claude Code folder of its own in your home folder, beside Claude Code's own, so you can add more than one.
Its row shows who is signed in and their plan, and it has no **Rename**.
Its row also says which login it uses: one signed in for Infinitary only, or the Claude sign-in your terminal uses.
A subscription's limits assume ordinary use by one person.
Each must be your own Claude subscription, and the same Claude account cannot be added twice.
A Claude account added before this keeps using your Terminal's Claude login until it signs in once more; a card asks for that sign-in, and your Terminal's login stays as it is.
Your own Claude Code setup, such as your instructions, skills and plugins, still comes from your Claude Code folder.

When a Claude account runs out of allowance, the tasks on it move by themselves, between turns, to the Claude account of the same kind with the most allowance left, and each conversation carries on there.
Your first mate moves the same way, and Activity says so each time; nothing moves back when the first account resets.
If only a Claude account of the other kind has allowance, the work waits for the reset, and your first mate offers on a card to move it there.
A work seat, such as a Claude Team or Enterprise plan, and a personal plan are kept apart: your crew never moves between them by itself.

## More than one Claude subscription

On this computer, add one Claude account for each Claude subscription you have: each signs in to a folder of its own, as above, so your crew can use them side by side.

A computer that runs work for you holds its Claude accounts the same way.
Under that computer in **Settings → Intelligence**, press **Claude** under **Add account**, open the link, sign in to Claude in your browser, and paste the code Claude shows into the box: it goes to that computer once.
Each account keeps its login in a folder of its own there, so the Claude sign-in a terminal there uses stays as it is.
To add another Claude subscription there, press **Add another Claude account** and sign in the same way.
Work that runs on that computer uses its own Claude accounts, the account set to **Prefer for crew work** first, then the one with the most allowance to spend.
A work seat and a personal plan stay apart there too: a project's work starts on an account on the same side as the project's other work.
When an account there runs out mid-task, the tasks on it move by themselves, between turns, to another Claude account there of the same kind with allowance left, and the work stays on that computer.
When only an account there of the other kind has allowance, your first mate offers on a card to move the waiting work to it.
That includes work that has not started yet because its side has no allowance left.
**Disconnect** signs that account's folder out there.

A Claude account connected there before this keeps the terminal's sign-in, with **Claude sign-in on** and that computer's name under its name.
Your first mate asks once on a card to sign it in once more: press **Sign in**, open the link and paste the code, and the account moves into a folder of its own there.
The card names the organization the account last signed in under, and asks again if a sign-in leaves the account on the terminal's sign-in.
See [A computer that runs work](/your-other-computers/#a-computer-that-runs-work).

Each Claude account must be your own subscription.
Anthropic's terms don't allow sharing a sign-in, and its plan limits assume ordinary, individual use.

## Your Google AI plan through Antigravity

If Google's Antigravity is installed on your computer, **Add account** also offers **Antigravity**, so your crewmates can work on the Gemini models in your Google AI plan.
Your first mate can run on it too: pick a Gemini model under **First mate model**.
While it runs on Antigravity, your first mate does not read Gmail, Calendar or other Google content itself, because Antigravity keeps its own copy of the conversation, which **Delete Google content** cannot reach; your crewmates still read it.
Before you sign in, Infinitary shows what Google's terms say: they let another app run Antigravity unchanged, and if Google decides a use breaks its terms, it can suspend your Antigravity access, which you can appeal.
Antigravity's own Google sign-in signs you in, so Infinitary never sees your password or tokens, and you can connect one Antigravity account.
If Antigravity is already signed in on your computer, **Sign in with Google** uses that sign-in without opening Google's page, and the account shows your plan, such as Antigravity Starter Quota.
Infinitary asks Antigravity which Gemini models your plan offers when it starts, every few hours and when you open **Intelligence** in Settings, without sending a message, so a model Google adds to your plan shows up on its own.
To use another Google account, choose **Sign in with another Google account** in the account's menu; it also switches the account Antigravity uses in your terminal.
Its allowance is read every five minutes while your crew or first mate works on it, and when you open **Intelligence**.

## Read your plan's allowance

<img class="picture-dark" src="/pictures/subscriptions-dark.webp" alt="Settings, Intelligence section: two accounts in AI subscriptions, Codex and Claude, each with a session meter and a weekly meter, and one saved reset on the Codex account, then the Add account buttons, the Connection file row and First mate model." width="1048" height="524" />
<img class="picture-light" src="/pictures/subscriptions-light.webp" alt="Settings, Intelligence section: two accounts in AI subscriptions, Codex and Claude, each with a session meter and a weekly meter, and one saved reset on the Codex account, then the Add account buttons, the Connection file row and First mate model." width="1048" height="524" />

Each account shows a small meter for every allowance its provider has, such as a session and a week.
The number is how much is left.
Rest the pointer on a meter to see when it resets.

- The bar turns amber when you are ahead of the clock: spending faster than an even pace would last until the reset.
- The number turns amber below half, and red below a fifth.
- Beside the meters, one word sums up the account: **on pace**, **empty in** a time, or **empty now**.
- **as of 3h ago** means the last reading is old, so its numbers are dimmed.
  A Claude reading stays old while Claude refuses the saved sign-in or asks Infinitary to wait, since Infinitary then stops reading it.
  It is read again once the sign-in changes or work runs on that account, after Claude's wait, or when you press **Refresh**.
  While Claude refuses the sign-in, Infinitary also asks Claude Code to renew it every 30 minutes, and reads it again once it does.
- A dash means that allowance was not read.
- A Codex account that holds [saved resets](#saved-codex-resets) says how many under its meters.

**Refresh**, at the top of the list, reads every allowance again.
Infinitary does not read an allowance for OpenRouter or a custom API, and the row says so.
Amazon Bedrock is billed by use on your AWS account; its row shows this month’s estimate from work Infinitary recorded.

## Amazon Bedrock through your organization

When you add Amazon Bedrock, Infinitary asks where its requests should go: **Straight to AWS** or **My organization's address**.
Type your organization's address, and Infinitary shows its host and the network it is on: this computer, your organization's network or the public internet.
Press **Send requests there** to approve it.
Requests then go only to that address, only while its name still points to that network, and only when its certificate is one your computer trusts.
Amazon Bedrock requests, those sent straight to AWS included, no longer go through a proxy set in your computer's environment.
If your organization's address signs requests itself, choose **No key: my organization's address signs requests** instead of a profile or key.
When Claude Code on your computer already uses Amazon Bedrock, the sign-in starts with its address, region and profile filled in, and says where they came from.
The account's row then says which address its requests are **sent through**.

## Choose which account does what

Open an account's menu, the three dots on its row, for these choices.
Its settings come first, each with a switch that shows whether it is on; picking one turns it on or off and leaves the menu open.

- **Prefer for crew work** makes your crew use this account first.
  A ✱ marks it.
- **Paused** stops all work on this account while its switch is on.
- **Disconnect** removes the account from Infinitary.

When you have two or more accounts of the provider your first mate uses, Settings lets you pick which one your first mate answers on.
A **firstmate** tag marks that account.

## New models

When a provider starts offering one of your accounts a new model, it appears under **Not in use** in **Models**, and a line in your feed says so.
Infinitary checks each account's models when it starts, about every four hours, soon after your plan changes, and when you open **Intelligence**.
A check sends no prompt, so it uses none of your allowance.
Amazon Bedrock and custom API connections are not checked this way.
To check one account right away, open its **⋯** menu and choose **Check for new models**.
It uses no allowance, and the row then says **Checked just now** or why the check could not run.

## When an allowance runs out

Your crew moves on by itself.
New work goes to a model with allowance left.
If none is left at that level, crew work drops to a weaker model or waits until the allowance resets.

When your first mate's own account runs out, it first moves to another account of the same provider that still has some.
If there is none, a card says **Your first mate has used up its allowance**.
Your words wait, and nothing is lost.
On the card you can choose **Recheck allowance**, move your first mate to another provider, or **Open settings**.
If a recheck finds nothing changed, the card also offers to try your provider again, such as **Try Claude again**, for when your first mate reaches it on another sign-in; if the allowance is still used up, it pauses again.

Some providers can keep answering on credits you set up with them.
For a Claude or Codex account, the menu holds **Keep going on credits**.
Your crew then spends credits only after every included allowance.
Infinitary never buys credits or sets their limit; the provider's own site does.

### Saved Codex resets

ChatGPT can give a Codex account saved resets.
Each one refills an allowance before it resets by itself.
The account's row says how many it holds and where to use one, such as "1 saved reset · use it on chatgpt.com".

While one can be used now, the account's menu holds **Use a saved reset**.
The card that says an allowance is used up says so too, with the same button and a link to the usage page on chatgpt.com.
Infinitary then has Codex on your computer use the reset that expires first.
This needs Codex 0.143 or later, and the first time Codex asks you to sign in to that ChatGPT account.
A used reset cannot be given back.
Activity says what happened, and how many are left.

Infinitary can also use them without a click.
Turn on **Use saved resets on their own** in the account's menu, or on that card; it is off until you do.
Infinitary then uses one only when work waits and no account has room, and only when waiting for the allowance to refill would take long.
Accounts with allowance left always come first.
Activity says each time it uses one.

## Sign in again

A sign-in can lapse.
When it does, the account's row says **sign in again** and shows a **Sign in** button.
Choose it and sign in the way you did the first time.
This renews the same account, with its label and choices kept.
Your first mate also asks on a card, which names the computer when the account is on another computer that runs work.

## Custom API

If your organization runs its own AI server, choose **Custom API** under **Add account**.
Give it a name, the server's address, a key if it needs one, and the models to use.
**Fetch from server** lists the server's models: type in **Filter models** to narrow the list, press a model to add it or press it again to take it away, or press **Add N shown** to add every chat model the list shows.
**Save** checks each model before your crew can use it.
You then choose on the **Models** board whether your crew uses these models.

### Reasoning on your own server

When no **Reasoning profile** fits a model, leave **Find when checking** selected to let Save look for a setting the server follows.
Save keeps a setting only after it observes a change in the model's reasoning and checks the levels the setting offers. It can make up to four extra short discovery requests per model; a paid server may charge for them.
When Save finds a setting, the model's line says **Follows your reasoning level**, or **Reasoning on at every level** when the server only has a switch.
Choose **Model's own · nothing sent** to skip discovery. If you choose it or Save finds nothing, Infinitary sends no reasoning setting.
The **Models** board then shows its reasoning as **Model's own**: the model reasons, or not, as its server decides.
If **Save** sees the model reason anyway, its line shows **Reasons on its own**.

### Connections from a file

If you already keep your connections in a file in Pi's `models.json` format, Infinitary can read them from it.
On the **Connection file** row under **AI subscriptions**, press **Choose file** and pick the file.
Infinitary only reads the file: it never changes it, and it never uses a key written in it.

Each connection the file defines appears marked **From your file** and **Not approved yet**.
Press **Approve**, type this computer's own key and any model size the file leaves out, then **Save**, which checks each model.

Infinitary follows the file after that.
A new name or price applies at once, and a changed limit checks that model again.
A changed address, protocol or header pauses the connection until you press **Approve again**.
A connection that leaves the file is paused, never deleted.
**Stop reading** stops following the file, and the connections you approved stay.

### On your other computers

When another computer runs work for you, a custom connection's row offers **Use**, naming that computer.
You type that computer's own key, and it keeps the key itself; this computer keeps no copy.
With that key it checks the first model this computer already checked, then reuses this computer's checks for the other models its own model list names; it checks any other model itself.
Later changes to the connection follow it there.
See [Your other computers](/your-other-computers/).

## Usage

Settings → **Usage** shows how much your first mate and your crew have used, across every project.
It opens in **Estimated $**; under **Show usage as** you can switch to **Tokens**.
Choose a **Period** and the kind of **Work** to count.
Estimated dollars are a guide to value, not a bill.

**Cost per task** charts what a finished task costs, its reviews included.
Each point is the median of the tasks that finished in the seven days before it, and the band holds the middle half of them.
A line that climbs means tasks are taking more work than before.
**Projects** and **Kinds** narrow it to the work you want to compare.

**Recent tasks** lists what each task used.

Under **Intelligence**, **Ask before a task spends more than** sets an amount.
A task that passes it stops at a safe point and asks you on a card before it spends more.

## Long conversations

When a conversation grows long, your first mate and crew summarize it and carry on from the summary, so each message costs less and still fits the model.
Under **Intelligence**, **Summarize long conversations at** sets where that happens.

- **Automatic** summarizes at 300,000 tokens, or sooner where a model charges more past a lower point.
- **150,000 tokens**, **200,000 tokens**, **300,000 tokens** or **500,000 tokens** summarizes at that number, or at a model's own limit when it is smaller.
- **Each model's limit** summarizes only near each model's own limit, which can be a million tokens.

A lower number costs less; a higher one keeps more of the conversation in full.
When the number you pick lets a model run past a point where its requests cost more, the row names that model and the point.
A conversation already open follows a change at its next message, on your other computers too; a conversation with Claude follows it when it next starts.
