---
layout: interactive
title: "What would you pay?"
description: "An explorable on willingness to pay, price menus and the option nobody is meant to buy."
categories: [marketing]
tags: [isb, interactive, pricing, behavioural-economics, strategy]
---

<!--
Interactive draft built from /move37-isb/articles/05-what-would-you-pay.md.
Chart code: /assets/posts/what-would-you-pay/what-would-you-pay.js
Preview locally with:  bundle exec jekyll serve --drafts
-->

<link rel="stylesheet" href="/assets/posts/what-would-you-pay/what-would-you-pay.css">

*Based on Pricing (PRCG) with Prof. Manish Gangwar, ISB, Term 5, AY 2023-24, with ideas from Nudges for Strategic Marketing (NDSM, Prof. Om Narasimhan), Business-to-Business Marketing (BBMK, Prof. D.V.R. Seshadri) and Marketing Strategy (MKTS, Prof. Prakash Bagri). Cases: Adios Junk Mail (Darden Business Publishing, Mark E. Parry and Janet Fitzgerald, M-0553, 1999); Cambridge Software Corporation (publisher page not verified); Golconda Gym, NDSM in-class mini-case (publisher page not verified).*

Think of the last subscription you paid for. What is the most you would have paid? Most of us have no idea. Neither do most companies.

Pricing was the ISB course where I stopped thinking of price as "cost plus something". Price is how a firm captures the value it creates. First find out what people would pay. Then design a menu where each person picks the option meant for them. Then, if you are sneaky, add an option nobody is meant to pick.

<!-- YOUR STORY: a price you saw at a shop or online that felt too good to be true, and what it did to your trust ... -->

## Cost is the floor, not the price

Cost-plus pricing is comfortable, but cost tells you nothing about what the product is worth to the buyer.

PRCG gave us a cleaner way to think. Start from the customer's next-best alternative. What would they use if your product did not exist, and what does it cost them? Then add what your product does better, and subtract what it does worse. That gives the economic value to the customer, which sets the ceiling.

BBMK put it in one line. A customer buys from you only if your value minus price beats the alternative's. Rearrange it for the highest price you can charge.

$$(V_m - P_m) > (V_{nba} - P_{nba}) \quad\Longrightarrow\quad P_m^{\max} = (V_m - V_{nba}) + P_{nba}$$

But the ceiling is not the target. An MIT Sloan Management Review piece, "Why the Highest Price Isn't the Best Price", argues that pricing at the very maximum strains the relationship. Sharing some of the value builds trust and wins more of the customer's business over time.

## Asking people what they would pay

People are bad at the question "What would you pay?". Peter van Westendorp, a Dutch economist, proposed a better set in 1976. Ask four questions instead. At what price is it so cheap you doubt the quality? A bargain? Getting expensive? Too expensive to consider?

Plot the answers as four curves. Where "too cheap" crosses "too expensive" is the optimal price point. Where "cheap" crosses "expensive" is the indifference point. The acceptable range runs between the point of marginal cheapness and the point of marginal expensiveness.

<section class="ix-scrolly" data-ix="what-would-you-pay-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

Say 200 people answer the four questions about a made-up yearly subscription. Start with **too expensive**. At each price, the curve shows the share of people who would not even consider it. It climbs as the price climbs.

</div>
<div class="ix-step" markdown="1">

Now add **too cheap**: the share who would doubt the quality at that price. It falls as the price rises. The two cross at <strong data-out="opp">&#36;18.33</strong>, where as many people think it is too cheap as think it is too expensive. That is the **optimal price point**.

</div>
<div class="ix-step" markdown="1">

The milder pair, **a bargain** and **getting expensive**, cross at <strong data-out="ipp">&#36;19.87</strong>. That is the **indifference point**: as many people call the price a bargain as call it expensive.

</div>
<div class="ix-step" markdown="1">

Cross each extreme curve with the opposite mild one. "Too cheap" meets "getting expensive" at the **point of marginal cheapness**, <strong data-out="pmc">&#36;15.56</strong>. "Too expensive" meets "a bargain" at the **point of marginal expensiveness**, <strong data-out="pme">&#36;23.53</strong>. Between them sits the acceptable range.

