# Metric Atlas

[Open the classification simulator](https://sabhishek.in/Research/)

Enter accuracy and dataset assumptions to explore a single hypothetical set of binary, multiclass or multilabel scores. The simulator works locally in the browser using manual inputs only. Copy table includes the simulation label and scenario in the clipboard text. The theme button switches between light and dark and remembers the preference on the device when available.

## How to use

1. Choose Binary, Multiclass or Multilabel.
2. Enter accuracy as a decimal or percentage. For example, 0.9678 and 96.78% are equivalent. Values from 0 through 1 without a percent sign are fractions. Use 1% for one percent.
3. Set the number of classes or labels and the test size. Binary fixes the class count at two.
4. Choose a class distribution and averaging method. Unknown uses balanced assumptions.

Accuracy alone cannot determine measured scores. Use the results to explore assumptions. Do not report simulated values as measured experimental performance.

## Simulation

The correct count is rounded to the nearest integer. The limit is 10 million samples and 10,000 classes or labels. For single-label tasks each class needs at least one sample.

- Single-label tasks allocate samples evenly or by reciprocal rank after assigning one example per class. A fixed-seed generator selects the specified number of errors uniformly without replacement and assigns a uniformly chosen wrong class.
- Multilabel accuracy is exact set agreement. Each failed sample has one flipped decision, distributed across labels in rotation. Each label occurs in about half the samples in balanced mode, or in fractions 1/2, 1/3, 1/4 and so on in imbalanced mode. The number of missed positives among flips is proportional to label prevalence, rounded to a whole count.

## Metrics

Precision, recall, F1 and specificity use one-vs-rest counts. Macro averages class scores equally. Weighted averages use actual support. Micro pools decision counts. F1 is computed before averaging. Positive class selects the second binary class. Undefined per-class ratios count as zero in macro and weighted averages. Undefined aggregate scores display a dash.

Single-label accuracy measures correct predictions divided by total samples. Micro precision, recall and F1 equal that accuracy. Multilabel accuracy requires an exact set match. MCC and Cohen’s kappa use the global confusion matrix for single-label tasks and pooled binary decisions for multilabel tasks, independent of averaging.

## Development

Open index.html directly. No build step or external packages are required. Run `node --test test.mjs` to check the calculations. GitHub Pages serves the gh-pages branch. Update its index.html alongside main when releasing a change.
