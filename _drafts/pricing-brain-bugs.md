---
layout: interactive
title: "Your brain's pricing bugs"
description: "Feel the prospect theory curve, watch the jam study play out, and run a gym that profits from present bias."
categories: [marketing]
tags: [isb, interactive, behavioural-economics, pricing, nudges, consumer-behaviour]
---

<!--
INTERACTIVE DRAFT. Chart code: /assets/posts/pricing-brain-bugs/pricing-brain-bugs.js
Preview locally with:  bundle exec jekyll serve --drafts
All numbers in the explorables are invented and illustrative, except the published study figures quoted in the text.
The quiz keeps the reader's answers only in the page. Nothing is stored or sent anywhere.
-->

<link rel="stylesheet" href="/assets/posts/pricing-brain-bugs/pricing-brain-bugs.css">

*Based on Nudges for Strategic Marketing (NDSM) with Prof. Om Narasimhan (Term 8) and Consumer Behaviour (COBE) with Prof. Poornima Vinoo (Term 7), ISB, PGP 2023-24. Also draws on MGTO (Prof. Hemant Kakkar and Prof. Chandrasekhar Sripada) and PBFN (Prof. Shiv Dixit). Case: Golconda Gym, NDSM in-class mini-case (publisher page not verified).*

Picture two shops. One charges 2% extra if you pay by card. The other gives 2% off for cash. The money is the same. But the first one feels like a penalty, and the second feels like a small win.

That gap between the maths and the feeling is what NDSM was about. Economics assumes we are calculators. Prof. Om Narasimhan's class was about the Humans who walk into shops. Here are five bugs worth knowing, because once you see them, you see them everywhere.

## Bug 1: Losses hurt more than gains feel good

Daniel Kahneman and Amos Tversky's prospect theory (1979) says we judge outcomes as gains or losses from a reference point, not as total wealth. Each extra rupee of gain or loss feels a bit smaller than the last. And the loss side is steeper. In NDSM we used the rule of thumb that a loss hurts about twice as much as an equal gain.

So a card surcharge is a loss. A cash discount is a gain you skip. Same ₹20, very different feelings. Hence the course's advice for sellers: split gains, bundle losses.

$$v(x) =
\begin{cases}
x^{\alpha} & x \ge 0 \\
-\lambda\,(-x)^{\beta} & x < 0
\end{cases}
\qquad \lambda \approx 2$$

Pick a pair of framings below and see where each lands on the curve. Then change how loss averse you are.

<figure class="ix-figure" data-ix="pricing-brain-bugs-curve">
  <div class="ix-controls">
    <label>Loss aversion λ
      <input type="range" name="lambda" min="1" max="3" step="0.1" value="2">
    </label>
    <label>Curvature α (1 = straight line)
      <input type="range" name="alpha" min="0.5" max="1" step="0.05" value="0.85">
    </label>
  </div>
  <div class="ix-controls">
    <button type="button" data-pair="surcharge">₹20 card surcharge vs ₹20 cash discount</button>
    <button type="button" data-pair="gains">Win ₹75 vs win ₹50 and then ₹25</button>
    <button type="button" data-pair="losses">Lose ₹75 vs lose ₹50 and then ₹25</button>
  </div>
  <div class="ix-readout">
    <span>λ <strong data-out="lambda"></strong></span>
    <span>α <strong data-out="alpha"></strong></span>
    <span><span data-out="nameA"></span> feels <strong data-out="feelA"></strong></span>
    <span><span data-out="nameB"></span> feels <strong data-out="feelB"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption><span data-out="verdict"></span> Model: the value function above with β = α. Feelings are in made-up "felt rupees".</figcaption>
</figure>

## Bug 2: The first number wins

Tversky and Kahneman described anchoring in 1974. When we guess a number, we start from whatever number is nearby and adjust too little. At MIT Sloan, Dan Ariely, George Loewenstein and Drazen Prelec showed how arbitrary the anchor can be. MBA students first said whether they would pay the last two digits of their social security number for items like wine or a cordless keyboard. Then they named their top price. Students in the top fifth of numbers offered about three times as much as the bottom fifth: roughly &#36;56 against &#36;16 for the keyboard.

My own notes on rationality from the programme list anchoring next to base-rate neglect, and MGTO's session on judgment drilled the same biases from the manager's side. For pricing, the MRP, the "was" price and the first quote in a negotiation all do work.

## Bug 3: Too much jam

Prof. Poornima Vinoo opened COBE with the jam study. Sheena Iyengar and Mark Lepper set up a tasting stand at Draeger's, an upscale grocery in Menlo Park, California. With 24 jams on display, 60% of passers-by stopped. With 6 jams, only 40% stopped. But of those who stopped, about 30% of the 6-jam group bought a jar, against about 3% of the 24-jam group. More choice drew a crowd and lost the sale.