</div>
<div class="ix-step" markdown="1">

That is the whole meter: four questions, four curves, one range. It tells you where people feel comfortable. It does not tell you where you make the most money. Try that next.

</div>
  </div>
</section>

For PRCG's first individual assignment, I ran this on the Adios Junk Mail case. The service was charging &#36;15 a year and was considering &#36;30 to &#36;35. My curves put marginal cheapness near &#36;18, marginal expensiveness near &#36;25 and the indifference point at &#36;24. The optimal point came out at &#36;19. My margin table agreed. My conclusion was that &#36;30 to &#36;35 would push demand off a cliff.

### Try it: the price sensitivity meter

Drag the price line (or use the slider). The top chart shows how people feel about the price. The bottom chart shows what you earn from the people who still buy. Change the unit cost and watch the star move.

<figure class="ix-figure" data-ix="what-would-you-pay-psm">
  <div class="ix-controls">
    <label>Price per year
      <input type="range" name="price" min="5" max="50" step="0.5" value="20">
    </label>
    <label>Unit cost per subscriber
      <input type="range" name="cost" min="0" max="10" step="0.5" value="4">
    </label>
    <div class="wy-buttons">
      <button type="button" data-action="resurvey">New survey (200 new answers)</button>
    </div>
  </div>
  <div class="ix-readout">
    <span>Price <strong data-out="price"></strong> (<span data-out="where"></span>)</span>
    <span>Too cheap <strong data-out="tc"></strong></span>
    <span>Too expensive <strong data-out="te"></strong></span>
    <span>Expected buyers <strong data-out="buyers"></strong></span>
    <span>Margin <strong data-out="margin"></strong> per 100 surveyed</span>
    <span>Unit cost <strong data-out="cost"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption><span data-out="note"></span> Acceptable range on this survey: <span data-out="range"></span> (<span data-out="survey"></span>). Answers are invented and illustrative, in whole dollars, for a made-up subscription.</figcaption>
</figure>

The buyer rule behind the bottom chart is a simple, illustrative one. Nobody buys at a price they call too cheap or too expensive. Everyone buys up to the price they call "getting expensive". Between "getting expensive" and "too expensive", the chance of buying falls in a straight line.

$$b_i(P) = \begin{cases} 0 & P \le \text{too cheap}_i \ \text{or}\ P \ge \text{too expensive}_i \\ 1 & \text{too cheap}_i < P \le \text{expensive}_i \\ \dfrac{\text{too expensive}_i - P}{\text{too expensive}_i - \text{expensive}_i} & \text{otherwise} \end{cases}$$

$$\text{Margin}(P) = 100 \times \frac{1}{n}\sum_{i=1}^{n} b_i(P)\,(P - c)$$

## One product, many prices

Students, consultants and big companies value the same software very differently. One price either leaves money on the table or loses whole segments. Versioning is the fix: a student, a commercial and an industrial edition.

Carl Shapiro and Hal Varian made this case in HBR in 1998. Information goods cost a lot to make once and almost nothing to copy. Versions tailored to different groups let a firm protect its prices.

The catch is self-selection. A consultant will happily buy the cheaper edition if it is good enough. So each version's price must leave its target segment enough surplus that they prefer it. In my second PRCG assignment, on the Cambridge Software Corporation case, I priced the commercial edition at &#36;450. That was the consultants' &#36;500 valuation minus a &#36;50 cushion, so they would choose it rather than trade down.

NDSM's Golconda Gym mini-case added a behavioural twist. Offer a flat fee beside pay-per-visit. People who overestimate their visits pick the flat fee, and the gym profits.

### Try it: the versioning game

Three invented segments, three versions. The menu starts with each version priced at what its target segment would pay for it. It looks greedy and sensible. Watch where the segments actually go. Then try lowering Pro.

