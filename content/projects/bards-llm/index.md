---
title: "Bard's LLM"
summary: >-
  Lightweight decoder-only Transformer (GPT) built from scratch in PyTorch with
  FlashAttention, Weight Tying, Pre-LayerNorm pathways, Zero-RAM mmap
  dataloading, and GPT-2 weight import.
depth: showcase
featured: true
rank: 3
role: Creator
projectStatus: Shipped
stack:
  - name: PyTorch
    group: Deep Learning
  - name: Python
    group: Core
  - name: Transformers
    group: Architecture
links:
  repo: https://github.com/Aria-vis/Bards-LLM
contributions:
  - 'Built a lightweight, high-performance decoder-only Transformer (GPT) from scratch in PyTorch designed for both pedagogical clarity and systems engineering.'
  - 'Implemented FlashAttention, Weight Tying, Pre-LayerNorm residual pathways, Zero-RAM memory-mapped dataloading, and a custom checkpoint importer for official OpenAI GPT-2 weights.'
world:
  region: tinkers-reach
  archetype: windmill-grange
  accent: '#8E1B1F'
status: published
ownerApproved: true
approvedAt: '2026-12-21'
provenance: owner-provided
---

## Architecture

- Decoder-only Transformer (GPT) implemented directly in PyTorch without external modeling wrappers.
- Incorporates FlashAttention, Weight Tying between input embeddings and output projection heads, and Pre-LayerNorm residual pathways.

## Implementation

- Features Zero-RAM memory-mapped dataloading for large token corpora.
- Includes a custom checkpoint importer compatible with official OpenAI GPT-2 weights.
