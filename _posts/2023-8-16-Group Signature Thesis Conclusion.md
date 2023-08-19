---
title: Short Group Signature Thesis Conclusion
tags:
  - Thesis
  - Conclusion
---

# Short Group Signature Thesis Conclusion

"Short" means the size of signature is approximate with a standard RSA signature but it keep the same security. *So why choose to use this?*

Group Signature mechanism keeps the identity of signer secret. 

In this paper, authors construct a signature which can achieve the same level security as a regular RSA signature at the same length under 200 bytes.

This short Group Signature the theory is based on the Strong Diffie-Hellman (SDH) and Linear assumption. It can also called SDH group signature. 

Signature generation requires no pairing computations, and verification requires a single pairing. Both requires a few exponentiations with short exponents.

