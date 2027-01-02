---
layout: interactive
title: "Beat the naive forecast"
description: "An explorable on why every forecasting model has to beat the lazy guess on data it has never seen."
categories: [operations]
tags: [isb, interactive, forecasting, analytics, machine-learning]
---

<!--
Interactive draft built from /move37-isb/articles/04-naive-forecast.md.
Chart code: /assets/posts/beat-the-naive-forecast/beat-the-naive-forecast.js
Preview locally with:  bundle exec jekyll serve --drafts
-->

<link rel="stylesheet" href="/assets/posts/beat-the-naive-forecast/beat-the-naive-forecast.css">

*Based on Forecasting Analytics (FCAS) with Prof. Galit Shmueli and Prof. Rajib Saha, ISB, Term 7, AY 2023-24, with ideas from Machine Learning Basics for Managers (MLBM, Prof. Sudhir Voleti), Business Analytics using Data Mining (BADM, Prof. Vandith Pamuru) and Org 2.0 (ORG-2, Prof. Prothit Sen). Case: Forecasting Transportation Demand (bicup2006) (publisher page not verified).*

I forecast demand for a living. So here is an uncomfortable question. Is my forecast better than just saying "next month will look like last month"? That lazy guess has a name. It is the naive forecast, and it is surprisingly hard to beat.

FCAS drilled one idea into us: every fancy model has to earn its place against that lazy guess. This post lets you try, on data your model has never seen.

<!-- YOUR STORY: a planning cycle when a clever model looked great in the review deck and then missed the next quarter ... -->

## The bar every model has to clear

There are two naive forecasts. The plain one says tomorrow equals today. The seasonal one says this July equals last July. They cost nothing, and they work better than you would expect. J. Scott Armstrong and co-authors reviewed 32 papers with 97 comparisons of simple and complex forecasting methods. None showed complex methods reliably winning. Where errors were measured, complexity raised them by 27% on average.

So the naive forecast is the benchmark. If your model cannot beat it, ship the naive forecast.

<section class="ix-scrolly" data-ix="beat-the-naive-forecast-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

Here are four years of invented monthly sales for a detergent-like product. Every October the festive season lifts sales by about a third, and the whole line drifts upward as the brand grows.

</div>
<div class="ix-step" markdown="1">

Now hide the last twelve months from yourself. The first three years are the **training** period: the model may look at them. The last year is the **validation** period. It is one full season long, festive peak included.

</div>
<div class="ix-step" markdown="1">

The plain **naive** forecast takes the last training month and repeats it for the whole year. It sails straight past the festive peak. Validation MAPE: <strong data-out="naive-mape">18.2%</strong>.

</div>
<div class="ix-step" markdown="1">

The **seasonal naive** forecast copies last year, month by month. It gets the festive peak right, but it misses a year of growth. Validation MAPE: <strong data-out="snaive-mape">9.3%</strong>.

</div>
<div class="ix-step" markdown="1">

That <strong data-out="snaive-mape">9.3%</strong> is the bar. Any model we build has to beat it on the validation months, not on the months it was fitted to.

</div>
  </div>
</section>

## Fit is not forecast

Here is the trap. A model judged on the data it was built from will always look good. It has seen the answers. The HBR tip on overfitting puts it plainly: an overfit model describes random noise, not the real pattern.

The fix is to hide some data from yourself. Fit on the earlier part of the series, the training period. Test on the later part, the validation period. FCAS taught us to make that window at least one full season long.

Galit Shmueli makes the same point in "To Explain or to Predict?". Accuracy on training data is too optimistic. Only a holdout tells you how the model will do next month.

### Try it: the split and the scoreboard

Drag the split (or use the slider) to choose where training ends. Then add the two naive forecasts and compare their errors on the months they were fitted to against the months they never saw.

<figure class="ix-figure" data-ix="beat-the-naive-forecast-split">
  <div class="ix-controls">
    <label>Training ends after month
      <input type="range" name="split" min="24" max="43" step="1" value="36">
    </label>
    <div class="nf-buttons">
      <button type="button" data-action="naive" aria-pressed="false">Add naive</button>
      <button type="button" data-action="snaive" aria-pressed="false">Add seasonal naive</button>
    </div>
  </div>
  <div class="ix-readout">
    <span>Training <strong data-out="train"></strong> (<span data-out="pct"></span> of the series)</span>
    <span>Validation <strong data-out="valid"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <div class="nf-score"></div>
  <figcaption><span data-out="warn"></span> Faint lines are one-step fits on training months; solid lines are forecasts made from the end of training. Training errors are scored from month 13, so both forecasts are measured on the same months. Sales are invented and illustrative, in thousand cases.</figcaption>
