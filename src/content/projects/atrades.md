---
title: Atrades
summary: Personal systematic trading project built around a Donchian breakout strategy.
stack: Pine Script · FastAPI · TimescaleDB
order: 2
pinned: true
---

## Why this exists

I wanted my market ideas tested as rules, not opinions. A system forces a strategy to state its entries, exits, and risk before money is involved.

## What I did

Built the strategy research and plumbing myself: Donchian breakout logic in Pine Script, a FastAPI service, and TimescaleDB for time-series market data.

## Lessons learned

- _Sample:_ a backtest is a hypothesis, not a result.
- _Sample:_ boring data plumbing decides whether the interesting parts can be trusted.
