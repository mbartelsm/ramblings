---
title: Polygon Offsetting
description: Growing and shrinking outlines without losing your corners.
category: Geometry
tags: [algorithms, polygons, cad]
date: 2026-11-02
---

Offsetting a polygon — moving every edge a fixed distance along its normal — is one of those operations that is trivial on paper and treacherous in floating point. This note collects the cases that matter in practice.

## The naive method

Translate each edge by *d* along its outward normal, then intersect neighbouring edges to recover the vertices. For convex shapes this is the whole story.

```csharp
static Vector2 OffsetVertex(Vector2 prev, Vector2 cur, Vector2 next, double d)
{
    var n1 = Normal(cur - prev);
    var n2 = Normal(next - cur);
    var bisector = (n1 + n2).Normalized();
    // distance along the bisector so that both edges move by d
    return cur + bisector * (d / Vector2.Dot(bisector, n1));
}
```

### Where it fails

At sharp reflex angles the bisector length explodes, and inward offsets produce self-intersections that must be cleaned up afterwards.

## Joins

| Join   | Corner shape        | Typical use              |
|--------|---------------------|--------------------------|
| Miter  | sharp, extended     | architectural outlines   |
| Round  | arc of radius *d*   | tool paths, clearances   |
| Square | clipped at *d*      | reinforcement cover      |

## Robust alternatives

Use a clipping library (Clipper2 is the usual choice) that works on integer coordinates and resolves self-intersections for you.[^1] Scale to integers, offset, scale back.

> Correctness first, then speed — an offset that is fast and occasionally inside-out is worse than none at all.

[^1]: Integer arithmetic sidesteps the epsilon comparisons that make floating-point clipping fragile.