<figure class="ix-figure" data-ix="what-would-you-pay-versioning">
  <div class="ix-controls">
    <label>Basic price
      <input type="range" name="p0" min="0" max="2000" step="10" value="150">
    </label>
    <label>Pro price
      <input type="range" name="p1" min="0" max="2000" step="10" value="700">
    </label>
    <label>Enterprise price
      <input type="range" name="p2" min="0" max="2000" step="10" value="1900">
    </label>
    <div class="wy-buttons">
      <button type="button" data-action="reset">Reset</button>
      <button type="button" data-action="best">Show the best menu</button>
    </div>
  </div>
  <div class="ix-readout">
    <span>Basic <strong data-out="p0"></strong></span>
    <span>Pro <strong data-out="p1"></strong></span>
    <span>Enterprise <strong data-out="p2"></strong></span>
    <span>Profit <strong data-out="profit"></strong> (<span data-out="share"></span> of the best menu)</span>
    <span>Customer surplus <strong data-out="cs"></strong></span>
  </div>
  <p class="wy-msg" data-out="story"></p>
  <div class="ix-chart"></div>
  <figcaption>Each segment buys the version that leaves it the most surplus (what it would pay minus the price), or nothing if every version costs more than it is worth. Ties go to the better version. Per 100 customers: 60 students, 30 freelancers, 10 firms. Serving costs &#36;10, &#36;20 and &#36;60 a year. All numbers invented and illustrative.</figcaption>
</figure>

The best menu charges students their full value for Basic. But it leaves freelancers just enough surplus on Pro that Basic stops tempting them, and does the same for firms on Enterprise. That cushion is the price of self-selection.

## The option nobody is meant to buy

Dan Ariely, then a professor at MIT Sloan, made one example famous. His MIT lecture slides show three Economist subscription offers: web only for &#36;59, print only for &#36;125, and print plus web for &#36;125. Nobody sensible picks print only. It exists to make print plus web look like a steal.

The Conversation reports that Ariely tried this on 100 of his students. With all three options, 84% chose print plus web. When the print-only decoy was removed, 68% chose the cheaper web-only option instead. The option nobody bought changed what everybody bought.

NDSM called this the decoy effect. It breaks a basic rule of rational choice: an irrelevant option should not change your preference between the other two.

### Try it: build a decoy

Two plans sit on a price and features chart. Drag the hollow decoy anywhere, or use the sliders. Put it in a shaded zone, where it is plainly worse than one plan but not the other, and watch the shares move.

<figure class="ix-figure" data-ix="what-would-you-pay-decoy">
  <div class="ix-controls">
    <label>Decoy price per month
      <input type="range" name="dprice" min="0" max="30" step="0.5" value="25">
    </label>
    <label>Decoy features (out of 10)
      <input type="range" name="dfeat" min="0" max="10" step="0.1" value="9">
    </label>
    <label>How people meet the menu
      <select name="mode">
        <option value="menu" selected>Reading a text menu</option>
        <option value="hands">Trying the plans hands-on</option>
      </select>
    </label>
    <div class="wy-buttons">
      <button type="button" data-action="classic">Try the classic decoy</button>
      <button type="button" data-action="toggle" aria-pressed="false">Remove the decoy</button>
      <button type="button" data-action="reset">Reset</button>
    </div>
  </div>
  <div class="ix-readout">
    <span>Decoy <strong data-out="dp"></strong>, features <strong data-out="dq"></strong></span>
    <span>Basic <strong data-out="a"></strong></span>
    <span>Premium <strong data-out="b"></strong> (<span data-out="lift"></span> against no decoy)</span>
    <span>Decoy <strong data-out="d"></strong></span>
  </div>
  <p class="wy-msg" data-out="msg"></p>
  <div class="ix-chart"></div>
  <figcaption>An illustrative choice rule, not an estimated model. Each plan's appeal is its features minus half its price, and shares follow a logit. An option that is worse than another on both counts loses most of its appeal; if only one plan beats it, that plan gets a boost that grows the closer the decoy sits. Hands-on mode shrinks the boost, echoing the Hauser caveat below.</figcaption>
</figure>

One honest caveat. John Hauser's MIT Sloan note on consumer behaviour reports a lab version where the combined option rose from 43% to 72%. But it notes later work finding the effect very sensitive to presentation, and rare when people experience the products. Treat decoys as a nudge to test, not a law.

