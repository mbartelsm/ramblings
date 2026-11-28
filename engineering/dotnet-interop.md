---
title: Framework and Core, Side by Side
description: Keeping a .NET Framework 4.8 plug-in and a modern service talking.
category: Software
tags: [dotnet, architecture]
---

A host application that only loads .NET Framework assemblies doesn't have to hold the rest of your codebase back.

## Share contracts, not runtimes

Put DTOs and interfaces in a `netstandard2.0` library that both sides reference.

## Talk over a process boundary

Named pipes or local HTTP keep the two runtimes in separate processes, so neither drags its dependencies into the other.

## Version the wire format

Add fields; never repurpose them.
