# Accuracy to precision, recall and F1

[Open the table](https://sabhishek.in/Research/)

Enter a single accuracy value. For instance, 0.925, 92.5 and 92.5% each mean 92.5%. Bare values from 0 through 1 are treated as fractions. Type 1% for one percent.

The table shows possible binary classification results. You cannot recover a model’s exact precision or recall from accuracy alone. The first examples assume equally sized classes. The button below the table lists every integer confusion matrix for the displayed sample size, with all possible class balances.

## Assumptions

The illustrative sample size is 100 multiplied by 10 for each significant decimal place in the percentage. For 92.5%, this gives 925 correct out of 1,000 samples. A reported accuracy rounded by the original author may correspond to different counts.

For C correct predictions and E errors, there are (C + 1)(E + 1) matrices. TP ranges from 0 through C, FN from 0 through E, TN = C − TP and FP = E − FN. Rows are calculated on demand using integer arithmetic.

- Precision = TP / (TP + FP)
- Recall = TP / (TP + FN)
- F1 = 2TP / (2TP + FP + FN)
- Specificity = TN / (TN + FP)

A dash indicates a zero denominator. Scores are rounded to two decimal places.

Open index.html locally to use offline. Run tests with `node --test test.mjs`. GitHub Pages serves the gh-pages branch.
