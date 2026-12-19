---
title: "The Ceiling Was Software. The Limits, Imagination."
description: "Two weeks ago I wrote that my Intel Arc Pro B70 had hit its ceiling. Then I gave it a new brain: Rune 4, running Qwen4-35B, writes 2.5× faster on the exact same card."
seoTitle: "Qwen4-35B on an Intel Arc Pro B70: 2.5× faster on the same card"
seoDescription: "I thought my Intel Arc Pro B70 had hit its ceiling. Then Rune 4, running Qwen4-35B, wrote 2.5× faster on the exact same card. Here's what changed."
date: 2026-12-08
tags: [homelab, intel-arc, llama.cpp, rune-ai, qwen, beginners]
draft: false
---

Two weeks ago I wrote that [my B70 had hit its ceiling](/blog/pushing-the-b70-four-tries-one-lesson/). I tried a newer llama.cpp, a bigger memory, more power and a smaller model file, and none of it made Rune faster. My conclusion was that Rune was about as fast as this card goes.

I was wrong about where the ceiling was.

This week I added **Rune 4** to my homelab. Same Intel Arc Pro B70. Same Thunderbolt enclosure. Same little Linux server. And it writes **2.5 times faster** than the Rune I had before.

## Meet Rune 4

Rune 4 runs a new model called **Qwen4-35B-A3B**. Three things make it different from what I was running before.

**1. It's a "team of specialists."** Older models like my previous one (Qwen3.8-27B) are *dense*: every part of the model works on every single word. Qwen 4 is a **mixture of experts**. Think of it as a big team where only a few specialists are called in for each word. The whole model has about 35 billion parameters, but only about **3.8 billion** do the work for any one word. Less work per word means much faster writing.

**2. It keeps a big "cheat sheet" in system RAM.** Qwen 4 comes with a huge lookup table it calls an **Engram**, about 20 GB. Instead of putting it on the graphics card, I load it into my server's regular memory (it has 64 GB). The card's own 32 GB stays free for the main model.

**3. It can see.** Reading pictures is built in, and it runs on the B70.

## The numbers

Here's Rune 4 against my two previous setups, all on the same card:

| | **Rune 4** (Qwen 4) | Rune (Qwen 3.8) | Rune Fast (vLLM) |
|---|---|---|---|
| Writing a short answer | **87.5 tokens/s** | ~35 | ~60 |
| Writing with a long (8K) prompt | **76.4** | ~29 | not tested |
| Reading a long prompt | **~2,400 tokens/s** | ~640 | not tested |
| Reading a picture | **1.4 s** | 4.3 s | can't see pictures |
| Time to swap in | **14 s** | ~28 s | ~165 s |

(A token is roughly three-quarters of a word.)

That's **2.5× faster writing** and almost **4× faster reading** than my old Rune. It even beats Rune Fast, the vLLM setup I was so excited about in [Ten for Ten](/blog/ten-for-ten-bios-update-brought-vllm-back/), and it swaps in 12 times quicker and can still read pictures.

All the details and test settings are on the [benchmarks page](/benchmarks/).

## The moment

I'd heard the speed claims. But numbers on a chart are cheap. Here, we deal with real tests.

So I ran mine. And I was in awe. I blink, and the answer is nearly complete.

It felt like watching Usain Bolt break the 100 m world record back in 2009. You know it's going to be fast, and it's still faster than you were ready for. The Qwen family has blown me away yet again. I've heard people compare this model to Claude Opus, and so far, I believe it. The real test is still ahead (more on that below).

## The re-test I promised

Remember the newer llama.cpp from [Four Tries, One Lesson](/blog/pushing-the-b70-four-tries-one-lesson/)? Its **MTP** (the little built-in "guesser" that drafts the next words) was broken on Intel cards, and I kept that version on disk to re-test later.

To run Qwen 4 I needed an even newer llama.cpp. And in this one, **MTP works again**. It took Rune 4 from 75.9 to **87.5 tokens/s**, and 88% of its guesses were right.

That's why you keep the things that fail, and test again when something changes.

## How I added it without breaking anything

I didn't replace the old Rune. I built Rune 4 **next to it**:

