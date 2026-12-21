---
title: Persuadable – Uplift Modeling for Email Targeting
summary: >-
  Causal inference and uplift modeling system comparing T-Learner and S-Learner
  XGBoost models with bootstrap cost validation on a 43k randomized email campaign.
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
    context: 'Estimated across n = 43k campaign records with 95% CI (3.9 to 5.2), randomization/balance checks, FDR-corrected subgroup tests, power analysis, and $0.42 additional spend per customer.'
  - metric: Uplift Discrimination (Qini AUC)
    value: '2.5x (0.045 vs. 0.018)'
    context: 'S-Learner vs. T-Learner XGBoost uplift models evaluated strictly on held-out split.'
  - metric: Incremental Net Value
    value: '$95 / 1,000 customers'
    context: 'Bootstrap-validated cost curve analysis at ~$0.30/email targeting cost (95% interval: $36 to $151) outperforming blanket emailing.'
world:
  region: saltglass-coast
  archetype: lighthouse-harbour
  accent: '#2F6F66'
status: review
ownerApproved: false
provenance: owner-provided
---

## Problem

Blanket promotional campaigns send messages even to customers who will not convert or who buy regardless, wasting messaging spend and obscuring heterogeneous treatment effects.

## Methodology

- Audited campaign randomization (`n = 43k`) with covariate balance checks, power analysis, and false-discovery-rate (FDR) corrected subgroup tests.
- Trained and compared XGBoost T-Learner and S-Learner meta-learners evaluated via held-out Qini AUC curves and bootstrap cost sensitivity analysis (~$0.30/email).

## Implementation

- Deployed an interactive Streamlit application allowing inspection of treatment effect heterogeneity, Qini uplift curves, and cost-validated targeting thresholds.
