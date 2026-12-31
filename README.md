# Metric Atlas

[Open Metric Atlas](https://sabhishek.in/Research/)

A browser-based calculator for binary, multiclass and multilabel classification. Works with final labels from any architecture. The interface shows one row containing accuracy, precision, recall, F1, specificity, Matthews correlation coefficient and Cohen’s kappa.

## Exact

Choose the task and upload a UTF-8 CSV with the columns `actual,predicted`. Each row is one test sample. Files are read locally in the browser. The size limit is 25 MB, with up to 10,000 unique labels. Try the downloadable example in each task mode.

Single-label example

```csv
actual,predicted
cat,cat
dog,dog
bird,cat
dog,bird
bird,bird
cat,cat
```

Multilabel example

```csv
actual,predicted
cat|dog,dog|cat
dog,dog|bird
cat,
bird,bird
,cat
```

Labels are case-sensitive and outer whitespace is trimmed. Use | only as a multilabel delimiter. Label order and duplicates within a set are ignored. Empty fields represent empty sets in multilabel mode. The class universe is the union of observed and predicted labels. For binary positive-class averaging, check which of the two labels is selected.

## Estimate

Accuracy alone cannot recover the other scores. Estimate generates an illustrative example for exploring assumptions. Never report these numbers as measured experimental performance.

Enter 0.9678, 96.78 or 96.78% for 96.78%. Bare values up to 1 are fractions. Type 1% for one percent. Correct predictions are rounded to the nearest integer, with up to 10 million samples. Unknown uses balanced assumptions.

- Single-label tasks allocate samples evenly or by reciprocal rank after assigning one example per class. A fixed-seed generator selects the specified number of errors uniformly without replacement and assigns a uniformly chosen wrong class. At most 10,000 classes are supported.
- Multilabel accuracy is exact set agreement. Each failed sample has one flipped decision, distributed across labels in rotation. Each label occurs in about half the samples in balanced mode, or in fractions 1/2, 1/3, 1/4 and so on in imbalanced mode. The number of missed positives among flips is proportional to label prevalence, rounded to a whole count.

## Interpretation

Precision, recall, F1 and specificity use one-vs-rest counts. Macro averages class scores equally. Weighted averages use actual support. Micro pools decision counts. F1 is computed before averaging. Undefined per-class ratios count as zero in macro and weighted averages. Undefined aggregate scores display a dash.

Single-label accuracy measures correct predictions divided by total samples. Micro precision, recall and F1 equal that accuracy. Multilabel accuracy requires an exact set match. MCC and kappa use the global confusion matrix for single-label tasks and pooled binary decisions for multilabel tasks, independent of averaging.

The tool accepts final predictions. It does not train models, choose probability thresholds, or score regression or detection outputs.

## Development

Open index.html directly, with no installation or external libraries. Run `node --test test.mjs` to check the calculations and CSV parser. GitHub Pages serves the gh-pages branch. Update its index.html alongside main when releasing a change.
