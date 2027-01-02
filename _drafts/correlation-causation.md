---
layout: interactive
title: "Correlation, causation and the psychic marketer"
description: "Play the psychic marketer, watch peeking fake an A/B test winner, and split sales credit fairly with Shapley values."
categories: [data]
tags: [isb, interactive, experiments, causal-inference, ab-testing, attribution, statistics]
---

<!--
INTERACTIVE DRAFT. Chart code: /assets/posts/correlation-causation/correlation-causation.js
Preview locally with:  bundle exec jekyll serve --drafts
All numbers in the explorables are invented and illustrative.
-->

<link rel="stylesheet" href="/assets/posts/correlation-causation/correlation-causation.css">

*Based on Business Experiments and Data-Driven Organizations (BEDO) with Prof. Gal Oestreicher-Singer and Prof. Jui Ramaprasad, ISB, Term 7, 2023-24. Also draws on DSMM (Prof. Madhu Viswanathan), DVIS (Prof. Saharsh Agarwal), SMM (Prof. Pallavi Basu) and LSAW (Prof. Saharsh Agarwal and Prof. Anindya Ghose). Case: The Psychic Marketer, BEDO class exercise (publisher page not verified).*

Every October, ad spend goes up. Every October, sales go up. So the ads work, right? Maybe. Or maybe it is Diwali, and people would have bought anyway.

In most offices, two lines move together and someone wants a slide saying one caused the other. BEDO is the course that gives you the words to push back, politely.

## The psychic marketer

Here is the game from our first BEDO class, with my own numbers. You have 12 customers and free samples for half of them. Next month you check who spent more.

Most of us send samples to our best customers. They then spend a lot more than the rest, and the sample looks like a hit. But those customers were always going to spend more. The gap you measured is mostly who they are, not what the sample did. That is selection bias.

Try it. Each card shows what a customer spent last month. Pick six to get a sample, then press Reveal. Because the numbers are invented, we know what every customer would spend with a sample and without one, so we know the true effect.

<figure class="ix-figure" data-ix="correlation-causation-psychic">
  <div class="ix-controls">
    <button type="button" data-action="top">Send to top spenders</button>
    <button type="button" data-action="coins">Flip coins</button>
    <button type="button" data-action="clear">Clear picks</button>
    <button type="button" data-action="reveal">Reveal</button>
    <button type="button" data-action="replay">Replay 1,000 times</button>
    <button type="button" data-action="reseed">Run again</button>
  </div>
  <div class="cc-cards" aria-label="Twelve customer cards"></div>
  <div class="ix-readout">
    <span>Picked <strong data-out="picked"></strong></span>
    <span>Measured effect <strong data-out="measured"></strong></span>
    <span>True average effect <strong data-out="truth"></strong></span>
    <span data-out="verdict"></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Measured effect = average spend of the sampled group minus average spend of the rest. The coins here always split the twelve six and six. Replay draws 1,000 random splits: they centre on the true effect, but with only 12 customers any single split can still miss by a lot. Illustrative numbers.</figcaption>
</figure>

The fix sounds too simple. Flip a coin for each customer. Now both groups look alike on average, so the untreated group shows what the treated group would have done without a sample. That missing "what would have happened" is the counterfactual. Hal Varian, Google's chief economist, calls randomised trials the gold standard for causal inference for exactly this reason. MIT Sloan's Sinan Aral and colleagues used this trick on a news site. They gave randomly chosen comments an up-vote, and those comments ended up rated 25% higher on average. Only randomising could show the up-vote itself did that.

## Why testing beats arguing

Ron Kohavi and Harvard Business School's Stefan Thomke tell a story about Bing. In 2012 an employee suggested changing how ad headlines were shown. It sat as a low priority for more than six months. When an engineer finally ran an A/B test, revenue rose 12%, worth over &#36;100 million a year in the US alone.

A/B tests have their own traps. The biggest is peeking: checking every morning and stopping the day it looks significant. Evan Miller showed that this breaks the maths. In a worst case, with a check after every visitor, a change that does nothing can look like a winner about 26% of the time, not the 5% you thought. Peek ten times and your "1%" result is really a 5% one.

