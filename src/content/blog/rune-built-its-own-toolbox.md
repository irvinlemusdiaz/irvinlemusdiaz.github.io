---
title: "Rune Built Its Own Toolbox (One Failed Test at a Time)"
description: "Until this week, my local AI could only talk. Now it searches the web, runs code, reads my notes and checks on its own server, and it helped build those tools itself."
seoTitle: "Giving a local Qwen LLM tool calling: Rune built its own toolbox"
seoDescription: "My local AI could only talk. Now it searches the web, runs code, reads my notes and checks its own server, and it helped build those tools itself."
date: 2026-12-16
tags: [homelab, rune-ai, godot, android, qwen, tool-calling, beginners]
draft: false
---

Until this week, Rune could only talk.

Ask it what's new in Godot, and it would tell you it doesn't have internet access. Ask it whether the server was running hot, and it had no way to check. Ask it about something we discussed last week, and it had no idea, because every chat started from zero.

Now it can **do things**. From the RuneAI app on my phone, Rune can search the web, read pages, run code, search my old chats, remember things about me, read my notes and check on its own server. It can use several tools at once and chain them together to get to an answer.

And the part that still makes me grin: **Rune helped build those tools itself.**

## What's a "tool call"?

A language model can only do one thing: write text. It can't open a website or read a file on its own.

A **tool call** is a trick that gets around that. Along with my question, the app sends Rune a menu of tools it's allowed to use. If Rune decides it needs one, instead of answering, it writes a short, structured request, something like *"run `web_search` with 'Godot 4.7 release notes'"*. The app runs the tool, hands the result back, and Rune carries on with real information in front of it.

Think of a chef who can't leave the kitchen, but has runners. The chef can't go to the market, but they can send someone to get exactly what they need.

Qwen 4 is very good at this, and it can ask for **several tools at once**.

## What Rune can do now

I built it in three tiers, each one tested before the next.

**Tier 1: on the phone**
- **Check the server**: temperatures, GPU power, which model is loaded.
- **Search my saved chats**, so "what did we decide about X last week?" finally works.
- **Remember things across chats**, and forget them when I ask. I can see and clear every memory in Settings.
- **Make a picture in the middle of a chat** (it asks first, because drawing swaps the image model onto the card).

**Tier 2: on the server**
- **Search the web privately**, and **read web pages** as clean text.
- **Run short Python code** in a locked-down sandbox. Great for math it shouldn't do in its head.
- **Search and read my Obsidian vault** (my notes, synced to the server), and **add a note to my inbox folder** (it asks first).

**Tier 3: homelab helper**
- **Read files I attach**: PDFs, Word, Excel, PowerPoint, code and text files.
- **Run a short list of maintenance jobs** on the server: check for updates, read a service's logs, free up the GPU. Each one asks first.
- A **gallery** of every picture it has made, saved inside the chats they came from.

## Teamwork: several tools, several rounds

This is the "THIS IS HUGE" part. Rune doesn't just call one tool and stop.

- **At the same time:** if a question needs three things, it asks for all three at once. In one of my first live tests it checked the server, searched my saved chats and saved a new memory, in a single round.
- **In a chain:** it can look at what came back and decide what to do next, up to 8 rounds in a row. Search the web, pick the best results, read those pages, then answer with sources.

Here I asked it to check my server for updates and read the recent logs. Once I tapped approve, it ran both tools at once and wrapped both results into one answer:

![RuneAI on Android: Rune runs check_apt_updates and service_logs in the same turn, reports 34 pending updates and healthy logs, then declines to apply the updates because its server actions only include a read-only check](/images/rune-tools-2.png)

While it works, little pills show up under its reply, like **Searched the web ▸** or **Ran Python ▸**. Tap one to see exactly what it did. I like that a lot: nothing is hidden.

## Rune helped build itself

I built all of this with **Qwen Code** in VS Code, and the model behind Qwen Code was Rune 4, running on the same B70. So Rune helped write the code that lets Rune use tools.

It wasn't magic on the first try. It was **trial and error**, with tests to catch the errors:

- Every new piece was tested in Godot against **fake servers** first: 14 out of 14 checks for the tool loop, 10 out of 10 for web search, 9 out of 9 for Python, 15 out of 15 for file attachments.
- The web page reader has **27 offline checks** of its own, most of them making sure it can't be tricked (more on that below).
- Testing caught real bugs. One example: if the connection dropped in the middle of an answer, the app treated the half-finished answer as complete. Now it picks up where it left off, or clearly marks the answer as cut off.

The trial and error happens inside a chat too. When Rune writes Python and it crashes, it reads the error message, fixes its own code and runs it again, just like I would.

## Keeping it safe

Giving an AI tools means thinking about what could go wrong. Here's what I did:

- **Searches stay private.** The search engine (SearXNG) runs on my own server, and only the server can reach it. It asks the big search engines on my behalf, with no account and no cloud AI service in the middle.
- **The page reader stays outside my house.** It refuses to visit addresses on my home network, so a sneaky web page can't trick Rune into poking at my own devices.
- **Python runs in a throwaway box**: no internet, can't change anything, and gone after 10 seconds.
- **Anything that changes something asks first.** Drawing a picture, saving a note or running a server job pops up an approve-or-skip card. Notes can only be added to one inbox folder.
- **Server jobs come from a short, fixed list.** Rune can't type whatever it wants into my server. Secret keys are blanked out of the logs before Rune sees them.
- **Nothing gets logged.** The tools service doesn't record my searches or the pages Rune reads.

You can see the server-job rule working in the screenshot above. Rune offered to apply the updates, but when I said "apply the updates," it said no. The only update job on its list is a read-only check, so it handed me the commands to run myself. It knows its own limits, even when it's thinking to itself:

![Rune checks for updates, finds none, and its visible thinking notes that it can't apply updates anyway](/images/rune-tools-1.png)

That's exactly what I want from something with access to my server: helpful, but on a short leash.

## What I learned

**Tools beat speed.** Last week I was thrilled about 87 tokens per second. But a fast model that can't look anything up is still guessing. Tools are what turned Rune from a fun demo into something I actually reach for.

**Start read-only.** Tier 1 could only look at things. Anything that writes or changes something came later, and always behind an approval tap.

**Test against fakes before going live.** Fake servers let me break things on purpose, safely. By the time something reached my phone, it had already failed a few times on my desk.

## What's next

My wishlist: a share button to send answers to other apps, voice input with a local speech model, and a fingerprint lock for the app.

Rune started as a chatbot on a budget graphics card. Now it searches, reads, calculates, remembers and checks on its own server, and it helped write the code to do it. Not bad for a model that couldn't look anything up last week.

If you're building tools for your own local model, or you're curious how any of this works, [drop me a line](mailto:irvin.lemus.diaz@gmail.com).
