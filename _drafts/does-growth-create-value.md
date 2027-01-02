---
layout: interactive
title: "Does growth create value?"
description: "An explorable on ROIC, the cost of capital, terminal value and the reverse DCF."
categories: [finance]
tags: [isb, interactive, valuation, corporate-finance, dcf]
---

<link rel="stylesheet" href="/assets/posts/does-growth-create-value/does-growth-create-value.css">

*Based on Business Valuation Using Financial Statements (BVFS) with Prof. Karthik Balakrishnan and Corporate Finance II (CF2) with Prof. Ravi Jain and Prof. Shashwat Alok, ISB, PGP 2023-24 (Terms 4 and 6). Also draws on CF1, TAAM and GPGP. Case: Facebook, Inc.: The Initial Public Offering (Ivey Publishing W12453; Deborah Compeau, Craig Dunbar, Michael R. King and Ken Mark; 2013).*

Most business plans love the word growth. It sounds like the one thing you can never have too much of.

Then in the very first BVFS session, the rule on the slide was blunt. Growth only creates value when the money you invest earns more than it costs you. Grow at a return below that, and every extra rupee of sales makes you poorer. It sounds wrong. It is not.

## Two numbers decide everything

Think of a shop that earns ₹100 crore of operating profit a year. To grow, it must reinvest some of that profit. Two numbers now matter.

The first is ROIC, the return on invested capital. It is the profit you make on each rupee you put into the business. The second is WACC, the weighted average cost of capital. It is the return your lenders and shareholders could get elsewhere for the same risk. It is what your money costs.

If ROIC is above WACC, growth adds value. If they are equal, growth changes nothing: you get bigger, not richer. If ROIC is below WACC, growth destroys value even while profits rise. That is the trap, because the profit line still looks great.

$$\text{Value} = \frac{\text{NOPAT}_1 \left(1 - \dfrac{g}{\text{ROIC}}\right)}{\text{WACC} - g}
\qquad
\text{Economic profit} = \text{Capital} \times (\text{ROIC} - \text{WACC})$$

Here g is the growth rate and g/ROIC is the share of profit you must reinvest to get that growth. With a 10% WACC and no growth, the shop is worth ₹1,000 crore. Grow at 5% with a 20% ROIC and it is worth ₹1,500 crore. Grow at 5% with an 8% ROIC and it drops to ₹750 crore. Same growth, half the value. All numbers here are made up for the example.

<figure class="ix-figure" data-ix="does-growth-create-value-dial">
  <div class="ix-controls">
    <label>Return on new capital (ROIC): <span data-out="roic"></span>
      <input type="range" name="roic" min="2" max="40" step="1" value="20">
    </label>
    <label>Cost of capital (WACC): <span data-out="wacc"></span>
      <input type="range" name="wacc" min="6" max="16" step="0.5" value="10">
    </label>
    <label>Growth: <span data-out="g"></span>
      <input type="range" name="g" min="0" max="9" step="0.5" value="5">
    </label>
  </div>
  <div class="ix-readout">
    <span>Value <strong data-out="value"></strong></span>
    <span>With no growth <strong data-out="v0"></strong></span>
    <span>Change <strong data-out="change"></strong></span>
    <span>Profit reinvested <strong data-out="reinvest"></strong></span>
    <span>Verdict: <strong data-out="verdict"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>The growth dial. Operating profit next year is ₹100 crore. Set ROIC equal to WACC and the line goes flat. Growth is capped one point below WACC, where the formula stops working. Illustrative.</figcaption>
</figure>

## Where the value actually sits

A discounted cash flow, or DCF, says a company is worth its future cash, brought back to today's money. You forecast about ten years. Then you add one big number, the terminal value, for every year after.

For a young, fast growing firm, that one number is most of the answer. In BVFS we saw that a plain DCF can put more than 80% of value in the terminal value. Aswath Damodaran said much the same about Facebook in 2012: for a high growth company, a terminal value share of around 80% is what you should expect.

$$\text{Value}_0 = \sum_{t=1}^{N} \frac{\text{FCF}_t}{(1+\text{WACC})^t} + \frac{1}{(1+\text{WACC})^N} \cdot \frac{\text{FCF}_{N+1}}{\text{WACC} - g}$$

<section class="ix-scrolly" data-ix="does-growth-create-value-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

