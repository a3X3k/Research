# Classification scores from accuracy

[Open the calculator](https://sabhishek.in/Research/)

Enter 0.925, 92.5 or 92.5% for 92.5% accuracy. Bare values from 0 through 1 are fractions. Use 1% for one percent.

The single row illustrates one hypothetical binary classifier. Accuracy alone cannot identify a real model’s precision, recall, F1 or specificity. Do not report these examples as experimental measurements.

The example assumes 40% positive cases and 60% negative cases with equal error rates in both groups. This split is a modeling choice, with no claim that it represents any particular dataset. For accuracy a, the proportions are TP = 0.4a, TN = 0.6a, FN = 0.4(1 − a) and FP = 0.6(1 − a).

For example, at 90% accuracy, 100 cases could have 36 true positives, 54 true negatives, 4 missed positives and 6 false alarms. This yields 85.71% precision, 90% recall, 87.80% F1 and 90% specificity.

Run tests with `node --test test.mjs`. GitHub Pages serves the gh-pages branch.