</figure>

$$\text{MAE} = \frac{1}{n}\sum \lvert y_t - F_t \rvert \qquad \text{RMSE} = \sqrt{\frac{1}{n}\sum (y_t - F_t)^2} \qquad \text{MAPE} = \frac{100}{n}\sum \left\lvert \frac{y_t - F_t}{y_t} \right\rvert$$

Which metric matters depends on what an error costs you. RMSE punishes big misses. MAPE is easy to explain to sales.

## Smoothing: listening to recent data, but not too much

Exponential smoothing keeps a running "level" and nudges it towards each new data point. The constant alpha decides how hard. A high alpha chases every blip. A low alpha barely reacts.

Holt's method adds a trend that updates the same way, with its own constant beta. Holt-Winters adds a seasonal pattern with a third constant, gamma. Prof. Stephen Graves's MIT supply chain lectures describe the same family: smoothing the deseasonalised level, the trend and the seasonal factors separately.

$$\begin{aligned}
L_t &= \alpha (y_t - S_{t-M}) + (1-\alpha)(L_{t-1} + T_{t-1}) \\
T_t &= \beta (L_t - L_{t-1}) + (1-\beta) T_{t-1} \\
S_t &= \gamma (y_t - L_t) + (1-\gamma) S_{t-M} \\
F_{t+k} &= L_t + k\,T_t + S_{t+k-M}
\end{aligned}$$

### Try it: tune Holt-Winters, try to beat naive

Same series, with training ending after month 36. The starting settings fit the training years far better than seasonal naive does, and still lose on validation. Pick a method and move the constants until your model wins. Watch the training columns and the validation columns: they do not always move together. Then shuffle the noise and see whether your favourite settings still win.

<figure class="ix-figure" data-ix="beat-the-naive-forecast-smoothing">
  <div class="ix-controls">
    <label>Method
      <select name="method">
        <option value="ses">Simple smoothing (level only)</option>
        <option value="holt">Holt (level + trend)</option>
        <option value="hwa">Holt-Winters, additive seasonality</option>
        <option value="hwm" selected>Holt-Winters, multiplicative seasonality</option>
      </select>
    </label>
    <label>Alpha (level)
      <input type="range" name="alpha" min="0" max="1" step="0.05" value="0.5">
    </label>
    <label>Beta (trend)
      <input type="range" name="beta" min="0" max="1" step="0.05" value="0.2">
    </label>
    <label>Gamma (season)
      <input type="range" name="gamma" min="0" max="1" step="0.05" value="0.2">
    </label>
    <div class="nf-buttons">
      <button type="button" data-action="shuffle">Shuffle noise</button>
      <button type="button" data-action="reset">Reset</button>
    </div>
  </div>
  <div class="ix-readout">
    <span><strong data-out="method"></strong></span>
    <span>alpha <strong data-out="alpha"></strong></span>
    <span>beta <strong data-out="beta"></strong></span>
    <span>gamma <strong data-out="gamma"></strong></span>
    <span>Series: <span data-out="draw"></span></span>
  </div>
  <div class="ix-chart"></div>
  <div class="nf-score"></div>
  <figcaption><span data-out="gap"></span> The additive equations are shown above; the multiplicative version divides by the seasonal factor instead of subtracting it. Starting level, trend and seasonal factors come from the first two years. Data invented and illustrative.</figcaption>
</figure>

## Overfitting, one wiggle at a time

MLBM showed this with decision trees. Grow the tree deep enough and training accuracy hits 100%, while test accuracy falls. ORG-2 showed it with regression. Add enough variables and in-sample R-squared climbs while out-of-sample fit collapses.

In my ORG-2 poll answer, I proposed a regression for my old logistics job at Grasim. It would predict route freight rates from financing, manpower, distance and tolls. That model needs a holdout. One that memorises last year's quotes tells procurement nothing new.

### Try it: the wiggle slider

Forty invented routes: freight cost per tonne against distance. Twenty-eight (filled dots) train the curve; twelve (hollow dots) are held back. Raise the polynomial degree and watch the two error lines on the right part ways.

