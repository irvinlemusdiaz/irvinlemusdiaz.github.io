---
title: FreeCalc
summary: A free, offline graphing calculator for Windows, for students who can't afford a $130 calculator. No account, no ads, no internet. Version 1.0 adds inequalities, best-fit lines, integrals and saved graphs.
seoTitle: "FreeCalc: free offline graphing calculator for Windows"
seoDescription: "A free, offline graphing calculator for Windows for students who can't afford a $130 calculator. Inequalities, best-fit lines, integrals, saved graphs."
category: EducationalApplication
os: Windows
kind: Desktop App
stack: [Godot 4, GDScript, Windows]
status: released
order: 2
color: blue
link: https://freeeducationaltools.itch.io/free-graphing-calculator
linkLabel: Download free on itch.io
screenshots:
  - { src: /images/01_inequalities.png, alt: "Two inequalities graphed in FreeCalc with the overlapping solution region shaded", caption: "Inequalities with shaded solutions" }
  - { src: /images/04_best_fit.png, alt: "Lab data points with a linear best-fit line and r squared in FreeCalc", caption: "Best-fit lines with r²" }
  - { src: /images/05_integral_roots.png, alt: "The integral of x squared minus 4 shaded in FreeCalc, with roots marked", caption: "Integrals and roots" }
---

FreeCalc is a graphing calculator for homework, studying and lab reports. It's one program file for Windows that works offline, with no account and no ads. This page covers what it does, how to install it, and the questions people ask before downloading. For the story behind it, read the [launch post](/blog/freecalc-1-0-free-graphing-calculator/).

## Install it in two minutes

1. Open the [FreeCalc page on itch.io](https://freeeducationaltools.itch.io/free-graphing-calculator) and click **Download Now**. You can enter **$0**.
2. Unzip **FreeCalc-1.0-windows.zip** anywhere: your Desktop, Documents, even a USB stick.
3. Double-click **FreeCalc.exe**.

The first time, Windows may say **"Windows protected your PC."** That's because FreeCalc isn't signed with a paid certificate. Click **More info**, then **Run anyway**.

| Requirement | Details |
|---|---|
| **System** | Windows 10 or 11, 64-bit |
| **Installer** | None. It's a single `.exe` |
| **Admin rights** | Not needed |
| **Internet** | Only to download it |
| **Price** | Free, with an optional donation |
| **License** | MIT: free to use, share and modify |

## What you can type

These all work exactly as written:

| You want to | Type this | Where |
|---|---|---|
| Graph a parabola | `x^2 - 4` | Graph |
| Shade an inequality | `y > 2x + 1` | Graph |
| Solve a quadratic | `x^2 - 5x + 6 = 0` | Solve |
| Get complex roots | `x^2 + 4 = 0` | Solve |
| Solve a trig equation | `sin(x) = 0.5` | Solve |
| Solve two equations at once | `2x + y = 10` and `x - y = 2` | Solve, System of 2 |
| Get the mean and standard deviation | `4, 8, 15, 16, 23, 42` | Stats |

## Three things to try first

**Find where two graphs cross.** Put `x^2 - 4` in Y1 and `2x - 1` in Y2, press **Graph**, then **Intersect**. FreeCalc marks both points: (-1, -3) and (3, 5).

**Find the area under a curve.** Graph `-x^2 + 2x + 3`, press **Analyze**, set the interval from -1 to 3, and press **Integral**. The area is shaded and you get 10.666667.

**Fit a line to lab data.** Press **Points**, paste in your x and y values, press **Plot**, pick a model and press **Fit**. You get the equation and r², a score from 0 to 1 for how well the line matches your data.

![sin(x) and cos(x) graphed in FreeCalc, with a tangent line drawn on sin(x) at x = 0.9 and its slope and equation shown below the graph](/images/03_trace_tangent.png)

*Trace follows a curve as you move the mouse. Tangent adds the slope and the line's equation.*

## Everything it does

- **Calculator:** trig, logs, roots, powers, memory buttons, ANS, and degrees or radians. You can type the whole expression from your keyboard.
- **Graphing:** up to 6 functions, each in its own color, with zoom, pan, trace, tangent lines, roots and intersections.
- **Analysis:** minimums, maximums and definite integrals.
- **Data:** linear, quadratic and exponential best-fit lines.
- **Table of values:** up to 500 rows, with export to a spreadsheet (CSV).
- **Statistics:** count, sum, mean, median, min, max, and both kinds of standard deviation.
- **Unit converter:** length, weight, temperature, volume, area, speed, time and data.
- **Equation solver:** works out the equation type for you.
- **Saving:** keep a graph with its window and data points, or export it as a picture for a report.

![The FreeCalc calculator with the History tab open, showing recent calculations and their answers](/images/02_calculator_history.png)

*The History tab keeps your last 50 calculations. Double-click one to use it again.*

## Common questions

### Is it really free?

Yes. There are no ads, no account and no paid version. The download page lets you donate, but you can enter $0.

### Can I use it on a test?

Not on a proctored exam that asks for a handheld calculator. It's made for homework, studying and checking your work.

### Does it work on a Mac, Chromebook or phone?

Not right now. FreeCalc 1.0 is for Windows only.

### Will it run on a school laptop?

Often, because it needs no installer and no admin rights. Some schools block programs they haven't approved, and in that case you'd have to ask your school's IT team.

### My sin(x) graph looks like a flat line. What's wrong?

You're probably in degree mode. Press **DEG** to switch to **RAD**, then press **Trig Window**.

### I pressed Graph and don't see anything.

Press **Zoom Fit** to bring your curve into view, or **Reset View** to go back to the standard window.

### Is there a manual?

Yes. A 24-page PDF guide comes with the download, along with example graphs you can open.

## How it's built

FreeCalc is made with **Godot 4**, a free game engine that also works well for desktop apps. The whole interface is created in code, and the math runs through an expression parser and graphing engine written for this app. Version 1.0 was built with Claude Code.

Found a bug or have an idea? Leave a comment on [itch.io](https://freeeducationaltools.itch.io/free-graphing-calculator) or [email me](mailto:irvin.lemus.diaz@gmail.com).