## What I took away

Price is a design choice, not a number you back into. Find out what people would pay, then build a menu where each buyer picks the option meant for them. A decoy that feels like a trap costs more trust than it earns. If you set prices at work, try the four Van Westendorp questions on ten colleagues this week.

## Credits and sources

- Course: PRCG Pricing, Prof. Manish Gangwar, Indian School of Business. Also NDSM Nudges for Strategic Marketing (Prof. Om Narasimhan), BBMK Business-to-Business Marketing (Prof. D.V.R. Seshadri) and MKTS Marketing Strategy (Prof. Prakash Bagri), Indian School of Business.
- Case: [Adios Junk Mail](https://store.darden.virginia.edu/adios-junk-mail), Mark E. Parry and Janet Fitzgerald, Darden Business Publishing, M-0553 (1999).
- Case: Cambridge Software Corporation, versioning assignment in PRCG (publisher page not verified).
- Case: Golconda Gym, in-class mini-case and Excel exercise in NDSM (publisher page not verified).
- [Manish Gangwar faculty page](https://www.isb.edu/faculty-and-research/faculty-directory/manish-gangwar): Indian School of Business: Associate Professor of Marketing; research on pricing, including dynamic and SaaS pricing.
- [How to Price Your Digital Startup Product](https://discover.isb.edu/all-topics/operations-and-logistics/how-to-price-your-digital-startup-product): ISB Editorial, featuring Prof. Manish Gangwar (2025): subscription versus pay-per-use depends on usage, value and clarity.
- [Why the Highest Price Isn't the Best Price](https://sloanreview.mit.edu/article/why-the-highest-price-isnt-the-best-price): MIT Sloan Management Review (a PRCG reading): sharing value beats charging the maximum.
- [Versioning: The Smart Way to Sell Information](https://store.hbr.org/product/versioning-the-smart-way-to-sell-information/98610): Carl Shapiro and Hal R. Varian, Harvard Business Review, product 98610 (1998): versions tailored to groups protect prices for information goods.
- [Lecture 6: Decision Making, 15.301 Managerial Psychology](https://ocw.mit.edu/courses/15-301-managerial-psychology-laboratory-fall-2004/c7ed0159599f12cab7f4ce141f2ca2aa_lec6.pdf): Prof. Dan Ariely, MIT OpenCourseWare (Fall 2004): the &#36;59 / &#36;125 / &#36;125 Economist offers and asymmetric dominance.
- [Note on Consumer Behavior, 15.810](https://ocw.mit.edu/courses/15-810-marketing-management-analytics-frameworks-and-applications-fall-2015/6cb1b002884e59984e2798bed5d3dc9e_MIT15_810F15_Consumer.pdf): John R. Hauser, MIT Sloan courseware on MIT OpenCourseWare (2015): lab result of 43% to 72%, and the caveat that decoy effects depend on presentation.
- [Ariely profile](https://news.mit.edu/2008/ariely-tt0409): MIT News (2008): Ariely as Alfred P. Sloan Professor of Behavioral Economics at MIT Sloan.
- [The decoy effect: How you are influenced to choose without really knowing it](https://theconversation.com/the-decoy-effect-how-you-are-influenced-to-choose-without-really-knowing-it-111259): The Conversation: Ariely's test on 100 students, 84% with the decoy, 68% web-only without it.
- [Van Westendorp's Price Sensitivity Meter](https://en.wikipedia.org/wiki/Van_Westendorp%27s_Price_Sensitivity_Meter): Wikipedia: introduced by Peter van Westendorp in 1976 (ESOMAR Congress); the four questions and the crossing points.

<p class="ix-note">Model notes: the 200 survey answers, the three segments and the two plans are invented and seeded, so the page repeats. Crossing points are read from curves plotted at whole-dollar prices and joined with straight lines. The best menu is found by trying every price on the sliders' &#36;10 grid.</p>

<script src="/assets/posts/what-would-you-pay/what-would-you-pay.js"></script>
