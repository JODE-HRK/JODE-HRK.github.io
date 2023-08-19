---
title: Oblivious Transfer with Adaptive Queries Thesis Conclusion
tags:
  - Thesis
  - Conclusion
---

# Oblivious Transfer with Adaptive Queries Thesis Conclusion



Oblivious Transfer is a protocol technology. Given a scheme, a sender hold a lot of secrets, a receiver could choose what he want in these choices. But the receiver doesn't want sender know what he chose. In this situation, the oblivious transfer is useful.

This paper provides a efficient oblivious transfer method which aim to solve the problem that require an *O(n)* computation in the preprocessing stage and fixed computation for each new value the receiver obtains. The online computation involves roughly log N invocations of a 1-out-2 OT protocol.

Actually, there is another method which can achieve the requirements. PIR-Private Information Retrieval schemes, its hold the communication complexity *O(n)*. However, it doesn't protect the owner of the database and doesn't prevent the user from learning more than a single element (**I do not understand what this means?**).

