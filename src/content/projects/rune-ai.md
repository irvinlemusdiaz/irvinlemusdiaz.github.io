---
title: Rune AI
summary: A self-hosted AI assistant on an Intel Arc Pro B70, with a Godot Android app, image generation, monitoring, and phone alerts. Built as a private fallback for coding when cloud rate limits hit.
seoTitle: "Rune AI: a self-hosted AI server on an Intel Arc Pro B70"
seoDescription: "A self-hosted AI assistant on an Intel Arc Pro B70 with a Godot Android app, image generation, monitoring and phone alerts. A private fallback for coding."
kind: Homelab + Android App
stack: [llama.cpp, Qwen 4, vLLM, SYCL, Ubuntu, llama-swap, ComfyUI, SearXNG, Docker, Godot 4.7, Tailscale]
status: in-progress
order: 1
color: ink
link: /benchmarks/
linkLabel: See the benchmarks
---

Rune is my own AI assistant, running entirely on my hardware: a small headless Ubuntu server (Intel Core Ultra 7, 64 GB RAM) with an **Intel Arc Pro B70 (32 GB)** in a Thunderbolt eGPU enclosure. Its default model is now **Rune 4** (Qwen4-35B-A3B) at 128K context, writing at about 87 tok/s, and it's reachable from my PC, my phone, and from outside the house, without anything leaving my network.

It started as a fallback for game-dev coding when cloud rate limits hit. It grew into a generalist assistant with its own phone app. Want to build something like it? My [step-by-step guide](/blog/intel-arc-pro-b70-local-llm-guide/) covers the setup.

## What's in it

- **Model serving:** llama.cpp built for Intel's SYCL / Level Zero backend, behind **llama-swap**, so one port serves several model configurations and swaps them on demand. A needle test proved Rune can find a single fact 113K tokens deep. (A 192K "Deep" mode was retired after it crashed on the same test: it didn't have enough free card memory.)
- **Rune 4:** Qwen4-35B-A3B, a mixture-of-experts model with only about 3.8B parameters active per token. Its 20 GB Engram table lives in system RAM, leaving the card free for the model, context and vision. **87.5 tok/s** writing, about 2,400 tok/s reading, pictures in 1.4 s, and a 14 s swap. It runs on its own llama.cpp build. The Qwen 3.8 setup has since been retired and parked, not deleted, with a one-command way back.
- **Rune Fast:** a second engine for Qwen 3.8, vLLM with a 4-bit model and 4-token MTP, at about 60 tok/s. It was parked after GPU faults during start-up, then came back after a host firmware update, most likely thanks to its Thunderbolt 4 power-negotiation fix: 15 clean starts out of 15. (Parked along with Qwen 3.8.)
- **Coding clients:** Continue and Qwen Code in VS Code, both running Rune 4.
- **Tools:** Rune can call tools, several at once and up to 8 rounds in a row: private web search (a SearXNG instance only the server can reach), a hardened web page reader, sandboxed Python with no internet, search and notes in my Obsidian vault, its own server's status, logs and a short list of maintenance jobs. Anything that changes something asks for approval first. Rune 4 helped build these tools itself, through Qwen Code.
- **Speed work:** flash attention, multi-token prediction, an 8-bit KV cache and GPU vision, each one measured before it was kept. The numbers are on the [benchmarks page](/benchmarks/).
- **Image generation:** ComfyUI + Z-Image Turbo on the same card, about 6.5 s per 1024×1024 image, swapped in automatically when an image is requested.
- **Self-healing:** a start gate and watchdog make sure the model never silently loads on the wrong GPU, plus a fix for the driver power-management bug that caused the card to drop off Thunderbolt.
- **Operations:** a status dashboard with a one-button diagnostic report, nightly config backups to an external SSD, self-hosted ntfy alerts to my phone, key-only SSH, and a LAN-only firewall with Tailscale for remote access.

## The RuneAI phone app

Instead of installing a third-party client, I built **RuneAI** in Godot 4.7 for Android:

- Streaming chat with visible "thinking", Markdown answers and copyable code blocks
- Send photos for Rune to read, generate images, and restyle a photo from a prompt
- A live server-status dot and panel fed by the dashboard's API
- Saved chats, and pictures saved straight to the phone's gallery
- Tool calling, with a live pill for each tool Rune uses and approve-or-skip cards for anything that changes something
- Lasting memories across chats, file attachments (PDF, Office, code), and a picture gallery
- Answer-ready notifications, so Rune keeps working while the app is in the background

Each feature was tested in Godot against stand-in servers before going onto the phone.

## What I learned

The hardest problems weren't AI problems. They were drivers, device selection, and power management: three separate faults that disguised each other until a model "ran" at 2 tok/s on the integrated GPU. Measure everything, change one thing at a time, and keep a rollback for every config change.
