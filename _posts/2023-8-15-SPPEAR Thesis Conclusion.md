---
title: SPPEAR Thesis Conclusion
tags:
  - Thesis
  - Conclusion 
---

# SPPEAR Thesis Conclusion

The SPPEAR provides a comprehensive solution that can preserve user privacy, enable the provision of incentives to the  participants. The SPPEAR System is for Participatory-Sensing Applications. Recently, such opening system has raised the significant concerns of people, because of the development of Participatory-Sensing system. Especially, the user's privacy. SPPEAR keeps user privacy even against multiple colluding PS entities.

SPPEAR: a comprehensive secure and privacy-preserving architecture for PS system, which systematically addresses all key PS aspects. i.e., privacy, security, accountability and incentives provision.

Advantages of SPPEAR: 

- Scalable, dependable and applicable to any PS systems.
- Guarantees user non-identifiability and offers strong privacy protection.
- Limits participation to legitimate users in a fully accountable manner.
- Efficiently shuns out offending users without, necessarily, revealing their identity.
- High tolerance for compromised and colluding PS entities.
- Support various incentive mechanisms in a privacy-preserving manner.



In on word, the SPPEAR need to satisfy the 5 requirements.

- Communication integrity, confidentiality and authentication: 
  - The confidentiality and the integrity of the communication is guaranteed by end-to-end authenticated Transport Layer Security (TLS). The authentication is managed by the IdP entity.
- Authorization and Access Control:
  - PS architecture should provide access control and authorization services.
- Non-Repudiation and Accountability of Action:
  - The cryptographic primitives employed by SPPEAR guarantee that no (offending) user can deny her actions. The gsk<sub>i</sub> is known only to the user device and as a result, exculpability is ensured. Meanwhile, the digital signatures are generated with keys known only to the device and thus, non-repudiation is achieved.
- Anonymity:
  - With gsk<sub>i</sub> , the users do not need to reveal its identity in any processes.
  - The anonymity if conditional. When the malicious behaviours happened, the anonymity could be cancelled.
- Fairness:
  - This is about the incentive mechanisms.



About the Security and Privacy Analysis, this paper experiment two aspects: 

1. Secrecy, Strong Secrecy and Unlinkability
2. Honest-but-curious System Entities



Even though the SPPEAR is a such superior architecture, there are two leak holes.

1. The architecture can not against the DDoS Attack. This system only leave the problem to the ISP. This is not enough to protect the system.
2. SPPEAR doesn't implement the permanent eviction. Malicious users still can get a new pseudonym to participate other tasks.

