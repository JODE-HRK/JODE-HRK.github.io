---
title: Advanced SSPEAR Architecture Thesis Conclusion
tags:
  - Conclusion
  - Thesis
---

# Security, Privacy & Incentive Provision for Mobile Crowd Sensing Systems Thesis Conclusion

This article is more refined on the basis of SPPEAR. The background are almost the same except the application environment from Participatory-sensing System to Mobile Crowd Sensing System. 

These two environments are similar. Participatory-sensing System focus more on the fixed position devices.  MCS focus on the mobile devices. Besides, this work put the architecture on the real mobile devices to test. This is more convinced than the experiment did in the last SPPEAR thesis.

About the overall structure, this paper add a broadcast channel to help clients get task information. The channel is public and clients no need to establish the connection with Group Manager. It is useful to keep user privacy safety and anonymity is well done.

 One more thing has changed is the requirements:

- Privacy Preserving Participation: Privacy preservation in the context of MCS mandates that user participation is anonymous and unobservable. Same as the anonymity.
- Privacy-Preserving & Fair Incentive Mechanisms: Users should be rewarded for their participation without associating themselves to the data they contribute. Furthermore, incentive mechanisms must be resilient; misbehaving or selfish users should not be able to exploit them for increasing their utility without making the necessary contributions. **Not only require the fairness, it also requires the incentive system can not be exploited by malicious users.**
- Communication Integrity, Confidentiality and Authentication: no change
- Authorization and Access Control: no change
- Accountability: Offending users should be held accountable for any disruptive or system-harming actions. **No need to make sure non-repudiation, when one device could repudiate the behaviour that it did, this can be regarded as unfriendly act.**
- Data Verification: MCS systems must provide the necessary means to identify and sift faulty data originating from, potentially, misbehaving users. **Based on the Shield Data Verification Frame**.



The paper user the ProVerif to model our system in π-Calculus. From four aspects to analyse:

1. Secrecy against Dolev-Yao adversaries.
2. Honest-but-curious System Entities.
3. Pseudonyms and Protection.
4. Inferring User Context from Sensor Readings

This passage improved based on the original SPPEAR. It did a lot of development but it still remained the DDoS Attack leak hole and the problem of permanently eviction.