$$\widehat{\text{ATE}} = \bar{Y}_{\text{treatment}} - \bar{Y}_{\text{control}}
\qquad
t = \frac{\hat{p}_B - \hat{p}_A}{\sqrt{\hat{p}(1-\hat{p})\left(\frac{1}{n_A} + \frac{1}{n_B}\right)}}$$

Below, two identical buttons race each other. The true lift is zero, so every "winner" is a false one. The line is the running p-value, checked once a day. Each time you peek and it sits under 0.05, you would have shipped a change that does nothing.

<figure class="ix-figure" data-ix="correlation-causation-peeking">
  <div class="ix-controls">
    <label>Visitors per day
      <input type="range" name="visitors" min="100" max="5000" step="100" value="1000">
    </label>
    <label>Baseline conversion (%)
      <input type="range" name="base" min="1" max="20" step="1" value="5">
    </label>
    <label>Days the test runs
      <input type="range" name="days" min="7" max="60" step="1" value="30">
    </label>
    <label>How often you peek
      <select name="peek">
        <option value="never">Never (only at the end)</option>
        <option value="weekly">Weekly</option>
        <option value="daily" selected>Daily</option>
      </select>
    </label>
  </div>
  <div class="ix-controls">
    <button type="button" data-action="one">Run one test</button>
    <button type="button" data-action="many">Run 500 experiments</button>
  </div>
  <div class="ix-readout">
    <span>Visitors <strong data-out="visitors"></strong> a day</span>
    <span>Baseline <strong data-out="base"></strong></span>
    <span>Days <strong data-out="days"></strong></span>
    <span>This test: <strong data-out="result"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <div class="ix-readout">
    <span>False winners in 500 tests: never peek <strong data-out="fpNever">?</strong></span>
    <span>weekly <strong data-out="fpWeekly">?</strong></span>
    <span>daily <strong data-out="fpDaily">?</strong></span>
  </div>
  <div class="cc-fp-chart"></div>
  <figcaption>Model: each day, half the visitors see A and half see B, both converting at the same baseline rate. A two proportion z test runs on the running totals at every peek. A test counts as a false winner if any peek shows p &lt; 0.05. Simulated, illustrative.</figcaption>
</figure>

The fix is boring and it works: decide the sample size before you start, and read the result once.

## When the total lies: Simpson's paradox

In fall 1973, Berkeley's graduate school admitted about 44% of 8,442 men who applied, and about 35% of 4,321 women. It looks like bias. Peter Bickel and colleagues checked department by department in *Science* in 1975. Within departments, the pattern mostly vanished. Women had applied more often to crowded departments that rejected most applicants, men and women alike. The mix created the gap.

We worked through this data in DVIS with Prof. Saharsh Agarwal. Since then, I never trust an average without asking what mix sits under it.

<!-- YOUR STORY: a forecast accuracy number that fell overall while every category improved, because the mix moved towards harder SKUs. -->

## Who gets credit for the sale?

Marketing has its own version of this puzzle. A shopper sees an Instagram ad, later searches, and then buys from an email link. Last-click attribution hands all the credit to the email, the last thing touched before the sale. In DSMM, Prof. Madhu Viswanathan showed us a fairer split, the Shapley value, from game theory. Each channel gets its average extra contribution across every order in which the channels could have joined.

$$\phi_i = \sum_{S \subseteq N \setminus \{i\}} \frac{|S|!\,(n-|S|-1)!}{n!}\,\big[v(S \cup \{i\}) - v(S)\big]$$

Scroll through a made-up example to see how four rules split the same ₹180.

<section class="ix-scrolly" data-ix="correlation-causation-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

In a made-up example, search alone brings **₹100**, Instagram alone **₹60** and email alone **₹20**. In pairs, search and Instagram bring ₹160, search and email ₹130, Instagram and email ₹90. All three together bring **₹180**.

</div>
<div class="ix-step" markdown="1">

**Last click.** The shopper bought from an email link, so email gets all ₹180. The channel that brings ₹20 on its own is now the hero.

</div>
<div class="ix-step" markdown="1">

**First click.** Flip the rule and Instagram, which started the journey, gets all ₹180. Same sale, opposite story.

</div>
<div class="ix-step" markdown="1">

**Linear.** Split it evenly: ₹60 each. Fairer looking, but it ignores that search does most of the work.

</div>
<div class="ix-step" markdown="1">