- A **separate copy** of llama.cpp just for Qwen 4. The old one is untouched.
- The old Rune still loads at startup, so there's always something that works.
- A **one-command rollback** in case anything goes wrong.
- Every test run first on a separate "sandbox" server, before Rune 4 went live.

The result: **zero GPU faults**, and nothing I already had stopped working.

**Beginner lesson:** never tear down something that works to try something new. Build the new thing next to it, test it, then switch.

## A first taste of real work

I'm building **Loki**, a desktop pet made with Godot and Rust that can open your apps and find your files. Before Loki becomes Rune 4's big test, I gave it a warm-up. I opened Loki in VS Code, picked Rune 4 in Qwen Code, and asked it to tell me about itself and explain the Rust part of the project.

![Qwen Code in VS Code with Rune 4 explaining the Rust part of the Loki project: a Godot GDExtension built as loki_brain.dll](/images/rune-4-loki-rust-1.png)

It spent 35 seconds looking around the project: seven tool calls, about 64,000 tokens of my code read (most of it cached), and four rounds of thinking. Then it walked me through the whole thing: what the Rust "brain" is, how it plugs into Godot, and what each of its three modules does.

![Rune 4's table of Loki's three Rust modules: apps.rs, files.rs and hotkey.rs, plus the planned phase 4](/images/rune-4-loki-rust-2.png)

Then I asked Claude Opus 5.5 to audit the answer against the real source code. The verdict: **no factual errors.** The structure, all three modules, the find-then-launch trick and my plans for phase 4 were all right. A few spots were simplified:

- Its example, `brain.open_app("spotify")`, was copied from a comment. That method exists, but Loki actually uses `find_app` and then `launch_app` (which Rune explains a few lines later).
- It credited "solid OS bindings," but Loki doesn't use any Windows library. I declared the Windows calls by hand, with only Rust's standard library.
- It listed three folders for the backup file search. There are seven.
- It said "I'm not Rune, I'm Qwen Code." Half right: Qwen Code is the tool, and its instructions tell the model to use that name. The model underneath is Rune 4.

Slightly off is a lot better than completely wrong. Most tech CEOs would kill for that kind of blunder.

## What this means if you're buying a budget card

**The biggest upgrade isn't always new hardware.** Two weeks ago I'd squeezed everything I could out of this card. The thing holding it back wasn't the card. It was the software and the model. A model built to run well on the hardware you already have can beat any tweak.

**System RAM matters now, not just the card's memory.** Models like Qwen 4 can keep part of themselves in your computer's regular memory. My server's 64 GB of RAM is what lets the 20 GB Engram live outside the card. If you're building a box for local AI, don't skimp on system RAM.

**The B70 is still a great budget card.** Its price has more than doubled since launch, and I know that stings. But for 32 GB of video memory, it's still one of the best deals around, and it takes very little setup compared with some of the alternatives.

## What's next

**Rune 4 is my new default.** This week I'm using it as my everyday AI, including through RuneAI, the Android app I built for it.

**The real test is next.** Claude Opus 5.5 set Loki up and laid out the problem, and Rune 4 is going to finish it. Explaining code is one thing; finishing a project is another. That's the real proof: not tokens per second, but whether it can finish real work. I'm waiting on the result with a lot of anticipation, and I'll write about it soon.

**And maybe a bigger memory.** I want to give Rune 4 a bigger context window, so it can hold more of a project in its head at once. But I have to be careful here, because the context window lives on the **card**, not in system RAM. Right now Rune 4 leaves about 3 GB of the card free, and [Rune Deep taught me](/blog/pushing-the-b70-four-tries-one-lesson/) that cutting it too close ends in crashes. I could push some of it into system RAM, but then it has to travel over Thunderbolt for every word, which is much slower. So I'll test it carefully, like everything else.

Two weeks ago I thought I'd found the limit of this card. I hadn't. The ceiling was software. The limits, imagination.

If you're running a B70, or any budget card, and you've tried Qwen 4, [send me your numbers](mailto:irvin.lemus.diaz@gmail.com). I'll add them to the benchmarks with credit.

*Setting up your own B70? I've put everything from this series in order in a [step-by-step beginner's guide](/blog/intel-arc-pro-b70-local-llm-guide/).*