**The part you can see.** Here is a young firm growing fast, with a 9% cost of capital. Each bar is the present value of one forecast year's free cash. This is what most of the spreadsheet is about.

</div>
<div class="ix-step" markdown="1">

**The part under the water.** Now add the terminal value, the value of every year after year ten, brought back to today. It is about four fifths of the total. The ten years you worked hardest on are the tip.

</div>
<div class="ix-step" markdown="1">

**Nudge one assumption.** Raise terminal growth from 3% to 4.5%, still below the cost of capital. The forecast years barely change. The block under the water swells.

</div>
<div class="ix-step" markdown="1">

**Forecast fewer years.** Cut the forecast to five years and even more of the value moves into the one number at the end.

</div>
  </div>
</section>

Your turn. As terminal growth gets close to the cost of capital, watch the iceberg balloon.

<figure class="ix-figure" data-ix="does-growth-create-value-iceberg">
  <div class="ix-controls">
    <label>Cost of capital (WACC): <span data-out="wacc"></span>
      <input type="range" name="wacc" min="6" max="15" step="0.5" value="9">
    </label>
    <label>Terminal growth: <span data-out="tg"></span>
      <input type="range" name="tg" min="0" max="5" step="0.5" value="3">
    </label>
    <label>Forecast horizon: <span data-out="n"></span>
      <input type="range" name="n" min="5" max="15" step="1" value="10">
    </label>
  </div>
  <div class="ix-readout">
    <span>Forecast years <strong data-out="sum"></strong></span>
    <span>Terminal value <strong data-out="tv"></strong></span>
    <span>Terminal value share <strong data-out="share"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>The terminal value iceberg. An illustrative firm with ₹100 crore of revenue, growth fading from 50% to the terminal rate, a 15% after-tax margin and ₹2.5 of sales for each ₹1 of new capital.</figcaption>
</figure>

## What do you have to believe?

In CF2 our group valued Facebook for its 2012 IPO using Damodaran's approach. Our model had revenue growth fading from 65% to 2%, operating margins settling from 45.7% to 35%, &#36;1.50 of extra sales for each &#36;1 of new capital, and a cost of capital stepping down from 15.5% to 8% as the company matured. We got about &#36;37.11 a share against &#36;38 of price talk. Close to fair, with almost nothing left for a buyer.

Damodaran's own February 2012 estimate was about &#36;29 a share. The offer price was then raised to &#36;38, and within a week the stock had fallen to about &#36;32.

The better question is not "what is it worth?" but "what does this price force me to believe?" Michael Mauboussin and Alfred Rappaport call this expectations investing. You start from the price and run the DCF backwards to find the growth and margins the market is assuming. Then you ask if those are likely.

<!-- CHECK: Facebook 2011 revenue from its S-1 or the case. The model below uses 3.7 billion dollars as a placeholder; tax rate, net cash and share count are illustrative too. -->

<figure class="ix-figure" data-ix="does-growth-create-value-reverse">
  <div class="ix-controls">
    <label>Share price: <span data-out="price"></span>
      <input type="range" name="price" min="20" max="60" step="1" value="38">
    </label>
  </div>
  <div class="ix-readout">
    <span>Year 1 revenue growth this price implies <strong data-out="implied"></strong></span>
    <span>Our group's assumption <strong data-out="group"></strong></span>
    <span>Terminal value share <strong data-out="tvshare"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Reverse DCF: what do you have to believe? A ten year free cash flow model with growth fading to 2%, margins fading from 45.7% to 35%, &#36;1.50 of sales per &#36;1 of capital and cost of capital stepping from 15.5% to 8%, solved for year 1 growth. The tornado shows how far value per share moves when each input shifts, around the growth the price implies. A simplified, illustrative model: the share count is set so our group's inputs land near our &#36;37, and it will not match our full model to the cent.</figcaption>
</figure>

## The trap in a growth target

<!-- YOUR STORY: a planning cycle where a volume target looked great, but the extra volume earned less than it cost. -->

Rappaport warns about investments that look good but destroy value, like overpriced acquisitions. McKinsey adds a twist. For companies already earning high returns, growth usually adds value. For companies with low returns, raising ROIC beats chasing more sales.

## What I took away

Before I cheer a growth plan now, I ask what return the new money will earn, and what it costs. If the answer is "about the same", the plan makes us bigger, not richer. And when someone shows me a precise valuation, I look for the terminal value and ask what I would have to believe for that number to be true. It works for a share price, a business case, or a flat in Hyderabad.

