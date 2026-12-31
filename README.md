# Metric Atlas

[Open the classification calculator](https://sabhishek.in/Research/)

Enter accuracy and dataset assumptions to explore a single hypothetical set of binary, multiclass or multilabel scores. The calculator works locally in the browser using manual inputs only. The theme button switches between light and dark and remembers the preference on the device when available.

## How to use

1. Choose a classification task on the first screen. Each opens its own calculator. Use All categories to switch while retaining inputs in the current tab.
2. Enter accuracy as a decimal or percentage. For example, 0.9678 and 96.78% are equivalent. Values from 0 through 1 without a percent sign are fractions. Use 1% for one percent.
3. Set the number of classes or labels and the test size. Binary fixes the class count at two.
4. Choose a class distribution and averaging method. Unknown uses balanced assumptions.

Accuracy alone cannot determine measured scores. Use the results to explore assumptions. Do not report estimates as measured experimental performance.

## Which results apply?

All calculators show one table of model-wide estimates. The shared metrics include precision, recall, F1, specificity, MCC, Cohen’s kappa, F0.5, F2, Jaccard, false positive rate, false negative rate and NPV.

| Calculator | Additional overall metrics |
| --- | --- |
| [Binary](https://sabhishek.in/Research/#binary) | Accuracy, balanced accuracy, G-mean and Youden’s J |
| [Multiclass](https://sabhishek.in/Research/#multiclass) | Accuracy and balanced accuracy |
| [Multilabel](https://sabhishek.in/Research/#multilabel) | Exact match, Hamming loss and label accuracy |

Copy table places only the Metric, Scope and Result headings and the displayed rows on the clipboard.

Top-5 requires rankings, ROC and precision–recall curves require scores and true labels, and model size and FLOPs depend on the architecture.

## Estimation method

The correct count is rounded to the nearest integer. The limit is 10 million samples and 10,000 classes or labels. For single-label tasks each class needs at least one sample.

- Single-label tasks allocate samples evenly or by reciprocal rank after assigning one example per class. A fixed-seed generator selects the specified number of errors uniformly without replacement and assigns a uniformly chosen wrong class.
- Multilabel accuracy is exact set agreement. Each failed sample has one flipped decision, distributed across labels in rotation. Each label occurs in about half the samples in balanced mode, or in fractions 1/2, 1/3, 1/4 and so on in imbalanced mode. The number of missed positives among flips is proportional to label prevalence, rounded to a whole count.

## Metrics

Precision, recall, F1 and specificity use one-vs-rest counts. Macro averages class scores equally. Weighted averages use actual support. Micro pools decision counts. F1 is computed before averaging. Binary scores default to macro averaging so the two classes receive equal weight. Balanced accuracy is macro recall. Binary G-mean and Youden’s J are symmetric in the two class recalls. Undefined per-class ratios count as zero in macro and weighted averages. Undefined aggregate scores display a dash.

Single-label accuracy measures correct predictions divided by total samples. Micro precision, recall and F1 equal that accuracy. Multilabel accuracy requires an exact set match. MCC and Cohen’s kappa use the global confusion matrix for single-label tasks and pooled binary decisions for multilabel tasks, independent of averaging.

## Development

Open index.html directly. No build step or external packages are required. Run `node --test test.mjs` to check the calculations. GitHub Pages serves the gh-pages branch. Update its index.html alongside main when releasing a change.

## Training and test curves

Open [Binary](https://sabhishek.in/Research/#binary/curves), [Multiclass](https://sabhishek.in/Research/#multiclass/curves) or [Multilabel](https://sabhishek.in/Research/#multilabel/curves) curves.

The curves tab has one input, the number of epochs (1 to 10,000). The last testing accuracy is the accuracy entered in Overall scores for that category. Epochs are numbered from 0 through N − 1. Accuracy is plotted on a fractional scale.

These are illustrative charts. The calculator uses a fixed seed and a rising trend for accuracy and a separate decay model for loss. The shaded areas show differences between the example series. The inputs cannot reconstruct training history, validation results, test trajectories or measured loss. Use recorded epoch logs for experimental reporting.

PNG and SVG exports use a white plot background in either theme. The explanation stays on the page. When sharing a chart or table, identify it as an illustration based on assumptions.

## ROC comparison

[Open the standalone ROC comparison](https://sabhishek.in/Research/#roc). Enter your model first, then add comparison rows. The first model is red and appears first in the legend. Scores can use fractions or percentages. The optional reference example loads eight user-supplied AUC values.

- **Accuracy** uses a hypothetical binary model with two normal score distributions of equal variance. The assumed threshold is halfway between their means, so sensitivity and specificity both equal the supplied accuracy. Under these assumptions the standardized separation is 2 Φ⁻¹(accuracy) and the estimated AUC is Φ(√2 Φ⁻¹(accuracy)), where Φ is the standard normal CDF. The legend marks these as estimates. This is not a general conversion from accuracy to AUC.
- **AUC** uses the supplied area directly. The standardized separation is √2 Φ⁻¹(AUC). In both modes the curve is defined by TPR = Φ(Φ⁻¹(FPR) + separation).

These shapes are illustrative. Scores alone cannot recover empirical threshold data. Use true labels and continuous prediction scores for experimental ROC reporting. The red dashed diagonal indicates chance. Save charts as ROC.png or ROC.svg.
