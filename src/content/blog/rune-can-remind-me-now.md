---
title: "Every Phone Can Set an Alarm. Mine Can Set One With a Job Attached."
description: "Rune, my local AI, can now set reminders that run a check and buzz my phone with the result, make PDF, Word and Excel files, draw charts and edit my notes."
seoTitle: "Local LLM tools: reminders, documents and charts with Qwen"
seoDescription: "My self-hosted AI can now set reminders that run a check and push the result to my phone, make PDF, Word and Excel files, draw charts and edit notes."
date: 2026-12-21
tags: [homelab, rune-ai, godot, android, qwen, tool-calling, beginners]
draft: false
---

Every phone can set an alarm. That's not news.

But this week I asked **Rune**, my self-hosted AI, to "remind me in 5 minutes to check last night's backup." It showed me a card to approve the reminder. Then it offered something better: instead of just reminding me to check, it could *do* the check when the time came and send me the answer.

I said yes. Five minutes later (more on those five minutes below), my phone buzzed:

![Phone notification titled Backup Check: "Checking last night's backup status automatically. Backup verdict: ok. The last nightly backup succeeded and its archive is on the SSD."](/images/rune-reminder-ntfy.jpg)

I didn't check anything. Rune did, on schedule, and told me the result. That's the part I keep telling people about. Here's everything that changed in this round, and how it fits together.

(New here? In [the last post](/blog/rune-built-its-own-toolbox/) Rune learned to use **tools**: small, specific actions like searching the web or running code. This post picks up where that one left off.)

## The new tools

A quick refresher: a **tool call** is when the AI, instead of just answering, asks my app to *do* something and then uses the result. Rune can already search the web, run Python, read my notes and check on its own server. This round added four more.

### Reminders that do the job for you

I can say "remind me tomorrow at 9 to check last night's backup," and Rune schedules a push notification to my phone. It can also **list** what's coming up, and **cancel** a reminder.

The clever part: a reminder can carry a **check** that the server runs at the moment the reminder goes off, with the real result in the notification. Right now there are four:

- **Did last night's backup work?**
- **Are there system updates waiting?**
- **Which AI model is loaded right now?**
- **How's the server doing overall?** (status, GPU temperature, backup drive)

The check happens when the reminder fires, not when I set it, so the answer is always fresh. I confirmed that in the code, not just from what Rune told me. More on why that matters below.

- Listing doesn't need my approval, since it only reads.
- Scheduling or cancelling shows a card first, and nothing happens until I tap to approve.

![RuneAI approval card: "Schedule phone reminder? Check last night's backup (in 5.0 min)", with Schedule and Skip buttons](/images/rune-reminder-card.jpg)
- Reminders are saved on the server, so a restart doesn't lose them. They arrive through my own self-hosted notification server, not a third-party service.

I tested it end to end: Rune set the reminder, the server waited, ran the backup check, and my phone buzzed on time with the result.

### Documents on the spot

Rune can now make real files: **PDF, Word (.docx), Excel (.xlsx), CSV and Markdown**. I ask for "a one-page summary of this as a PDF" or "put these numbers in a spreadsheet," Rune shows a card with what it's about to make, and when I approve, the file lands in a `RuneAI` folder on my phone. If I want, it also drops a copy into my notes vault.

This is the one I've used the most. It turns a chat answer into something I can keep, send or print.

### Charts and flowcharts

Ask for a bar, line or pie chart, or a **flowchart**, and Rune draws it as a picture, right in the chat, in the app's dark style. It's also saved to the app's gallery with everything else Rune has made. Drawing a picture doesn't change anything anywhere, so this one doesn't need approval.

### Smarter note search, web clippings and code checks

Three smaller tools rounded this out:

- **Better note search.** Rune's search through my notes now ranks results the way real search engines do, understands that "backups" and "backup" mean the same thing, and pays extra attention to titles and tags. A search across my whole vault took about 80 milliseconds when I measured it, and it uses no extra graphics memory.
- **Clip a web page into my notes.** I can say "save this article to my notes," and after I approve, Rune saves a clean copy with a summary and tags into a Clippings folder.
- **Check my code projects.** Rune can look at the git projects on my server (what changed, the recent history) without touching anything. It's read-only, so it never needs approval.

### Editing my notes (carefully)

Before, Rune could only add notes to one inbox folder. Now it can **create** a note anywhere in my vault, **add to the end** of one, or **replace one section** of it. Every edit shows a preview card first. And there are hard limits:

- It can only touch Markdown notes, never app settings or sync folders.
- It can't reach outside the vault.
- To replace a section, it has to match the exact text it's replacing, and only once, so it can't guess and overwrite the wrong part.
- There's no delete. On purpose.

## Making the app mine

The other half of this round was smaller things that make the app nicer to live with every day:

- **Speed under every answer.** Each reply now shows how many tokens it wrote and how fast, like `84 tok · 58.9 tok/s`. A token is roughly three-quarters of a word. It's a small thing, but it tells me at a glance that everything's healthy.
- **Date dividers** in long chats: Today, Yesterday, Dec 15.
- **Modes come from the server.** The app asks the server which models it has, and I can edit each mode, including its own instructions, in Settings. No more rebuilding the app to add a model.
- **A real Settings page**, plus a first-run setup for a fresh install.
- **Backup and restore** for the whole app, so a new phone doesn't mean starting over.
- **Copy diagnostics**, a button that copies a safe log for troubleshooting.
- **Pick your accent color.** Pure fun, and I'm keeping it.

## Who built it

This round was a mix of Rune and me. Rune, running through the Qwen Code coding agent, did part of the work, the same way it [built its first tools](/blog/rune-built-its-own-toolbox/), and I did the rest.

## Trust, but check

When Rune offered to attach the backup check, its reply said the reminder would "automatically" check the backup and push me the result. My first reaction was: can it actually do that, or is it just saying so? An AI describing what it did isn't the same as proof that it did it.

![Rune offers to attach a backup_status check to the reminder; after I say yes, it reports that it cancelled the plain reminder and scheduled one that will check the backup and push the result to my phone. The speed of each answer shows underneath.](/images/rune-reminder-chat.jpg)

So I checked two ways: I waited for the notification, and I looked at the server code to make sure the check really runs at the time the reminder fires, rather than Rune writing "ok" into the message ahead of time. Both lined up. That's a habit I'm keeping: when a tool says "done," look at the result.

The funny part is that checking cuts both ways. A couple of minutes in, I jumped the gun and decided it hadn't worked. So I checked the server's list of reminders, and there it was, saved with the backup check attached and set to go off at 12:22. It just hadn't been five minutes yet. At 12:22 my phone buzzed, right on time. Rune was right; I was impatient.

## What stayed the same: I approve anything that changes something

The rule from the first round still holds. Tools that only **look** at things (listing reminders, drawing a chart, searching, checking my code projects) just run. Anything that **makes or changes** something (a file, a note, a clipping, a reminder) waits for my tap. Some things it can't do at all, no matter what I approve, like deleting notes.

As Rune gets more capable, that rule matters more, not less.

## What's next

The wishlist hasn't changed much: a share button to send answers to other apps, voice input with a local speech model, and a fingerprint lock for the app.

Rune started as a chatbot on one graphics card. Now it makes documents, draws charts, keeps my notes, and checks on things for me while I'm busy. If you're building something similar for your own local model, I'd love to compare notes. [Drop me a line](mailto:irvin.lemus.diaz@gmail.com).
