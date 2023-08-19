---
title: DBSCAN
tags:
  - Algorithm
---

# DBSCAN

**Density-based spatial clustering of applications with noise (DBSCAN) is a data clustering algorithm.** It is a density-based clustering non-parametric algorithm: given a set of points in some space, it groups together points that are closely packed together, marking as outliers points that lie alone in low-density regions.

DBSCAN Disadvantage:

1. Not always deterministic: border points that are reachable from more than one cluster can be regarded as belong to either cluster. 
2. DBSCAN depends on the distance measurement. When the dimension get more high, there is a problem called "Curse of dimensionality". This problem can be showed in any other algorithms based on the Euclidean distance. 
3. DBSCAN cannot cluster data sets well with large differences in densities, since the minPts-ε combination cannot then be chosen appropriately for all clusters.
4. If the data and scale are not well understood, choosing a meaningful distance threshold ε can be difficult.