**Shapley, one ordering.** Imagine the channels join one by one: search, then Instagram, then email. Each gets what it adds when it arrives: search ₹100, Instagram ₹160 − ₹100 = ₹60, email ₹180 − ₹160 = ₹20.

</div>
<div class="ix-step" markdown="1">

**Shapley, all six orderings.** Do this for every order and average what each channel adds.

| Order | Search | Instagram | Email |
|---|---|---|---|
| S, I, E | 100 | 60 | 20 |
| S, E, I | 100 | 50 | 30 |
| I, S, E | 100 | 60 | 20 |
| I, E, S | 90 | 60 | 30 |
| E, S, I | 110 | 50 | 20 |
| E, I, S | 90 | 70 | 20 |

Shapley gives search about **₹98**, Instagram about **₹58** and email about **₹23**.

</div>
  </div>
</section>

Ron Berman at Wharton found that last-touch rules also invite gaming: publishers can target people who would have bought anyway and collect the credit.

## What I took away

Before I believe a chart, I ask three things. Could something else drive both lines? Who chose who got the treatment? Would the answer survive splitting the data by group? When I can, I run a small test instead of arguing. And when I do run one, I decide the sample size first and do not peek.

## Credits and sources

- Course: BEDO Business Experiments and Data-Driven Organizations, Prof. Gal Oestreicher-Singer (Tel Aviv University) and Prof. Jui Ramaprasad (University of Maryland), Indian School of Business.
- Course: DSMM Digital and Social Media Marketing, Prof. Madhu Viswanathan; DVIS Data Visualization, Prof. Saharsh Agarwal; SMM Statistical Methods for Management Decisions, Prof. Pallavi Basu; LSAW Leveraging Web 2.0, Prof. Saharsh Agarwal and Prof. Anindya Ghose (NYU Stern); Indian School of Business.
- Case: The Psychic Marketer, BEDO in-class exercise (publisher page not verified). Numbers in this article are invented.
- The Surprising Power of Online Experiments: Harvard Business Review, Ron Kohavi and Stefan Thomke (2017): the Bing ad headline test, 12% revenue lift, over &#36;100 million a year. <https://hbr.org/2017/09/the-surprising-power-of-online-experiments>
- Stefan H. Thomke, faculty profile: Harvard Business School: author of Experimentation Works (2020). <https://www.hbs.edu/faculty/profile/6566>
- How online ratings affect your judgment: MIT News (2013): Sinan Aral (MIT Sloan) and colleagues' randomised experiment on 101,281 comments, showing social influence bias. <https://news.mit.edu/2013/how-online-ratings-affect-your-judgment-0808>
- Sex Bias in Graduate Admissions: Data from Berkeley: Bickel, Hammel and O'Connell, Science 187 (1975): fall 1973 admission figures and the department-level finding. <https://homepage.stat.uiowa.edu/~mbognar/1030/Bickel-Berkeley.pdf>
- How Not To Run an A/B Test: Evan Miller (2010): peeking and early stopping inflate false positives (26.1% worst case). <https://www.evanmiller.org/how-not-to-run-an-ab-test.html>
- Causal Inference in Economics and Marketing: Hal Varian, Google (PNAS, draft dated 2016): confounding in ad spend; randomised trials as the gold standard. <https://people.ischool.berkeley.edu/~hal/Papers/cause-PNAS4.pdf>
- Beyond the Last Touch: Attribution in Online Advertising: Ron Berman, The Wharton School (2015): last-touch versus Shapley attribution and baseline gaming. <https://knowledge.wharton.upenn.edu/wp-content/uploads/2015-07-27-attribution.pdf>
- Madhu Viswanathan, faculty profile: Indian School of Business: Associate Professor of Marketing. <https://www.isb.edu/faculty-and-research/faculty-directory/madhu-viswanathan>
- Saharsh Agarwal, faculty profile: Indian School of Business: Assistant Professor of Information Systems. <https://discover.isb.edu/about/saharsh-agarwal/>

<p class="ix-note">Models: the psychic marketer uses 12 invented customers with a known spend with and without a sample (true average effect ₹200). The peeking machine simulates two identical conversion rates. The attribution example uses invented sales for each mix of channels.</p>

<script src="/assets/posts/correlation-causation/correlation-causation.js"></script>
