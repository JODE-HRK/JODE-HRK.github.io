---
title: Dempster-Shafer
tags:
  - Math
  - Theory
---

# Dempster-Shafer

It is called **a theory of belief functions**, also referred to as **evidence theory** or **Dempster-Shafer Theory**.

**Belief functions** base degrees of belief (or confidence, or trust) for one question on the subjective probabilities for a related question.

Actually, Dempster-Shafer can be understand from two parts:

1. Obtaining degrees of belief for one question from subjective probabilities for a related question.
2. Dempster rules for combining the degree of belief based on the independent items of evidence.

The core is the degree of belief in a proposition depends primarily upon **the number of answers containing the proposition in related questions** and **the subjective probability of each answer**.

In Dempster-Shafer theory, the probability values are assigned to sets of possibilities rather than single events, it assigns its masses(degree of belief) to all of the subsets of the set of states of a system.



## Belief and Plausibility

```
Belief <= Plausibility
```

**Belief** can be defined as:

- The sum of the masses of all subsets of the hypothesis-set.

The amount of belief is the cases which directly support the hypothesis or a more specific one. It forming a lower bound on its probability. Belief, it measures the strength of the evidence in favour of a proposition *p*.



**Plausibility** can be defined as: 

- 1 minus the sum of sets whose intersection with the hypothesis is empty. Or
- the sum of sets whose intersection with the hypothesis is not empty.

Plausibility is an upper bound on the possibility that the hypothesis could be true, because there is only limited number of evidences that contradicts that hypothesis.

p is the hypothesis. Plausibility (pl) is related to Belief(Bel) by ```Pl(p) - 1 - Bel(~p)```. 