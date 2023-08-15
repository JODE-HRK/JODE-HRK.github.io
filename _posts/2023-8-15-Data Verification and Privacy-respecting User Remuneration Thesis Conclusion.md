---
title: Data Verification and Privacy-respecting User Remuneration Thesis Conclusion
tags:
  - Thesis
  - Conclusion 
---

# Data Verification and Privacy-respecting User Remuneration Thesis Conclusion

This work provides a holistic frame work that can assess user-submitted and sift malicious contribution while offering adequate incentives to motivate users to submit better quality data. 

The user incentive mechanism and data filter mechanism is the essential part of this work. The aim of this paper is that user remuneration and data verification are strongly connected: malicious users should not be rewarded but instead detected and evicted, whereas benign users should be gratified on the basis of the quantity and the quality of their contribution.

It seems simple but it is really hard to implement. The group systematically finish the requirements as before: 

- A data-trustworthiness framework that can assess user-submitted data and sift malicious contributions.
- A privacy-preserving incentive provision mechanism that is resilient to dishonest users. 
- Holding users accountable for their action
- The MCS/PS system entities are under the assumption of weakened trustworthiness.



Data Verification are mostly based on the SHIELD. There are four main processes. 

- Handling Evidence (Pre-processing): In fact, this is a phase to divided data. In this stage, the operation can be regarded as a decision making problem. Using the Bayesian Inference (BI) to solve this kind of problem.
- Bootstrapping Phase: In each spatial unit, as the system has no a-prior knowledge of what makes reports inlier or outlier, user reports are classified as inlying or outlying based evidence. Use the DBSCAN as the cluster algorithm.
- Region Merging and Training Phases: System examines the spatial characteristics of the sensed phenomenon and merges neighboring spatial units which have similar data features into a lager spatial area. As for the training phases, this is similar as Bootstrapping Phase, only replace the spatial unit as the new larger area.
- Classification: This is the output of the training and the region merging phase. System employs clustering for a small number of initial reports, sufficient to craft an understanding of the sensed phenomenon in each spatial unit. The system then trains an ensemble of classifiers comprising (i) a random forest, (ii) a naive Bayes (NB) classifier and (iii) a nearest neighbor (NN) classifier.



User Remuneration Protocol: in this paper, the group employs Bitcoin payments to reward users. This reward mechanism can offer immediate value to users.

- Evaluating User Contribution: can't understand now.



The group focus on the system’s ability to identify and filter out faulty reports. This paper use (i) precision, (ii) recall, (iii) F-score, (iv) Matthew’s correlation coefficient (MCC) and (v) Jaccard similarity score as performance metrics.

The complexity of the DBSCAN algorithm is O(r · logr), where r is the number of reports within a spacial unit. Furthermore, the complexity of the region merging algorithm, for an area of interest with n spatial units, is O(n<sup>2</sup>).

The overall correctness of the system remains high, regardless of the number of malicious users (Average F-score ≥ 0.85); in almost all cases, the percentage of correctly classified samples is at least 80%.

System achieves perfect prediction when the overlap between the distributions is relatively small (i.e., their similarity is less than 35%). For a 50% overlap, the classification accuracy still remains high (MCC, Jaccard) ≥ 0.85. Even for high overlap percentages (≥ 80%), accuracy is close to 60%.

This work achieved security and privacy properties and provided a strong empirical evidence of its accuracy and efficiency.