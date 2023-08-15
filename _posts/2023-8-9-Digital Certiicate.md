---
title: Digital Signature
tags:
  - Cyber Security
  - Basic Knowledge
---

# Digital Signature

Digital signatures are based on a specific protocol, called Public Key Infrastructure (PKI). This protocol uses cryptographic algorithms to create two long numbers. These are called keys. One of the keys is public, the other one is private.

Every time the signer signs a file, the signature is created by signer's private key\. The signature securely contain the private key of the signer.

Next to this key (Besides this key), the signature also includes the public key and other information , such as the date and time at which the document was signed.

Before signing the document, a cryptographic function ill create a message digest, called hash. Afterwards, this hash will be encrypted by the signer's private key and included in the digital signature.

When the signed document arrives at the receiver, another hash will be created. By decrypting the hash in the signature, the two hash value can be compared. If they don't match, receiver will see the document has bee tampered with, resulting in an invalid digital signature.