<figure class="ix-figure" data-ix="beat-the-naive-forecast-wiggle">
  <div class="ix-controls">
    <label>Polynomial degree
      <input type="range" name="degree" min="1" max="12" step="1" value="1">
    </label>
    <div class="nf-buttons">
      <button type="button" data-action="rerun">Run again (new noise and split)</button>
    </div>
  </div>
  <div class="ix-readout">
    <span>Degree <strong data-out="deg"></strong>: <span data-out="verdict"></span></span>
    <span>Training error <strong data-out="train"></strong></span>
    <span>Validation error <strong data-out="valid"></strong></span>
    <span>Lowest validation error at degree <strong data-out="best"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Least-squares polynomial fit on a random 70/30 split. Training error only ever falls as the degree rises; validation error falls, then climbs. The dashed ring marks the lowest validation error. Where it sits moves from draw to draw, which is why a single holdout is a guide, not a verdict. Routes and costs are invented and illustrative.</figcaption>
</figure>

MLU-Explain frames this as bias against variance. Too simple misses the pattern. Too flexible learns the noise. Only held-out data finds the middle.

## What I took away

Before I trust any forecast now, I ask one question: what is its error on data it never saw, next to the naive forecast? If nobody can answer, the model has not been tested. The lazy guess is a better teacher than it looks.

## Credits and sources

- Course: FCAS Forecasting Analytics, Prof. Galit Shmueli and Prof. Rajib Saha, Indian School of Business. Also MLBM Machine Learning Basics for Managers (Prof. Sudhir Voleti), BADM Business Analytics using Data Mining (Prof. Vandith Pamuru) and ORG-2 Org 2.0 (Prof. Prothit Sen), Indian School of Business.
- Case: Forecasting Transportation Demand (bicup2006), used in FCAS for ensembles and the full forecasting process (publisher page not verified). The Amtrak ridership running example comes from the course textbook.
- [Practical Time Series Forecasting: A Hands-On Guide](https://galitshmueli.com/node/822): Galit Shmueli, Axelrod Schnall (2011 listing; the course used the 3rd edition): the course textbook.
- [To Explain or to Predict?](https://ar5iv.arxiv.org/html/1101.0891): Galit Shmueli, Statistical Science (2010): training-data accuracy is overly optimistic; use a holdout the model did not see.
- [Lectures 4 and 5, 15.772J D-Lab: Supply Chains](https://ocw.mit.edu/courses/15-772j-d-lab-supply-chains-fall-2014/223baf42bfc2f7c58ed8840ef5a9c2d6_MIT15_772JF14_Lec04-Lec05.pdf): MIT OpenCourseWare, MIT Sloan School of Management, Prof. Stephen Graves (Fall 2014): exponential smoothing, Holt-Winters, forecasts always carry error. ([course page](https://ocw.mit.edu/courses/15-772j-d-lab-supply-chains-fall-2014/))
- [Beware the Overfit Trap in Data Analysis](https://hbr.org/tip/2017/01/beware-the-overfit-trap-in-data-analysis): Harvard Business Review management tip (2017): overfitting defined; split into training and validation sets.
- [Assessing Prediction Accuracy of Machine Learning Models](https://store.hbr.org/product/assessing-prediction-accuracy-of-machine-learning-models/621045): Michael W. Toffel, Natalie Epstein, Kris Ferreira, Yael Grushka-Cockayne, Harvard Business School note 621045 (2020): overfitting, training and test data, cross-validation, accuracy measures. Suggested further reading.
- [Importance of Simple Forecasting Methods](https://magazine.wharton.upenn.edu/digital/importance-of-simple-forecasting-methods/): J. Scott Armstrong, Wharton Magazine (2015): 32 papers, 97 comparisons, complexity raised errors by 27% on average.
- [The Bias Variance Tradeoff](https://mlu-explain.github.io/bias-variance/): Jared Wilber and Brent Werness, MLU-Explain (2021): style reference for the wiggle slider and the bias-variance framing.
- [Rajib Saha faculty page](https://www.isb.edu/faculty-and-research/faculty-directory/rajib-saha): Indian School of Business: Associate Professor of Information Systems.

<p class="ix-note">Model notes: sales are invented (trend times a festive seasonal shape times 5% noise, seeded so the page repeats). Naive: F(t+1) = y(t). Seasonal naive: F(t+k) = y(t+k−12). Validation forecasts are made from the end of training only. The wiggle chart fits Chebyshev polynomials by least squares.</p>

<script src="/assets/posts/beat-the-naive-forecast/beat-the-naive-forecast.js"></script>
