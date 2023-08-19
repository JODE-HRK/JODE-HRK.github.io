---
title: SHIELD Thesis Conclusion
tags:
  - Thesis
  - Conclusion
---

# SHIELD Thesis Conclusion

SHIELD is a novel data verification framework for PS systems that can complement any security architecture. SHIELD handles available, contradicting evidence, classifies efficiently incoming reports, filter faulty reports.

It has great performance, even when 45% reports are faulty, the SHIELD system can also accurately represent the sensed phenomena.

SHIELD owns a bunch of great properties.

- Generic and applicable to any types of PS task.
- Guarantees no/small distortion of the PS/MCS system output  even in the presence of strong, colluding adversaries.
- adapts to spatio-temporal changes of the underlying phenomena.
- Enables users to perform  fine-grained queries.
- Provides information that can be used for decision making.



Basically, SHIELD combines evidence handling (Dempster-Shafer Theory) and data-mining techniques to identify and filter out erroneous users' reports.



Roughly, the whole system process can be regarded as fourprocesses.

- Handling Evidence (Pre-processing): In fact, this is a phase to divided data. In this stage, the operation can be regarded as a decision making problem. Using the Bayesian Inference (BI) to solve this kind of problem.
- Bootstrapping Phase: In each spatial unit, as the system has no a-prior knowledge of what makes reports inlier or outlier, user reports are classified as inlying or outlying based evidence. Use the DBSCAN as the cluster algorithm.
- Region Merging and Training Phases: System examines the spatial characteristics of the sensed phenomenon and merges neighboring spatial units which have similar data features into a lager spatial area. As for the training phases, this is similar as Bootstrapping Phase, only replace the spatial unit as the new larger area.
- Classification: This is the output of the training and the region merging phase. System employs clustering for a small number of initial reports, sufficient to craft an understanding of the sensed phenomenon in each spatial unit. The system then trains an ensemble of classifiers comprising (i) a random forest, (ii) a naive Bayes (NB) classifier and (iii) a nearest neighbor (NN) classifier.

These has been already talked in Data Verification and Privacy-Respecting User Remuneration Thesis conclusion.



