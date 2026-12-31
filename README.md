# Accuracy Explorer

Explore every integer binary confusion matrix consistent with a reported accuracy and sample size. Open index.html in a browser. No installation, uploads, or server needed.

## Method

For each compatible count C of correct predictions among N examples, set E = N − C. Choose TP from 0 through C and FN from 0 through E. The other cells follow from TN = C − TP and FP = E − FN. This yields (C + 1)(E + 1) distinct tables. If the actual positive count P is known, only FN = P − TP is allowed, with TP between max(0, P − E) and min(C, P).

For example, 90% accuracy on 100 observations permits 1,001 tables. With 20 actual positives, 11 remain. One has TP 10, FN 10, FP 0, TN 80. Another has TP 20, FN 0, FP 10, TN 70. Precision changes from 100% to 66.67% as recall changes from 50% to 100%.

Each table counts once. Frequencies describe the enumeration and do not estimate probabilities. Zero denominators produce missing values. AUC requires information across thresholds. Use a single pooled test set, since averages across folds need not correspond to an integer table.

CSV exports use unit fractions for rates. The interactive view supports up to one million tables per analysis.
