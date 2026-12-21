---
title: Persuadable
summary: >-
  Causal analysis of the Hillstrom MineThatData randomized email campaign
  (~43,000 customers): testing treatment lift, subgroup targeting, and uplift
  economics.
depth: showcase
featured: true
rank: 2
role: Creator
projectStatus: Shipped
stack:
  - name: Python
    group: Core
  - name: XGBoost
    group: Modeling
  - name: Scikit-learn
    group: Modeling
  - name: Statsmodels
    group: Statistics
  - name: Causal Inference
    group: Methodology
  - name: Uplift Modeling
    group: Methodology
  - name: A/B Testing
    group: Evaluation
  - name: Streamlit
    group: Deployment
links:
  repo: https://github.com/Aria-vis/persuadable
  live: https://persuadable-hrpt27qpmi2kehmlsg5ss2.streamlit.app/
contributions:
  - 'Analyzed a randomized email campaign (n = 43k) using randomization and balance checks, FDR-corrected subgroup tests, and power analysis; estimated a 4.5 percentage-point increase in visits (95% CI: 3.9 to 5.2) and $0.42 additional spend per customer.'
  - 'Built T-Learner and S-Learner uplift models using XGBoost, evaluated with Qini AUC on held-out data; S-Learner achieved 2.5x the Qini AUC of T-Learner (0.045 vs. 0.018), enabling individualized customer targeting.'
  - 'Conducted bootstrap-validated cost analysis showing model-based targeting outperformed blanket emailing at approximately $0.30 per email, generating an estimated $95 incremental value per 1,000 customers (95% interval: $36 to $151).'
results:
  - metric: Visit Lift (Randomized Campaign)
    value: +4.5 pp
    context: 'Estimated across ~43,000 customers in the Hillstrom MineThatData experiment (95% CI: 3.9 to 5.2) with $0.42 additional spend per customer.'
  - metric: Uplift Discrimination (Qini AUC)
    value: '2.5x (0.045 vs. 0.018)'
    context: 'S-Learner vs. T-Learner XGBoost uplift models evaluated strictly on held-out data.'
  - metric: Incremental Net Value
    value: '$95 / 1,000 customers'
    context: 'Bootstrap-validated cost analysis at ~$0.30/email (95% interval: $36 to $151), outperforming blanket emailing.'
world:
  region: saltglass-coast
  archetype: lighthouse-harbour
  accent: '#2F6F66'
status: published
ownerApproved: true
approvedAt: '2026-12-21'
provenance: owner-provided
---

## Problem

Evaluating randomized marketing experiments goes beyond average treatment effects: teams must answer whether the email worked, who responds positively, and whether targeted sending is net profitable.

## Methodology

- Audited the Hillstrom MineThatData experiment (`n ≈ 43,000` customers) using randomization checks, covariate balance diagnostics, power analysis, and FDR-corrected subgroup tests.
- Trained and compared XGBoost T-Learner and S-Learner uplift models via held-out Qini AUC and bootstrap cost modeling at ~$0.30/email.

## Implementation

- Published an interactive Streamlit dashboard displaying treatment heterogeneity, Qini uplift curves, and profit-validated targeting thresholds.
