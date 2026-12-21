---
title: RAG Ablation Lab
summary: >-
  Framework-free retrieval benchmark comparing 11 search methods on public
  datasets across ranking quality, query time, LLM use, and statistical
  comparisons against dense search.
depth: showcase
featured: true
rank: 1
role: Creator & Sole Researcher
projectStatus: Shipped
stack:
  - name: Python
    group: Core
  - name: FAISS
    group: Retrieval
  - name: Sentence-Transformers
    group: Retrieval
  - name: BM25
    group: Retrieval
  - name: Cross-Encoder Reranking
    group: Retrieval
  - name: Reciprocal Rank Fusion
    group: Retrieval
  - name: SQLite
    group: Tooling
  - name: Pytest
    group: Testing
  - name: Bootstrap Evaluation
    group: Evaluation
links:
  repo: https://github.com/Aria-vis/rag_ablation_lab
contributions:
  - 'Built a framework-free RAG retrieval benchmark implementing 11 retrieval pipelines, including BM25, dense retrieval (BAAI/bge-small-en-v1.5 with FAISS), hybrid RRF, dense & hybrid cross-encoder reranking, Multi-Query, RAG-Fusion, HyDE, Step-Back, Query Decomposition, and KMeans-based RAPTOR; evaluated 31 dataset-method runs across SciFact, NFCorpus, and a 300-query HotpotQA subset.'
  - 'Engineered reproducible evaluation tooling with SHA-256 SQLite caching, estimated uncached-latency accounting, paired 1,000-resample bootstrap confidence intervals, and 59 Pytest unit tests; implemented Recall@k, MRR@10, nDCG@10, and All-Gold Recall@k.'
  - 'Found no expensive extension reliably beat dense retrieval after multiple-testing adjustment (HyDE on SciFact lifted nDCG@10 from 0.7127 to 0.7453 at ~60x estimated latency [2.0002 vs. 0.0333 s/query], with nominal 95% CI [+0.0036, +0.0602] crossing zero under Bonferroni adjustment [-0.0060, +0.0694]); showed BM25 collapses on low lexical-overlap queries (-0.1832 on SciFact) and raised HotpotQA decomposition nDCG@10 from 0.6862 to 0.8675 (vs. 0.8833 dense) through in-sample-tuned RRF with k=5 and original-query weighting.'
results:
  - metric: HyDE vs. Dense nDCG@10 (SciFact)
    value: '0.7453 vs. 0.7127'
    context: 'Nominal 95% CI [+0.0036, +0.0602] crossed zero under Bonferroni adjustment [-0.0060, +0.0694] at ~60x estimated latency (2.0002 vs. 0.0333 s/query).'
  - metric: HotpotQA Query Decomposition nDCG@10
    value: '0.8675 (vs. 0.8833 dense)'
    context: 'Raised from 0.6862 baseline across a 300-query HotpotQA subset using in-sample-tuned RRF (k=5) and original-query weighting.'
  - metric: Evaluation Coverage
    value: 31 dataset-method runs
    context: 'Evaluated across 11 retrieval pipelines on SciFact, NFCorpus, and a 300-query HotpotQA subset backed by 59 Pytest unit tests and SHA-256 SQLite caching.'
world:
  region: aurelian-highlands
  archetype: observatory
  accent: '#C9A24B'
status: published
ownerApproved: true
approvedAt: '2026-12-21'
provenance: owner-provided
---

## Problem

Evaluating whether multi-step RAG query rewriting or hierarchical indexing genuinely outperforms dense retrieval requires controlled statistical benchmarking across ranking quality, query time, and LLM use rather than framework abstractions.

## Architecture

- Core retrievers implemented directly from scratch without LangChain, LlamaIndex, or Haystack.
- Implements 11 retrieval pipelines: BM25, dense retrieval (`BAAI/bge-small-en-v1.5` with FAISS), hybrid RRF, dense and hybrid cross-encoder reranking, Multi-Query, RAG-Fusion, HyDE, Step-Back, Query Decomposition, and KMeans-based RAPTOR.
- Uses SHA-256 SQLite response caching and estimated uncached-latency accounting for reproducible runs.

## Methodology

- Executed 31 dataset-method runs across SciFact, NFCorpus, and a 300-query HotpotQA subset.
- Reported Recall@k, MRR@10, nDCG@10, and All-Gold Recall@k with paired 1,000-resample bootstrap confidence intervals and Bonferroni multiple-testing adjustment against the dense baseline.

## Implementation

- Backed by 59 Pytest unit tests validating retrieval pipelines, SQLite SHA-256 caching, and statistical comparison harnesses.