<section class="ix-scrolly" data-ix="pricing-brain-bugs-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

Imagine **100 shoppers** walking past the big table, with **24 jams** on display. Each dot is one shopper.

</div>
<div class="ix-step" markdown="1">

The big display works as a magnet: **60%** stop to taste. That is 60 of our 100.

</div>
<div class="ix-step" markdown="1">

But only about **3%** of those who stopped buy a jar. Out of 100 passers-by, that is about **2 sales**.

</div>
<div class="ix-step" markdown="1">

Now the small table, with **6 jams**. Fewer people stop: **40%**, or 40 of 100.

</div>
<div class="ix-step" markdown="1">

About **30%** of those who stop buy a jar. That is **12 sales** per 100 passers-by, six times the big table.

</div>
  </div>
</section>

<p class="ix-note">Dots show 100 imaginary shoppers acting exactly like the study's averages (60% and 40% stopping, 3% and 30% of them buying), rounded to whole people.</p>

<!-- YOUR STORY: an SKU review in demand planning where cutting slow variants did or did not hurt total volume. -->

## Bugs 4 and 5: Defaults and the future you

Brigitte Madrian and Dennis Shea studied a US firm that switched its 401(k) retirement plan to automatic enrolment. Participation rose sharply, and many new joiners stayed at the default contribution rate the company had picked. Only the starting point changed. India's Economic Survey 2018-19 made the same point about the LPG "Give It Up" campaign: about one crore people gave up their subsidy, yet the Survey argued it lacked a strong default. In its words, "the default choice matters immensely."

Then there is present bias. We overweight now against every later day, so we plan to go to the gym tomorrow, every day. Stefano DellaVigna and Ulrike Malmendier found monthly gym members paid about &#36;17 per visit, when paying per visit cost &#36;10 to &#36;12. They expected about 9.5 visits a month and made about 4.

$$U_0 = u_0 + \beta \sum_{t=1}^{T} \delta^{t} u_t, \qquad 0 < \beta \le 1$$

With β = 0.5, a workout that costs 5 units of effort now and pays 8 units later feels like a loss today (−5 + 4 = −1). Planned for tomorrow, it looks like a gain (0.5 × (−5 + 8) = 1.5). Tomorrow-you always goes. Today-you never does. (My numbers, for the example.) In PBFN, Prof. Shiv Dixit showed how the same bias shapes policy, from savings defaults to sin taxes.

## The Golconda Gym pricing lab

Inspired by the NDSM mini-case, with invented numbers. You run a gym with two plans: an annual flat fee, or pay per visit. Three kinds of customer walk in. **Naive** members think they will come often and come rarely. **Sophisticated** members come just as rarely, but know it. **Steady** members come often and know it. Each picks the plan that looks best at sign-up.

<figure class="ix-figure" data-ix="pricing-brain-bugs-gym">
  <div class="ix-controls">
    <label>Annual flat fee
      <input type="range" name="fee" min="5000" max="25000" step="500" value="12000">
    </label>
    <label>Price per visit
      <input type="range" name="visit" min="100" max="1000" step="50" value="200">
    </label>
  </div>
  <div class="ix-controls">
    <label>Naive customers (share)
      <input type="range" name="naive" min="0" max="100" step="5" value="50">
    </label>
    <label>Sophisticated customers (share)
      <input type="range" name="soph" min="0" max="100" step="5" value="25">
    </label>
    <label>Steady customers (share)
      <input type="range" name="steady" min="0" max="100" step="5" value="25">
    </label>
  </div>
  <div class="ix-readout">
    <span>Flat fee <strong data-out="fee"></strong> a year</span>
    <span>Per visit <strong data-out="visit"></strong></span>
    <span>Mix <strong data-out="mix"></strong></span>
    <span>Gym profit from 100 sign-ups <strong data-out="profit"></strong></span>
    <span>On the annual plan <strong data-out="flatShare"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption><span data-out="naiveNote"></span> Model: a member goes about 10β times a month. Steady members have β = 1; naive and sophisticated members have β = 0.4, but naive ones plan as if β = 1. Each visit is worth ₹600 to a member and costs the gym ₹100 to serve. Members join the plan with the best expected value at sign-up, or stay away if neither is worth it. Invented, illustrative numbers.</figcaption>
</figure>

### Which customer are you?