## Credits and sources

- Course: BVFS Business Valuation Using Financial Statements, Prof. Karthik Balakrishnan (Rice University, visiting at ISB), Indian School of Business.
- Course: CF2 Corporate Finance II, Prof. Ravi Jain and Prof. Shashwat Alok, Indian School of Business. Facebook IPO DCF is our group's (G-13) assignment.
- Course: CF1 Corporate Finance I, Prof. Prasanna Tantri and Prof. Apoorva Javadekar; TAAM Transaction Analysis and Modeling, Prof. Ashish Kohli; GPGP, Prof. Sudip Gupta and Prof. Nagpurnanand Prabhala; Indian School of Business.
- Case: [Facebook, Inc.: The Initial Public Offering](https://store.hbr.org/product/facebook-inc-the-initial-public-offering/W12453), by Deborah Compeau, Craig Dunbar, Michael R. King and Ken Mark, Ivey Publishing, product W12453 (2013).
- [Value: The Four Cornerstones of Corporate Finance, Chapter 1](https://mckinsey.com/~/media/McKinsey/dotcom/client_service/Corporate%20Finance/PDFs/Value_Chapter_1.ashx): McKinsey & Company / Wiley (2010): companies create value by investing at returns above the cost of capital.
- [How are companies valued?](https://www.mckinsey.com/featured-insights/mckinsey-explainers/how-are-companies-valued): McKinsey Explainers (2026): growing earnings without attractive returns on capital can destroy value.
- [Balancing ROIC and growth to build value](https://www.mckinsey.com/capabilities/strategy-and-corporate-finance/our-insights/balancing-roic-and-growth-to-build-value): McKinsey on Finance, Bing Cao and Bin Jiang (2006): low-ROIC firms gain more from raising ROIC than from growth.
- [Ten Ways to Create Shareholder Value](https://store.hbr.org/product/ten-ways-to-create-shareholder-value/R0609C): Harvard Business Review, Alfred Rappaport (2006): investments that look good on the surface can destroy value.
- [What Is Discounted Cash Flow?](https://online.hbs.edu/blog/post/discounted-cash-flow): Harvard Business School Online, Brad Einstein (2025, updated 2026): DCF, Gordon growth terminal value, sensitivity to small assumption changes.
- [15.401 Finance Theory I, syllabus](https://ocw.mit.edu/courses/sloan-school-of-management/15-401-finance-theory-i-fall-2008/syllabus/): MIT OpenCourseWare, Prof. Andrew Lo, MIT Sloan (Fall 2008): present value relations, valuing stocks, capital budgeting.
- [Expectations Investing: A Q&A with Michael Mauboussin and Alfred Rappaport](https://www.fool.com/investing/2022/01/19/expectations-investing-qanda-mauboussin-rappaport): The Motley Fool (2022): the reverse DCF, starting from the price to read implied expectations.
- [Musings on Markets blog, Facebook valuation post](https://aswathdamodaran.blogspot.com/2012/02/ipo-of-decade-my-valuation-of-facebook.html): Aswath Damodaran, NYU Stern (16 Feb 2012): about &#36;29 a share; growth, margin and cost of capital assumptions; terminal value near 80% for a high growth firm (author's reply in comments).
- [Musings on Markets blog, post after the Facebook IPO](https://aswathdamodaran.blogspot.com/2012/05/facebook-sowing-wind-reaping-whirlwind.html): Aswath Damodaran, NYU Stern (23 May 2012): offer price raised to &#36;38; stock near &#36;32 days later.
- [Shashwat Alok, faculty profile](https://www.isb.edu/faculty-and-research/faculty-directory/shashwat-alok): Indian School of Business: Associate Professor of Finance, corporate finance.

<p class="ix-note">Models, all illustrative. Growth dial: value = NOPAT next year × (1 − g/ROIC) / (WACC − g). Iceberg: free cash = after-tax operating profit minus new capital (extra sales ÷ 2.5), discounted at WACC, with a Gordon growth terminal value. Reverse DCF: ten year free cash flow to the firm, terminal value at 2% growth, solved for year 1 growth by bisection; the tornado shifts one input at a time around that solution.</p>

<script src="/assets/posts/does-growth-create-value/does-growth-create-value.js"></script>
