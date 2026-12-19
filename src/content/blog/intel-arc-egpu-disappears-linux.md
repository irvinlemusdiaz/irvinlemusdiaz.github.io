---
title: "My Intel Arc eGPU Kept Disappearing on Linux. Here's the Fix."
description: "For months my Intel Arc Pro B70 would vanish from its Thunderbolt dock, usually right after a model stopped. The cause was power saving in the xe driver, and here's the fix."
seoTitle: "Intel Arc eGPU drops off Thunderbolt on Linux (xe): the fix"
seoDescription: "Intel Arc eGPU vanishing from lspci on Linux? It was the xe driver's runtime power saving. The kernel messages to look for, how to recover, and the fix."
date: 2026-12-19
tags: [homelab, intel-arc, egpu, beginners, guide, troubleshooting]
draft: false
---

I run my **Intel Arc Pro B70** in an eGPU dock over Thunderbolt, as the GPU for my home AI server. For months it had one maddening habit: every so often, it would just **disappear**. The server would keep running, but the card was gone, and my AI model would quietly load onto the CPU instead.

It usually happened right after a model was stopped or restarted. It took me a long time to connect those two things. Here's what was going on, how to get the card back, and the fix that finally stopped it. This is one part of my [step-by-step B70 guide](/blog/intel-arc-pro-b70-local-llm-guide/).

## How to tell your card dropped

```bash
lspci -nnk -d 8086:e223
```

(`e223` is the B70's ID. For another Arc card, use `lspci | grep -i vga`.) Normally this shows the card with `Kernel driver in use: xe`. If it prints **nothing**, the card has left the PCI bus. Linux can't see it anymore.

**Don't trust the fans.** The B70 stops its fans when it's idle, so a quiet card isn't proof that it's gone. Trust `lspci`.

Then look at the kernel log:

```bash
journalctl -k -b | grep -i xe
```

On my server, every drop came with lines like these:

```
xe ...: Runtime PM usage count underflow!
Unexpected DBuf power power state
```

and sometimes warnings mentioning `xe_pm_runtime_get_noresume`.

## Why it happens

**Runtime power management** ("runtime PM") lets Linux put a device to sleep when it's idle, to save power. When a model stops, the B70 has nothing to do, so the `xe` driver puts it to sleep.

On my setup, that's where things went wrong. The driver's count of who's using the card went *below zero* (that's the "usage count underflow"), the card ended up in a bad power state, and a moment later it dropped off Thunderbolt.

That's also why it seemed random. It only happened after something stopped: a model swap, a restart, a crash, the end of a benchmark.

## Get the card back (without rebooting)

1. **Power-cycle the dock:** switch it off, wait a few seconds, switch it on.
2. Check the Thunderbolt connection is authorized:

```bash
boltctl list
```

3. Ask Linux to look for the card again, then check:

```bash
sudo sh -c 'echo 1 > /sys/bus/pci/rescan'
sleep 3
lspci -nnk -d 8086:e223
```

If the card is back with the `xe` driver, restart your AI server. If it's still missing, shut down completely and cold-boot with the dock already on and connected.

**Never hot-plug the dock.** Switching it on while the computer was running crashed my host, and the crash can repeat on the next boot too. Shut down first.

## The fix: keep the card awake

The fix is to turn runtime power saving **off** for the card. A B70 shows up as three devices: the GPU itself (`e223`) and two bridges built into the card (`e2ff` and `e2f0`). All three need it.

Create the file `/etc/udev/rules.d/90-b70-stay-awake.rules` with:

```
ACTION=="add|bind", SUBSYSTEM=="pci", ATTR{vendor}=="0x8086", ATTR{device}=="0xe223", ATTR{power/control}="on"
ACTION=="add|bind", SUBSYSTEM=="pci", ATTR{vendor}=="0x8086", ATTR{device}=="0xe2ff", ATTR{power/control}="on"
ACTION=="add|bind", SUBSYSTEM=="pci", ATTR{vendor}=="0x8086", ATTR{device}=="0xe2f0", ATTR{power/control}="on"
```

`power/control = on` means "never put this device to sleep." Reboot, then check that it applied:

```bash
for d in e223 e2ff e2f0; do
  for p in $(grep -l "0x$d" /sys/bus/pci/devices/*/device); do
    echo "$d: $(cat $(dirname $p)/power/control)"
  done
done
```

All three should say `on`. As a belt-and-braces step, my server's start-up script also writes `on` to the same three devices each time it finds the card, in case the driver turns power saving back on when it loads.

**Did it work?** Before the fix, a single restart of my AI server set off a burst of those power faults, and the card was gone. After it, three restarts in a row and a full cold boot: the card stayed on the bus every time, with **zero** faults.

**The trade-off:** this works around a driver bug rather than fixing it, and the card uses a bit more power when it's idle. For a server that's on all the time, that's a deal I'll take. After a kernel update, it's worth checking that all three still say `on`, and that this prints `0`:

```bash
journalctl -k -b | grep -ci underflow
```

## Don't let it fail silently

Even with the fix, I don't want my server ever loading a model without the card again. Two small guards help:

- **Check before starting.** A short script runs before the AI server starts. It checks `lspci` for the card, rescans the bus if it's missing, and refuses to start if the card still isn't there.
- **Check after starting.** "Active (running)" doesn't mean it's on the GPU. If a model is suddenly slow, or uses lots of system RAM, check `lspci` first.

## One more thing worth trying: firmware

My eGPU had a second problem: the vLLM engine sometimes crashed while loading a model. That one went away after a BIOS update whose release notes included a Thunderbolt 4 power fix. I can't prove which part of the update fixed it, but it's worth keeping your host's BIOS and Thunderbolt firmware current. Do those updates **with the eGPU unplugged.** The full story is in [Ten for Ten](/blog/ten-for-ten-bios-update-brought-vllm-back/).

## More help

- [llama.cpp can't see my Intel Arc GPU](/blog/llama-cpp-cant-see-intel-arc-gpu/), for when the card is there but llama.cpp isn't using it.
- The [full B70 setup guide](/blog/intel-arc-pro-b70-local-llm-guide/).

If your eGPU drops for a different reason, or this fix didn't work for you, [tell me about it](mailto:irvin.lemus.diaz@gmail.com). There aren't many people writing about Arc eGPUs yet, and every report helps.