<div class="bb-quiz" data-quiz="pricing-brain-bugs">
  <p class="ix-note">Your answers stay in this page. Nothing is saved or sent anywhere.</p>
  <fieldset>
    <legend>When you last joined a gym, how often did you plan to go?</legend>
    <label><input type="radio" name="bbq-plan" value="3"> Most days</label>
    <label><input type="radio" name="bbq-plan" value="2"> Two or three times a week</label>
    <label><input type="radio" name="bbq-plan" value="1"> Once a week or less</label>
  </fieldset>
  <fieldset>
    <legend>After the first month, how often did you actually go?</legend>
    <label><input type="radio" name="bbq-went" value="3"> Most days</label>
    <label><input type="radio" name="bbq-went" value="2"> Two or three times a week</label>
    <label><input type="radio" name="bbq-went" value="1"> Once a week or less</label>
  </fieldset>
  <fieldset>
    <legend>Would you pick a plan that charges you extra when you skip a booked session?</legend>
    <label><input type="radio" name="bbq-commit" value="yes"> Yes, I need the push</label>
    <label><input type="radio" name="bbq-commit" value="no"> No thanks</label>
  </fieldset>
  <div class="ix-controls">
    <button type="button" data-action="quiz-show">Show my type</button>
    <button type="button" data-action="quiz-reset">Start over</button>
  </div>
  <p class="bb-quiz__result" data-out="quiz" aria-live="polite"></p>
</div>

## What I took away

None of these bugs go away by knowing about them. John Beshears and Francesca Gino at Harvard Business School make this point well: rewiring the brain is very hard, so change the setting the decision is made in. So set good defaults for yourself, like an automatic SIP or a fixed gym slot. Notice the first number in any negotiation. And when you design a plan or a price, ask which bug it leans on, and whether that is fair.

<!-- YOUR STORY: one default you set up for yourself that stuck. -->

## Credits and sources

- Course: NDSM Nudges for Strategic Marketing, Prof. Om Narasimhan (LSE, teaching at ISB), Indian School of Business.
- Course: COBE Consumer Behaviour, Prof. Poornima Vinoo; MGTO Management of Organizations, Prof. Hemant Kakkar (Duke Fuqua) and Prof. Chandrasekhar Sripada; PBFN Public Finance, Prof. Shiv Dixit; Indian School of Business. My rationality notes are my own study notes from the programme.
- Case: Golconda Gym, NDSM in-class mini-case and Excel exercise (publisher page not verified). Numbers in this article are invented.
- Prospect Theory: An Analysis of Decision under Risk: Econometrica 47(2), Kahneman and Tversky (1979): reference points; value curve concave for gains, convex and steeper for losses. <https://www.econometricsociety.org/publications/econometrica/1979/03/01/prospect-theory-analysis-decision-under-risk>
- Judgment under Uncertainty: Heuristics and Biases: Science 185, Tversky and Kahneman (1974): adjustment from an anchor. <https://pubmed.ncbi.nlm.nih.gov/17835457/>
- "Coherent Arbitrariness": Stable Demand Curves Without Stable Preferences: Quarterly Journal of Economics, Ariely (MIT Sloan), Loewenstein and Prelec (MIT Sloan) (2003): social security number anchoring with MIT Sloan MBA students. <https://www.cmu.edu/dietrich/sds/docs/loewenstein/CoherentArbit.pdf>
- When Choice is Demotivating: Journal of Personality and Social Psychology 79(6), Iyengar and Lepper (2000): the jam study at Draeger's, 60% vs 40% stopping and 3% vs 30% buying. <https://faculty.washington.edu/jdb/345/345%20Articles/Iyengar%20&%20Lepper%20(2000).pdf>
- The Power of Suggestion: Inertia in 401(k) Participation and Savings Behavior: NBER Working Paper 7682, Madrian and Shea (2000; QJE 2001): automatic enrolment raises participation; defaults stick. <https://www.nber.org/papers/w7682>
- Paying Not to Go to the Gym: American Economic Review 96(3), DellaVigna and Malmendier (2006): &#36;17.27 per visit on monthly plans; expected 9.5 vs actual 4.17 visits. <https://eml.berkeley.edu/%7Eulrike/Papers/gym.pdf>
- Policy for Homo Sapiens, Not Homo Economicus: Economic Survey 2018-19, Vol. 1, Ch. 2, Government of India: Give It Up campaign and the power of defaults. <https://www.indiabudget.gov.in/budget2019-20/economicsurvey/doc/vol1chapter/echap02_vol1.pdf>
- Leaders as Decision Architects: Harvard Business Review, John Beshears and Francesca Gino (2015): change the decision environment rather than try to rewire the brain. <https://hbr.org/2015/05/leaders-as-decision-architects>
- Poornima Vinoo, faculty profile: Indian School of Business: Assistant Professor of Marketing; financial decision-making and consumer wellbeing. <https://www.isb.edu/faculty-and-research/faculty-directory/poornima-vinoo>

<script src="/assets/posts/pricing-brain-bugs/pricing-brain-bugs.js"></script>
