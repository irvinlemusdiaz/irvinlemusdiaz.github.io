---
title: "How to Run a Local LLM on an Intel Arc Pro B70: A Beginner's Guide"
description: "Everything I learned building a private AI server on one Intel Arc Pro B70 over Thunderbolt: the parts, the setup, the settings and the fixes, step by step."
seoTitle: "Intel Arc Pro B70 local LLM setup: a beginner's guide"
seoDescription: "Set up a private AI server on one Intel Arc Pro B70 with llama.cpp on Linux: parts, build steps, the settings that matter, and fixes for common problems."
date: 2026-12-19
tags: [homelab, intel-arc, llama.cpp, rune-ai, beginners, guide]
draft: false
---

When I started building **Rune**, my self-hosted AI assistant, I couldn't find one guide that took me from "I have this card" to "it answers my questions, fast, every day." So this is the guide I wish I'd had.

It's written for beginners. I'll explain every term the first time it shows up, and every number comes from my own server, with the full test setup on the [benchmarks page](/benchmarks/). If you want the stories behind the lessons, each section links to the post where I learned it the hard way.

**What you end up with:** a private AI that runs on your own hardware, with no subscription, no rate limits, and nothing leaving your house. On my setup the current model writes at **87.5 tokens per second** (a token is roughly three-quarters of a word, so that's faster than you can read), reads pictures in about 1.4 seconds, and plugs into coding tools like Continue and Qwen Code.

## The short version

If you only read one section, read this one:

1. **Use Linux and llama.cpp built for SYCL** (Intel's way of running code on its GPUs). It's the most reliable setup I've found on this card.
2. **Install `libze-dev` before you build.** Without it, llama.cpp can't see the B70 and quietly runs on the wrong GPU.
3. **Pin the model to the B70** with `--main-gpu 0 -sm none`. That one change took me from 1.9 to 20 tokens per second.
4. **Turn on `GGML_SYCL_F16`** when you build. Leaving it off made prompt reading less than half as fast.
5. **Leave free memory on the card.** About 3 GB of headroom is what kept my long sessions from crashing.
6. **Over Thunderbolt, keep the card awake.** Power saving made my card fall off the bus until I turned it off.
7. **Hold your Intel packages** once everything works, so an update can't break it overnight.

The rest of this guide explains each of those, in order.

## What you need

| Part | What I use | Why it matters |
|---|---|---|
| **GPU** | Intel Arc Pro B70, 32 GB | 32 GB of video memory is what lets a good model, its memory of the conversation, and vision all fit on one card. |
| **Connection** | AOOSTAR AG03 eGPU dock over **Thunderbolt 4** | Thunderbolt is slower than a real PCIe slot, but that mostly affects how long a model takes to load, not how fast it writes. |
| **Host computer** | Intel Core Ultra 7 165U, **64 GB RAM** | System RAM matters more than you'd think: my current model keeps a 20 GB lookup table in it. 32 GB will run smaller setups; 64 GB gives you room. |
| **Power** | The dock's built-in 800 W supply | The B70 is rated at 230 W and drew about 235 W under load in my tests. |
| **OS** | Ubuntu 26.04 LTS | The `xe` driver for the card is built into the Linux kernel, so there's no driver to install. |

**About the price:** Intel launched the B70 at $949 in March. I paid $999 at Micro Center in July, and listings have since climbed to about double that, so check a few stores before you buy. The dock was $279.

**eGPU or desktop?** If you have a desktop with a free full-size PCIe slot and a strong enough power supply, use it: you skip every Thunderbolt problem in this guide. I used an eGPU because my daily desktop is a prebuilt whose BIOS locked me out of the alternative (more on that in [Ten for Ten](/blog/ten-for-ten-bios-update-brought-vllm-back/)).

## Step 1: Install Ubuntu and connect the card

1. Install Ubuntu from a USB stick. In the BIOS, set storage to **AHCI/NVMe** (not RAID) and set Thunderbolt security to **allow devices**.
2. If your dock has a mode switch, make sure it's in **eGPU mode**. Mine was set wrong at first, and the card never showed up at all.
3. Update the host's BIOS and Thunderbolt firmware (`fwupdmgr` on Ubuntu). A BIOS update with a Thunderbolt 4 power fix is most likely what stopped my vLLM crashes. **Do firmware updates with the eGPU unplugged** and the host on its own charger.
4. Cold-boot with the dock connected and check that Linux sees the card:

```bash
lspci -nnk -d 8086:e223
```

You want to see `Kernel driver in use: xe`. If the command prints nothing, the card isn't on the bus: check the dock's power and mode, then reboot with it plugged in.

## Step 2: Install Intel's compute packages

These let programs talk to the card. The one marked "critical" is the one that cost me the most time:

```bash
sudo apt install -y intel-opencl-icd libze-intel-gpu1 libze1 clinfo
sudo apt install -y libze-dev    # critical: Level Zero development headers
sudo apt install -y ninja-build build-essential
```

**Why `libze-dev` matters:** the B70 is only visible to SYCL through **Level Zero**, Intel's low-level GPU interface. llama.cpp needs Level Zero's *development headers* when you build it, not just the runtime. Without them, the build quietly turns Level Zero off, and SYCL only sees the small GPU built into your CPU. Everything "works", just painfully slowly.

Next, install **Intel's oneAPI Base Toolkit**, which gives you the compilers (`icx` and `icpx`) and math libraries llama.cpp is built with. Follow the current instructions in [llama.cpp's SYCL guide](https://github.com/ggml-org/llama.cpp/blob/master/docs/backend/SYCL.md). I'm on oneAPI 2026.2.

Finally, add your user to the `render` group, so your AI server can use the card when it starts at boot (before anyone logs in):

```bash
sudo usermod -aG render $USER
```

I missed this one at first. My model failed to load at every cold boot with `can not find preferred GPU platform`, and it only worked once I'd logged in. Log out and back in after running it.

## Step 3: Build llama.cpp for the B70

**llama.cpp** is the engine that actually runs the model. Build it from source so you get the newest B70 fixes:

```bash
git clone https://github.com/ggml-org/llama.cpp
cd llama.cpp
source /opt/intel/oneapi/setvars.sh
cmake -B build -G Ninja \
  -DCMAKE_BUILD_TYPE=Release \
  -DGGML_SYCL=ON -DGGML_SYCL_TARGET=INTEL \
  -DGGML_SYCL_F16=ON \
  -DCMAKE_C_COMPILER=icx -DCMAKE_CXX_COMPILER=icpx
cmake --build build -j"$(nproc)"
```

Two things to check:

- While cmake runs, look for **`Level Zero loader found`** and **headers found**. If it says Level Zero is disabled, go back and install `libze-dev`.
- **`GGML_SYCL_F16=ON` matters.** I once rebuilt without it, and prompt reading dropped from 840 to 363 tokens per second. With it, the same build read at 1,415. ([Four Tries, One Lesson](/blog/pushing-the-b70-four-tries-one-lesson/) has the full story.)

Then check that llama.cpp sees the B70 as the first SYCL device:

```bash
source /opt/intel/oneapi/setvars.sh
./build/bin/llama-server --list-devices
```

The B70 should be **`SYCL0`**, with about 31 GB of memory. If your CPU has built-in graphics (mine does), it will show up as `SYCL1`. That's fine, as long as you never let the model land there.

**Don't move the build folder afterwards.** CMake writes the build folder's full path into the program, and renaming it broke mine with a "shared libraries" error. Build into a new folder instead.

## Step 4: Pick and download a model

A **model** is the AI's "brain": one big file (or a few) you download. Two things decide which one fits:

- **Quantization** is how much the model is compressed. Q4 is smaller and usually faster; Q6 keeps more quality. On this card, the formats Intel's code is tuned for matter more than size: Q6 beat Q5 for speed, and Q4_K_XL was *slower* than Q6.
- **Dense vs. mixture of experts.** A dense model uses every part of itself for every word. A **mixture of experts** (MoE) only calls in a few specialists per word, so it writes much faster on the same card.

What I've run on the B70:

| Model | File size | Writing speed | Notes |
|---|---|---|---|
| **Qwen4-35B-A3B** UD-Q4_K_XL | 23 GiB on the card, plus a 20 GiB lookup table in system RAM | **87.5 tok/s** | My current default. MoE with about 3.8B active parameters per word. Reads pictures. The lookup table lives in system RAM, so I'd want 64 GB. |
| Qwen3.8-27B UD-Q6_K | 22 GB | ~35 tok/s | My previous default. Dense and very reliable, with no lookup table in system RAM. |
| Qwen3.8-27B Q4_0 | 16.1 GB | ~45 tok/s | Fastest dense option, but it couldn't finish a hard coding task. |

Download with the Hugging Face command-line tool (`pipx install "huggingface_hub[cli]"`). For Qwen 4, you need three pieces: the model, the lookup table (Qwen calls it an **Engram**), and the vision file:

```bash
hf download unsloth/Qwen4-35B-A3B-GGUF \
  --include "UD-Q4_K_XL/*" "engram/*Q8_0*" "mmproj-F16.gguf" \
  --local-dir ~/models/qwen4-35b
```

**Faster isn't better if it can't finish.** When I tested Q4_0, it was the fastest file by far, but on a hard coding prompt it "thought" for about 32,000 tokens, twice, and never wrote the answer. Q6 finished with all 71 of its own tests passing. Always test a model on a real task before you trust it. ([Running a 27B model…](/blog/arc-pro-b70-local-llm-server/) has the details.)

## Step 5: Run it

This starts llama.cpp's built-in server, which speaks the same "language" (API) as OpenAI's, so most AI tools can connect to it:

```bash
source /opt/intel/oneapi/setvars.sh
export UR_L0_ENABLE_RELAXED_ALLOCATION_LIMITS=1
export ZES_ENABLE_SYSMAN=1
export GGML_SYCL_ENABLE_VMM=0

./build/bin/llama-server \
  -m ~/models/qwen4-35b/UD-Q4_K_XL/Qwen4-35B-A3B-UD-Q4_K_XL-00001-of-00002.gguf \
  --ple ~/models/qwen4-35b/engram/Qwen4-35B-A3B-engram-Q8_0.gguf_file \
  --mmproj ~/models/qwen4-35b/mmproj-F16.gguf \
  --main-gpu 0 -sm none -ngl 999 -ot per_layer_token_embd=CPU \
  -c 131072 --cache-type-k q8_0 --cache-type-v q8_0 \
  --batch-size 2048 --ubatch-size 2048 --parallel 1 \
  -fa on --jinja \
  --spec-type draft-mtp --spec-draft-n-max 2 \
  --reasoning-budget 20000
```

What each setting does, and what it did on my card:

| Setting | What it does | Effect on my B70 |
|---|---|---|
| `--main-gpu 0 -sm none` | Puts all the work on device 0 (the B70) and never splits it to the built-in GPU | **1.9 → 20 tok/s.** The most important line here. |
| `-ngl 999` | Loads every layer of the model onto the card | Keeps it off the much slower CPU |
| `-c 131072` | The **context window**: how much the model can hold in its head at once (128K tokens) | Bigger needs more card memory. See below. |
| `-fa on` + `--ubatch-size 2048` | **Flash attention**, a faster way to process long prompts, with bigger chunks | Prompt reading +50% in real use, about 2.2 GB less memory |
| `--cache-type-k/v q8_0` | Stores the conversation memory (the **KV cache**) at 8-bit instead of 16-bit | Frees about 3.6 GB, enough to run vision on the card |
| `--spec-type draft-mtp --spec-draft-n-max 2` | **Multi-token prediction**: a tiny built-in "guesser" drafts the next words and the model checks them | 75.9 → **87.5 tok/s** on Qwen 4, with 88% of guesses kept |
| `--ple` + `-ot per_layer_token_embd=CPU` | Loads Qwen 4's 20 GB lookup table (the **Engram**) and keeps it in system RAM instead of on the card | Leaves the card's memory for the model, the context and vision |
| `--mmproj` | The vision file, so it can read pictures | Running vision on the card made pictures ~5× faster (20 s → 4.3 s with Qwen 3.8). Qwen 4 reads one in 1.4 s. |
| `--jinja` | Uses the model's own chat template | Needed for tool calling (letting the model use tools like web search) |
| `--reasoning-budget 20000` | Caps how long the model can "think" before it must answer | Stops endless thinking loops like the one that sank Q4_0 |
| `GGML_SYCL_ENABLE_VMM=0` | Uses llama.cpp's older memory pool | Fixed a crash on real prompts after oneAPI 2026.2 |

These are the exact settings my server runs. If you're on a dense model like Qwen3.8-27B instead, leave out `--ple` and `-ot per_layer_token_embd=CPU`: those two only exist for Qwen 4's lookup table, and they're why system RAM matters for this model.

Once it says it's listening, test it from the same machine:

```bash
curl http://127.0.0.1:8080/health
```

`{"status":"ok"}` means it's ready.

### How much context can you use?

The context number is a promise, not a guarantee. What really decides how far you can go is **how much free memory is left on the card** after the model loads. Check with `llama-server --list-devices` while the model is running.

I learned this with an experiment called Rune Deep: it promised 256K tokens, but with only about 1 GB free it crashed at 92,000 tokens, twice. Plain Rune, with about 2.9 GB free, read 113,000 tokens and found the hidden fact without crashing. **Leave yourself around 3 GB of headroom.** ([Four Tries, One Lesson](/blog/pushing-the-b70-four-tries-one-lesson/) tells the whole story.)

## Step 6: Test it properly

A model that loads isn't the same as a model that works. Before trusting your setup:

1. **Check the speed is real.** A short answer should come back at tens of tokens per second. If you see about 2, it's running on the wrong GPU (go back to `--main-gpu 0 -sm none` and `libze-dev`).
2. **Test with a long prompt.** My early "fast" prompt numbers came from tiny prompts. A prompt of about 8,000 tokens showed the real speed, and it's also what caught a crash that short prompts missed.
3. **Put a timestamp in each test prompt.** llama.cpp remembers prompts it has already seen, so repeating one gives you a fake, too-good number.
4. **Change one thing at a time,** and keep a dated copy of your settings before every change, so you can always go back.

## Step 7: Make it reliable (especially over Thunderbolt)

Getting it running took a weekend. Keeping it running took longer. These are the fixes that stuck.

**Keep the card awake.** When a model stopped, the `xe` driver would put the idle card into power saving, hit a bug, and the card would drop off Thunderbolt a moment later. The fix is to turn runtime power saving off for the card and its two built-in bridges with a udev rule, for example in `/etc/udev/rules.d/90-b70-stay-awake.rules`:

```
ACTION=="add|bind", SUBSYSTEM=="pci", ATTR{vendor}=="0x8086", ATTR{device}=="0xe223", ATTR{power/control}="on"
ACTION=="add|bind", SUBSYSTEM=="pci", ATTR{vendor}=="0x8086", ATTR{device}=="0xe2ff", ATTR{power/control}="on"
ACTION=="add|bind", SUBSYSTEM=="pci", ATTR{vendor}=="0x8086", ATTR{device}=="0xe2f0", ATTR{power/control}="on"
```

This works around a driver bug rather than fixing it, and the card uses a little more power at idle. But my drops stopped.

**Refuse to start without the B70.** "Active (running)" doesn't mean it's on the right GPU. After one long power-off, my server happily loaded the model onto the CPU because the card hadn't come back yet. Now a small script runs before the server starts: it checks that the B70 is on the bus and is `SYCL0`, rescans the bus if it isn't, and refuses to start otherwise.

**Hold your Intel packages.** One routine `apt upgrade` updated oneAPI underneath my compiled llama.cpp, and every real prompt started crashing. Once everything works, freeze those packages:

```bash
dpkg-query -W -f='${Package}\n' 'intel-oneapi-*' | xargs sudo apt-mark hold
```

Normal security updates still install. When you *do* want a newer oneAPI, unhold, upgrade, rebuild llama.cpp into a fresh folder, test, then hold again.

**Never hot-plug the dock.** Shut the host down before you unplug or power-cycle the eGPU.

**Want several models?** I use **llama-swap**, which gives one address for all your models and loads whichever one a request asks for. It's how I switch between my chat model and image generation without touching the server.

## Step 8: Connect your tools

Because llama.cpp's server speaks the OpenAI API, most AI tools connect with just three things: the server's address ending in `/v1`, a model name, and an API key if you set one.

- **Continue** (in VS Code) is a great first step, with chat and an agent mode.
- **Qwen Code** is a coding agent that can read your project, run commands and build files. It's what I use for bigger jobs.

Two warnings from experience:

- **Check the approval mode after every update.** Qwen Code once updated itself into auto-approve and ran a command I never asked for. Keep it on **Ask permissions**.
- **If you reach your server from other devices,** protect it with an API key (llama.cpp's `--api-key-file`) and don't open it to the internet. I use a private network so my phone can reach it from anywhere.

## Troubleshooting

| What you see | Most likely cause | Fix |
|---|---|---|
| About 2 tokens/s | It's running on the CPU's built-in GPU | Install `libze-dev`, rebuild, and use `--main-gpu 0 -sm none` ([details](/blog/llama-cpp-cant-see-intel-arc-gpu/)) |
| Garbage or nonsense output | An old llama.cpp with an Xe2 bug | Build from the latest `master` |
| `--list-devices` doesn't show the B70 | Built without Level Zero headers, or the card isn't on the bus | Check `lspci -nnk -d 8086:e223`, install `libze-dev`, rebuild |
| Model won't load at boot: `can not find preferred GPU platform` | Your user isn't in the `render` group | `sudo usermod -aG render $USER` ([details](/blog/llama-cpp-cant-see-intel-arc-gpu/)) |
| Crashes on real prompts after an update (`GGML_ASSERT` in the memory pool) | A newer oneAPI under an old build | Rebuild, and set `GGML_SYCL_ENABLE_VMM=0` ([details](/blog/llama-cpp-crash-after-apt-upgrade-intel-arc/)) |
| The card disappears after you stop a model | Runtime power saving over Thunderbolt | The stay-awake udev rule above ([details](/blog/intel-arc-egpu-disappears-linux/)) |
| Out of device memory at load | Context, KV cache or MTP doesn't fit | Lower `-c`, use 8-bit KV cache, keep MTP at 2 |
| Long sessions crash partway through | Too little free card memory | Leave about 3 GB free |
| Prompt reading is suddenly slow | Built without `GGML_SYCL_F16=ON` | Rebuild with it |

## Questions people ask

**Is Thunderbolt fast enough?** For writing, yes: once the model is on the card, very little data travels over the cable. It mostly slows down loading. Expect the eGPU-specific problems in Step 7, though.

**Should I use vLLM instead of llama.cpp?** vLLM is fast on the B70: it nearly doubled my old dense model's writing speed, to about 60 tokens per second. But it takes about 165 seconds to load, needs Docker, and only started reliably after a firmware update. My Qwen 4 setup on llama.cpp now beats it anyway. Start with llama.cpp. ([Ten for Ten](/blog/ten-for-ten-bios-update-brought-vllm-back/) covers vLLM in detail.)

**Will a newer llama.cpp make it faster?** Sometimes. One newer version benchmarked faster but broke multi-token prediction on Intel cards and was slower in real use. A later one fixed it and made Qwen 4 possible. Keep your working build, put new ones in a separate folder, and test before you switch.

**Can the B70 run a 70B model?** Not entirely on the card at a normal quantization: it's too big for 32 GB, and spilling into system RAM is much slower. Mixture-of-experts models like Qwen4-35B-A3B are the sweet spot for this card.

**Can I push the card harder?** I checked: under load it runs at 2.25 to 2.55 GHz, draws about 235 W, stays at 51 to 66 °C, and the driver offers no power-limit setting. It's already giving everything it's allowed to.

## Where to go from here

- [The benchmarks page](/benchmarks/) has every number in this guide, with the exact setup for each test.
- The **Rune series** tells the story in order: [what mattered first](/blog/arc-pro-b70-local-llm-server/), [how a BIOS update brought vLLM back](/blog/ten-for-ten-bios-update-brought-vllm-back/), [four tries that mostly failed](/blog/pushing-the-b70-four-tries-one-lesson/), [the 2.5× jump with Qwen 4](/blog/the-ceiling-was-software/), and [how Rune learned to use tools](/blog/rune-built-its-own-toolbox/).
- The [Rune AI project page](/projects/rune-ai/) shows the whole system, including the Android app.

## Got a B70? Send me your numbers

There still aren't many people publishing results for this card, especially over Thunderbolt or OCuLink. If you're running one, [email me your build and your numbers](mailto:irvin.lemus.diaz@gmail.com) and I'll add them to the benchmarks, with credit. And if something in this guide didn't work for you, tell me too: I'll fix it.
