# Best possible scores by accuracy

[Open the calculator](https://sabhishek.in/Research/)

Enter 0.925, 92.5 or 92.5% for 92.5% accuracy. Bare values from 0 through 1 are fractions. Use 1% for one percent.

The single row reports independent upper bounds for binary classification. These are not measured scores or a single jointly achievable result. Accuracy is taken as exact, with unrestricted class balance and no fixed sample size.

With C correct predictions and E errors, F1 = 2TP / (2TP + E). Setting TP = C gives the highest F1, equal to 2a / (1 + a) for accuracy fraction a. For positive accuracy, precision can reach 1 by avoiding false positives, recall can reach 1 by avoiding false negatives, and specificity can reach 1 by avoiding false positives with at least one true negative. At zero accuracy, all four defined scores are zero. Undefined values are excluded.

Run tests with `node --test test.mjs`. GitHub Pages serves the gh-pages branch.
