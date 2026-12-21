---
title: "Every Phone Can Set an Alarm. Mine Can Set One With a Job Attached."
description: "Rune, my local AI, can now schedule reminders that buzz my phone, make PDFs, Word and Excel files, draw charts and edit my notes, all with a tap to approve."
seoTitle: "Local LLM tools: reminders, documents and charts with Qwen"
seoDescription: "My self-hosted AI can now schedule phone reminders, make PDF, Word and Excel files, draw charts and edit my notes, each behind a tap to approve."
date: 2026-12-20
tags: [homelab, rune-ai, godot, android, qwen, tool-calling, beginners]
draft: true
---

Every phone can set an alarm. That's not news.

But this week I asked **Rune**, my self-hosted AI, to remind me about something, and it did more than set an alarm. It wrote down *what* needed doing, scheduled it, and at the right time my phone buzzed with the task, ready for me to hand back to Rune. One tap to approve, and the reminder is set. One message when it goes off, and the work gets started.

That's the part I keep telling people about. Here's everything that changed in this round, and how it fits together.

(New here? In [the last post](/blog/rune-built-its-own-toolbox/) Rune learned to use **tools**: small, specific actions like searching the web or running code. This post picks up where that one left off.)

## The new tools

A quick refresher: a **tool call** is when the AI, instead of just answering, asks my app to *do* something and then uses the result. Rune can already search the web, run Python, read my notes and check on its own server. This round added four more.

### Reminders that buzz my phone

I can say "remind me tomorrow at 9 to check last night's backup," and Rune schedules a push notification to my phone. It can also **list** what's coming up, and **cancel** a reminder.

- Listing doesn't need my approval, since it only reads.
- Scheduling or cancelling shows a card first, and nothing happens until I tap to approve.
- Reminders are saved on the server, so a restart doesn't lose them. They arrive through my own self-hosted notification server, not a third-party service.

I tested it end to end: Rune set the reminder, the server waited, and my phone buzzed on time.

### Documents on the spot

Rune can now make real files: **PDF, Word (.docx), Excel (.xlsx), CSV and Markdown**. I ask for "a one-page summary of this as a PDF" or "put these numbers in a spreadsheet," Rune shows a card with what it's about to make, and when I approve, the file lands in a `RuneAI` folder on my phone. If I want, it also drops a copy into my notes vault.

This is the one I've used the most. It turns a chat answer into something I can keep, send or print.

### Charts and flowcharts

Ask for a bar, line or pie chart, or a **flowchart**, and Rune draws it as a picture, right in the chat, in the app's dark style. It's also saved to the app's gallery with everything else Rune has made. Drawing a picture doesn't change anything anywhere, so this one doesn't need approval.

### Editing my notes (carefully)

Before, Rune could only add notes to one inbox folder. Now it can **create** a note anywhere in my vault, **add to the end** of one, or **replace one section** of it. Every edit shows a preview card first. And there are hard limits:

- It can only touch Markdown notes, never app settings or sync folders.
- It can't reach outside the vault.
- To replace a section, it has to match the exact text it's replacing, and only once, so it can't guess and overwrite the wrong part.
- There's no delete. On purpose.

## Making the app mine

The other half of this round was smaller things that make the app nicer to live with every day:

- **Speed under every answer.** Each reply now shows how many tokens it wrote and how fast, as `tokens · tok/s`. A token is roughly three-quarters of a word. It's a small thing, but it tells me at a glance that everything's healthy.
- **Date dividers** in long chats: Today, Yesterday, Dec 15.
- **Modes come from the server.** The app asks the server which models it has, and I can edit each mode, including its own instructions, in Settings. No more rebuilding the app to add a model.
- **A real Settings page**, plus a first-run setup for a fresh install.
- **Backup and restore** for the whole app, so a new phone doesn't mean starting over.
- **Copy diagnostics**, a button that copies a safe log for troubleshooting.
- **Pick your accent color.** Pure fun, and I'm keeping it.

## Who built it

This round was a mix of Rune and me. Rune, running through the Qwen Code coding agent, did part of the work, the same way it [built its first tools](/blog/rune-built-its-own-toolbox/), and I did the rest.

## What stayed the same: I approve anything that changes something

The rule from the first round still holds. Tools that only **look** at things (listing reminders, drawing a chart, searching) just run. Anything that **makes or changes** something (a file, a note, a reminder) waits for my tap. Some things it can't do at all, no matter what I approve, like deleting notes.

As Rune gets more capable, that rule matters more, not less.

## What's next

The wishlist hasn't changed much: a share button to send answers to other apps, voice input with a local speech model, and a fingerprint lock for the app.

Rune started as a chatbot on one graphics card. Now it makes documents, draws charts, keeps my notes and reminds me what to do next. If you're building something similar for your own local model, I'd love to compare notes. [Drop me a line](mailto:irvin.lemus.diaz@gmail.com).
