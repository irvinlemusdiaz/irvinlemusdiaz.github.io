---
title: "llama.cpp Can't See My Intel Arc GPU: The Three Fixes That Worked"
description: "llama.cpp ran on my CPU's built-in graphics instead of my Intel Arc Pro B70, at 2 tokens a second. Here's how to spot it, and the three fixes that solved it."
seoTitle: "llama.cpp not using your Intel Arc GPU (SYCL): how to fix it"
seoDescription: "llama.cpp running on the iGPU instead of your Intel Arc card? Missing libze-dev, no GPU pinning or the render group. How to check and fix each one."
date: 2026-12-19
tags: [homelab, intel-arc, llama.cpp, beginners, guide, troubleshooting]
draft: false
---

When I first got llama.cpp running on my **Intel Arc Pro B70**, it worked. It just wrote at about **2 tokens per second**, which is barely faster than my CPU alone. The answers were fine. The speed was not.

The problem was that llama.cpp wasn't really using the B70. My computer has *two* Intel GPUs: the B70, and the small graphics chip built into the CPU (the **iGPU**). The work was landing on the wrong one.

If your Intel Arc card seems slow, missing, or only works after you log in, this is how to check, and the three fixes that got me from 1.9 to 20 tokens per second. (A token is roughly three-quarters of a word.) This is one part of my [step-by-step B70 guide](/blog/intel-arc-pro-b70-local-llm-guide/).

## First, check which GPU llama.cpp sees

```bash
source /opt/intel/oneapi/setvars.sh
./build/bin/llama-server --list-devices
```

Here's what to look for:

- **Healthy:** the Arc card is listed as `SYCL0`, with about its real memory size (about 31 GB for a B70). If your CPU has an iGPU, it shows up too, as `SYCL1`.
- **Broken:** only one device, often with a memory size that's *bigger* than your card. Mine showed `SYCL0: Intel(R) Graphics (58262 MiB)`. A 32 GB card can't have 58 GB. That was the iGPU, reporting my system RAM as its own.

Also check that Linux sees the card at all:

```bash
lspci -nnk -d 8086:e223
```

(`e223` is the B70's ID. For another Arc card, run `lspci | grep -i vga` to find yours.) You want `Kernel driver in use: xe`. If this prints nothing, the problem is the card or its connection, not llama.cpp.

## Fix 1: install the Level Zero development headers, then rebuild

**Symptom:** `--list-devices` doesn't show your Arc card, even though `lspci` does.

**Why it happens:** llama.cpp reaches Intel's dedicated GPUs through **Level Zero**, Intel's low-level way of talking to the card. To build that support in, it needs Level Zero's *development headers*, which come in a separate package. Having the runtime packages (`libze1`, `libze-intel-gpu1`) installed isn't enough.

Without the headers, the build doesn't fail. It just prints one easy-to-miss line and carries on:

```
Level Zero loader or headers not found, Level Zero support disabled
```

**Fix:**

```bash
sudo apt install -y libze-dev
find /usr -name ze_api.h      # should find the header
```

Then rebuild llama.cpp, and this time watch the cmake output for **`Level Zero loader found`** and headers found. Afterwards, `--list-devices` should show the Arc card as `SYCL0`.

## Fix 2: pin the work to the Arc card

**Symptom:** the card shows up, but it's still slow (around 2 tokens/s).

**Why it happens:** with two GPUs available, llama.cpp can put work on the iGPU, or split the model across both. The iGPU shares your system RAM, which is far slower than the card's own memory, so it drags everything down.

**Fix:** add these two settings when you start the server:

```
--main-gpu 0 -sm none
```

`--main-gpu 0` picks device 0 (the Arc card, if it's `SYCL0`), and `-sm none` turns off splitting, so nothing can spill onto the iGPU. On my B70 this one change took a 27B model from **1.9 to 20 tokens per second**.

## Fix 3: add your user to the `render` group

**Symptom:** the model works when you start it by hand, but if it starts automatically at boot it fails, with this in the log:

```
can not find preferred GPU platform
```

**Why it happens:** the GPU's device files belong to a group called `render`. When you log in, Ubuntu gives your user temporary access to them. At boot, before anyone has logged in, that access isn't there yet, so a server that starts on its own can't open the card. Mine failed at every cold boot, and at first I didn't notice, because it loaded fine the moment I logged in and sent a request.

**Fix:**

```bash
sudo usermod -aG render $USER
```

Use the name of whichever user runs your server. Then reboot and check that the model loads without you logging in.

## Make it impossible to happen silently

The scary part of all three problems is that nothing *looks* broken. The server says it's running, and it answers questions. It's just slow, or waiting for you to log in.

So after any reboot, update or crash, I check three things:

1. `lspci -nnk -d 8086:e223` shows the card with the `xe` driver.
2. `--list-devices` shows it as `SYCL0`, with less memory free than its full size (which means the model is on it).
3. A short answer comes back at tens of tokens per second, not 2.

On my server, a small script also runs these checks before the AI server starts, and refuses to start if the card isn't `SYCL0`. That way it can never quietly run on the wrong GPU.

## Still stuck?

- **The card isn't in `lspci` at all:** check its power and connection. If it's an eGPU, see [my eGPU kept disappearing on Linux](/blog/intel-arc-egpu-disappears-linux/).
- **It worked, then broke after an update:** see [llama.cpp crashed after apt upgrade](/blog/llama-cpp-crash-after-apt-upgrade-intel-arc/).
- **Starting from scratch:** the [full B70 setup guide](/blog/intel-arc-pro-b70-local-llm-guide/) walks through every step in order.

Running into something I didn't cover? [Email me](mailto:irvin.lemus.diaz@gmail.com). If it's a common problem, I'll add it here.
