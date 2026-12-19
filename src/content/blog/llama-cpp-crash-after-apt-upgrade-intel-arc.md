---
title: "llama.cpp Crashed After apt upgrade: Fixing It on Intel Arc"
description: "One routine apt upgrade, and every real prompt crashed my llama.cpp server on an Intel Arc Pro B70. Here's how I traced it, the two fixes, and how to stop it happening again."
seoTitle: "llama.cpp SYCL crash after apt upgrade on Intel Arc: the fix"
seoDescription: "llama.cpp crashing on Intel Arc after an update? A new oneAPI under an old build, plus the VMM pool assert. How I found it, fixed it and stopped it."
date: 2026-12-19
tags: [homelab, intel-arc, llama.cpp, beginners, guide, troubleshooting]
draft: false
---

My home AI server had been running happily on an **Intel Arc Pro B70** for weeks. Then, one morning, I ran `sudo apt upgrade`, the kind of routine update you do without thinking. About 380 packages.

By the afternoon, every request failed with:

```
HTTP 502: upstream process exited unexpectedly
```

The strange part: the models still *loaded*, and the health check still said everything was fine. They only crashed when they got a real prompt. Here's how I found the cause, the two fixes, and the habit that stops it from ever happening again. This is one part of my [step-by-step B70 guide](/blog/intel-arc-pro-b70-local-llm-guide/).

## What the update changed

Two things came in with that upgrade:

- a new Linux kernel
- a new version of **Intel oneAPI** (2026.1 to 2026.2): the compiler, runtime and math libraries that llama.cpp is built with and runs on.

That second one was the problem. My llama.cpp had been *compiled* against oneAPI 2026.1, and now it was *running* on 2026.2. That kind of mismatch can work fine for some things and crash on others, which is exactly what I saw.

## Step 1: see the real error

If your server runs as a service, its own crash messages are often hidden. Check the service log:

```bash
journalctl -u <your-service> -n 60
```

(If you use **llama-swap**, add `logToStdout: "both"` at the top of its config, so llama.cpp's own errors show up in the log.)

The first crash pointed inside llama.cpp's matrix math (`ggml_sycl_op_mul_mat`), code that leans heavily on oneAPI's libraries.

## Fix 1: rebuild llama.cpp against the new oneAPI

```bash
source /opt/intel/oneapi/setvars.sh
cmake -B build-new -G Ninja -DCMAKE_BUILD_TYPE=Release \
  -DGGML_SYCL=ON -DGGML_SYCL_TARGET=INTEL -DGGML_SYCL_F16=ON \
  -DCMAKE_C_COMPILER=icx -DCMAKE_CXX_COMPILER=icpx
cmake --build build-new -j"$(nproc)"
```

**Build into a new folder, and leave it there.** I tried renaming the new build folder to the old name afterwards, and it broke with an `error while loading shared libraries` message. CMake writes the build folder's full path into the program, so moving it breaks it. Point your server at the new folder instead.

After the rebuild, llama.cpp's benchmark tool ran perfectly. The server **still crashed**, with a different error this time:

```
GGML_ASSERT(ptr == ... pool_addr + pool_used) failed
```

inside `ggml_sycl_pool_vmm::free`.

## Fix 2: turn off the VMM memory pool

The new oneAPI runtime offered a GPU feature called **virtual memory management** (VMM), so llama.cpp switched to a newer memory pool that uses it. That pool had a bug: under a real server workload, it freed memory in an order it didn't expect, and crashed.

llama.cpp lets you switch back to its older memory pool with one environment variable:

```bash
export GGML_SYCL_ENABLE_VMM=0
```

If your server runs under systemd, add it to the service, for example with `sudo systemctl edit <your-service>`:

```ini
[Service]
Environment=GGML_SYCL_ENABLE_VMM=0
```

Then restart it. With both fixes in place, my models answered normally again, at the same speed as before the upgrade.

## Test with a real prompt, not a health check

The lesson that stuck with me: **"it loads and the health check passes" isn't the same as "it works."** The crash only appeared on real, long prompts. So after any change now, I send a long test prompt (about 8,000 tokens) and wait for a real answer before I trust the server.

## Stop it from happening again: hold the Intel packages

Once everything works, freeze every oneAPI package, so a routine update can't swap the runtime out from under your build:

```bash
dpkg-query -W -f='${Package}\n' 'intel-oneapi-*' | xargs sudo apt-mark hold
```

On my server that held 155 packages. Normal security updates still install, and you can check what's held with `apt-mark showhold`.

When you *do* want a newer oneAPI, do it on purpose:

1. Unhold: `apt-mark showhold | grep intel-oneapi | xargs sudo apt-mark unhold`
2. `sudo apt upgrade`
3. Rebuild llama.cpp into a **fresh folder**
4. Test it with a long prompt
5. Point your server at the new build
6. Hold the packages again

And before any big upgrade, do a dry run first, so you can see if oneAPI, the kernel or the GPU runtime is about to change:

```bash
sudo apt-get -s upgrade | grep ^Inst
```

## Related fixes

- **`error while loading shared libraries: libsvml.so`** (or another Intel library) when you run llama.cpp by hand: you forgot `source /opt/intel/oneapi/setvars.sh` in that terminal.
- **llama.cpp suddenly runs on the wrong GPU or very slowly:** see [llama.cpp can't see my Intel Arc GPU](/blog/llama-cpp-cant-see-intel-arc-gpu/).
- **Starting from scratch:** the [full B70 setup guide](/blog/intel-arc-pro-b70-local-llm-guide/).

Hit a different crash after an update? [Send me the error](mailto:irvin.lemus.diaz@gmail.com) and I'll add it here if it's one others are likely to hit.
