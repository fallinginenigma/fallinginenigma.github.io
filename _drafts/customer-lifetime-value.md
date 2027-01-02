---
layout: interactive
title: "Is this customer worth keeping?"
description: "An explorable on customer lifetime value: why loyal is not the same as profitable, and what to do about your most expensive users."
categories: [marketing]
tags: [isb, interactive, marketing, customer-analytics, clv, retention]
---

<!--
INTERACTIVE ARTICLE (draft). Chart code: /assets/posts/customer-lifetime-value/customer-lifetime-value.js
Preview locally with:  bundle exec jekyll serve --drafts
All numbers in the charts are invented and illustrative. None are case data.
-->

<link rel="stylesheet" href="/assets/posts/customer-lifetime-value/customer-lifetime-value.css">

*Based on Strategic Customer Analytics (SCAT) with Prof. V. Kumar, ISB, Term 6, PGP 2023-24, with ideas from Marketing Management (MKTG) with Prof. Priya Raghubir and Prof. Nanda Kumar, Marketing Decision Making (MKDM) with Prof. Pranav Jindal and Prof. Om Narasimhan, and Strategies for Growth (SGFG) with Prof. Deepak Jena. Cases: Pandora Radio: Fire Unprofitable Customers? (Harvard Business School case 610-077, Willy C. Shih and Halle Alicia Tecco, 2010). Reading: The Mismanagement of Customer Loyalty (Harvard Business Review, Werner Reinartz and V. Kumar, 2002, product R0207F).*

Every business has a favourite customer. The regular who comes in every week. The account that has been with you for ten years. We thank them, we give them the loyalty card, and we assume they are the ones paying the bills.

In Prof. Kumar's class I learnt that this assumption is often wrong. Some loyal customers lose you money. Some flighty ones are gold while they last. And the heaviest users can be the most expensive people you serve. So the real question is not "who loves us?" It is "what will this person be worth from here on?"

<!-- YOUR STORY: a customer or account at work that everyone called "our best" until someone ran the numbers -->

## What a customer is actually worth

Customer lifetime value, or CLV, is a simple idea. Add up the margin a customer will bring in each future period. Shrink each one for the chance they are still around and for the time value of money. Then take away what you will spend to keep them.

The key word is future. Last year's spend is history. In a shop or an app, customers rarely announce that they have left. They just stop showing up. So SCAT teaches you to estimate the chance a customer is still "alive" from how recently and how often they bought.

$$
CLV = \sum_{t=1}^{T} \frac{P(\text{Alive})_t \times m_t}{(1+d)^t} \; - \; \sum_{t=1}^{T} \frac{c_t}{(1+d)^t}
$$

Here m is the margin per period, c is the marketing cost, and d is the discount rate.

Try it on two made-up customers. Customer A spent more last year. Customer B spent less, but bought more often and more recently. Which one is worth more from here on?

<figure class="ix-figure" data-ix="customer-lifetime-value-duel">
  <div class="cltv-duel">
    <div class="cltv-card cltv-card--a">
      <h4>Customer A</h4>
      <div class="ix-controls">
        <label>Purchases last year: <span data-out="a-n"></span>
          <input type="range" name="a-n" min="1" max="12" step="1" value="3">
        </label>
        <label>Last purchase: <span data-out="a-last"></span> of 12
          <input type="range" name="a-last" min="1" max="12" step="1" value="7">
        </label>
        <label>Margin per purchase: <span data-out="a-margin"></span>
          <input type="range" name="a-margin" min="100" max="2000" step="50" value="2000">
        </label>
        <label>Marketing contacts a year: <span data-out="a-contacts"></span>
          <input type="range" name="a-contacts" min="0" max="24" step="1" value="8">
        </label>
        <label>Cost per contact: <span data-out="a-cost"></span>
          <input type="range" name="a-cost" min="0" max="200" step="10" value="80">
        </label>
      </div>
      <div class="ix-readout">
        <span>Margin last year <strong data-out="a-spent"></strong></span>
        <span>P(Alive) today <strong data-out="a-alive"></strong></span>
        <span>CLV <strong data-out="a-clv"></strong></span>
      </div>
    </div>
    <div class="cltv-card cltv-card--b">
      <h4>Customer B</h4>
      <div class="ix-controls">
        <label>Purchases last year: <span data-out="b-n"></span>
          <input type="range" name="b-n" min="1" max="12" step="1" value="9">
        </label>
        <label>Last purchase: <span data-out="b-last"></span> of 12
          <input type="range" name="b-last" min="1" max="12" step="1" value="11">
        </label>
        <label>Margin per purchase: <span data-out="b-margin"></span>
          <input type="range" name="b-margin" min="100" max="2000" step="50" value="500">
        </label>
        <label>Marketing contacts a year: <span data-out="b-contacts"></span>
          <input type="range" name="b-contacts" min="0" max="24" step="1" value="6">
        </label>
        <label>Cost per contact: <span data-out="b-cost"></span>
          <input type="range" name="b-cost" min="0" max="200" step="10" value="50">
        </label>
      </div>
      <div class="ix-readout">
        <span>Margin last year <strong data-out="b-spent"></strong></span>
        <span>P(Alive) today <strong data-out="b-alive"></strong></span>
        <span>CLV <strong data-out="b-clv"></strong></span>
      </div>
    </div>
  </div>
  <div class="ix-controls">
    <label>Discount rate (both customers): <span data-out="d"></span>
      <input type="range" name="d" min="5" max="20" step="1" value="10">
    </label>
  </div>
  <p class="cltv-banner" data-out="banner" aria-live="polite"></p>
  <div class="ix-chart"></div>
  <figcaption>Green is Customer A, orange is Customer B. Both customers are invented. Try making A's last purchase month 12 and watch the chance they are still alive jump.</figcaption>
</figure>

## Keeping beats getting

Once you think in CLV, retention starts to look like the main lever. Sunil Gupta, Donald Lehmann and Jennifer Ames Stuart put numbers on this. A 1% gain in retention raised customer value by roughly 2.5% to 7%. The same 1% gain in margin raised it by about 1%. A 1% cut in acquisition cost barely moved it.

My MKDM assignment showed the same thing from another angle. In our customer equity workbook, we split a budget between acquisition and retention. Optimising the two together lifted customer equity by about 32% over the starting plan. Optimising each one on its own got less. The lesson stuck with me: the two budgets talk to each other.

Retention spend still needs aiming. Gupta's later work with Aurelie Lemmens argues you should not simply chase the customers most likely to leave. You should weigh what they are worth and whether an offer will actually change their mind.

## Loyal is not the same as profitable

For years the accepted view was that customers who stay longer are more profitable. A 2002 review by Dipak Jain and ISB's Siddharth Singh describes that view as widely held. Reinartz and Kumar put it to the test with 16,000 customers across four companies. They found no support for three beliefs most of us hold. Loyal customers did not reliably cost less to serve. They did not reliably pay more. And they did not reliably bring in new business by word of mouth.

So they drew a grid, with how long a customer stays on one axis and how profitable they are on the other. True Friends are loyal and profitable, so keep them happy without smothering them. Butterflies are profitable but passing through, so enjoy them while they buy and stop chasing them once they stop. Barnacles stick around but earn little, so find out if their wallet is small or just their share of it. Strangers are neither, so spend almost nothing on them.

<section class="ix-scrolly" data-ix="customer-lifetime-value-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

**Twenty made-up customers.** Each dot is one customer: how many years they have stayed with us, and how much profit they bring in a year. Hover on a dot to see its numbers.

</div>
<div class="ix-step" markdown="1">

**Draw two lines**, at four years of tenure and ₹5,000 of profit a year. Every customer now sits in one of four boxes.

</div>
<div class="ix-step" markdown="1">

**True Friends**, top right, are loyal and profitable. Keep them happy without smothering them.

</div>
<div class="ix-step" markdown="1">

**Butterflies**, top left, are profitable but passing through. Enjoy them while they buy, and stop chasing them once they stop.

</div>
<div class="ix-step" markdown="1">

**Barnacles**, bottom right, stick around but earn little. Is their wallet small, or just our share of it?

</div>
<div class="ix-step" markdown="1">

**Strangers**, bottom left, are neither loyal nor profitable. Spend almost nothing on them.

</div>
<div class="ix-step" markdown="1">

**Round two: swap the axes** for lifetime value and referral value. Two low spenders, a Barnacle and a Stranger, turn out to be our best recruiters. A profit ranking alone would have written them off.

</div>
  </div>
</section>

<!-- CHECK: round two of the grid uses referral value, but the sources list has no reference for measuring it yet. Add one if you want to cite it. -->

Now spend the marketing budget. Set a yearly spend per customer for each box, then press "Run the year". The grey bars are a benchmark plan that spends ₹2,000 on everyone.

<figure class="ix-figure" data-ix="customer-lifetime-value-budget">
  <div class="ix-controls">
    <label>True Friends: <span data-out="spend-friend"></span> each
      <input type="range" name="spend-friend" min="0" max="5000" step="100" value="2000">
    </label>
    <label>Butterflies: <span data-out="spend-butterfly"></span> each
      <input type="range" name="spend-butterfly" min="0" max="5000" step="100" value="2000">
    </label>
    <label>Barnacles: <span data-out="spend-barnacle"></span> each
      <input type="range" name="spend-barnacle" min="0" max="5000" step="100" value="2000">
    </label>
    <label>Strangers: <span data-out="spend-stranger"></span> each
      <input type="range" name="spend-stranger" min="0" max="5000" step="100" value="2000">
    </label>
  </div>
  <div class="cltv-buttons">
    <button type="button" data-action="run">Run the year</button>
    <button type="button" data-action="best">Show the best plan</button>
    <button type="button" data-action="reset">Back to the benchmark</button>
    <span class="cltv-stale" data-out="stale" aria-live="polite"></span>
  </div>
  <div class="ix-readout">
    <span>Your plan <strong data-out="total"></strong></span>
    <span>Benchmark <strong data-out="bench"></strong></span>
    <span>Difference <strong data-out="diff"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Green bars are your plan; grey bars spend ₹2,000 on every customer. Each box responds to spend with diminishing returns, and some boxes barely respond at all. The response rates are invented.</figcaption>
</figure>

## What about your heaviest users?

This is where the Pandora case gets fun. Pandora was free and ad-supported, but it paid a royalty for every song streamed. So a listener who played music all day cost far more than a casual one. A venture capitalist told the founder to cut off the heaviest users.

In my SGFG write-up, I found that 0.6% of users streamed more than 150 hours and made up 7.7% of listening. I argued against firing them. Heavy users spread the word, build the brand and give you data. They are also the likeliest to pay. I recommended a freemium tier and better-targeted ads instead.

Research backs the caution. An MIT Sloan Management Review summary of work by Jiwoong Shin and K. Sudhir calls firing customers a last resort. Cheaper moves come first: trim costly services, charge for them, or steer people to cheaper channels. And Gupta reminds us that a customer with low direct profit can still carry hidden value. Word of mouth and network effects never show up in one ledger.

Here is a made-up streaming app with 10,000 listeners. It is not Pandora, and none of its numbers come from the case. Pick a policy, move the prices and see what happens over two years.

<figure class="ix-figure" data-ix="customer-lifetime-value-heavy">
  <div class="cltv-buttons">
    <span class="cltv-buttons__label">Policy:</span>
    <button type="button" data-policy="none" aria-pressed="true">No change</button>
    <button type="button" data-policy="fire" aria-pressed="false">Fire the top 1%</button>
    <button type="button" data-policy="cap" aria-pressed="false">Cap free hours at 40</button>
    <button type="button" data-policy="paid" aria-pressed="false">Offer a paid tier</button>
    <button type="button" data-action="rerun">Run again (new listeners)</button>
  </div>
  <div class="ix-controls">
    <label>Ad revenue per hour: <span data-out="ad"></span>
      <input type="range" name="ad" min="0.5" max="5" step="0.1" value="2">
    </label>
    <label>Ad fill rate: <span data-out="fill"></span>
      <input type="range" name="fill" min="30" max="100" step="1" value="70">
    </label>
    <label>Royalty per hour: <span data-out="roy"></span>
      <input type="range" name="roy" min="0.5" max="5" step="0.1" value="1">
    </label>
    <label>Subscription price a month: <span data-out="sub"></span>
      <input type="range" name="sub" min="0" max="200" step="5" value="149">
    </label>
    <label>Heavy users who would pay: <span data-out="conv"></span>
      <input type="range" name="conv" min="0" max="30" step="1" value="15">
    </label>
  </div>
  <div class="ix-readout">
    <span>Policy <strong data-out="policy"></strong></span>
    <span>Users losing money <strong data-out="losing"></strong></span>
    <span>Subscribers <strong data-out="subs"></strong></span>
    <span>Profit in month 1 <strong data-out="m1"></strong></span>
    <span>Profit in month 24 <strong data-out="m24"></strong></span>
    <span>Users in month 24 <strong data-out="users24"></strong></span>
    <span>Word-of-mouth signups over 24 months <strong data-out="signups"></strong></span>
  </div>
  <p class="cltv-banner" data-out="verdict" aria-live="polite"></p>
  <div class="ix-chart"></div>
  <div class="cltv-buttons">
    <label><span class="cltv-buttons__label">Lines below show</span>
      <select name="metric">
        <option value="profit">Profit a month</option>
        <option value="users">Users</option>
        <option value="signups">Word-of-mouth signups a month</option>
      </select>
    </label>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Top: listeners by monthly hours under the chosen policy. Green bars earn money, orange bars lose it, and dashed outlines show the listeners before the policy. Bottom: each policy over 24 months; the chosen one is orange and "No change" is dashed. Sample <span data-out="seed"></span>; all numbers invented.</figcaption>
</figure>

## What I took away

Before I call a customer "good", I now ask what they will be worth next year, not what they spent last year. Loyalty is worth measuring, but it is not a profit number. Keeping the right customers usually beats buying new ones, as long as you aim the money at people whose minds you can change. And when the heavy users look expensive, try converting them before you show them the door.

<p class="ix-note">Models, all invented for illustration. Customer duel: P(Alive) today = (month of last purchase ÷ 12) raised to the number of purchases; a customer who is alive stays each later year with 80% probability; yearly margin = purchases × margin per purchase, yearly cost = contacts × cost per contact; three years, discounted at the chosen rate. Budget: each customer's yearly profit = profit × (base + lift × (1 − e<sup>−spend/1,500</sup>)) − spend, with a different base and lift for each box. Streaming app: monthly hours are log-normal with a median of 12; advertisers pay for at most 50 hours of ads per listener a month; free profit = ad rate × fill rate × hours (up to 50) − royalty × hours; a subscriber pays the price and hears no ads; each listener brings in new listeners in proportion to hours<sup>1.5</sup>, and 2.5% of users leave each month. Capping free hours makes 25% of capped listeners quit; the paid tier is offered to listeners above 40 hours.</p>

## Credits and sources

- Course: SCAT Strategic Customer Analytics, Prof. V. Kumar, Indian School of Business. Also MKTG Marketing Management (Prof. Priya Raghubir, Prof. Nanda Kumar), MKDM Marketing Decision Making (Prof. Pranav Jindal, Prof. Om Narasimhan) and SGFG Strategies for Growth (Prof. Deepak Jena), Indian School of Business.
- Case: [Pandora Radio: Fire Unprofitable Customers?](https://www.hbs.edu/faculty/Pages/item.aspx?num=38499), Willy C. Shih and Halle Alicia Tecco, Harvard Business School case 610-077 (2010).
- [Mismanagement of Customer Loyalty](https://store.hbr.org/product/mismanagement-of-customer-loyalty/R0207F): Harvard Business Review, Werner Reinartz and V. Kumar (2002): 16,000 customers at four companies, no support for loyal customers costing less, paying more or referring more.
- [The Mismanagement of Customer Loyalty: Not All Customers Are Created Equal](https://hbswk.hbs.edu/archive/the-mismanagement-of-customer-loyalty-not-all-customers-are-created-equal): HBS Working Knowledge: the four segments and how to treat each.
- [Valuing Customers](https://business.columbia.edu/sites/default/files-efs/pubfiles/534/Valuing_Customers--JMR_2003.pdf): Sunil Gupta, Donald R. Lehmann and Jennifer Ames Stuart, Journal of Marketing Research (2003 version): retention moves customer value far more than margin or acquisition cost.
- [The Right Way to Manage Customer Churn for Maximum Profit](https://www.library.hbs.edu/working-knowledge/the-right-way-to-manage-churn-for-maximum-profit): HBS Working Knowledge (2020): Gupta and Lemmens on targeting retention by value and responsiveness, not just risk.
- [How Do You Value a "Free" Customer?](https://www.library.hbs.edu/working-knowledge/how-do-you-value-a-free-customer): HBS Working Knowledge (2007): Gupta on the indirect value of customers who bring no direct profit.
- [When Should You Fire Customers?](https://sloanreview.mit.edu/article/when-should-you-fire-customers): MIT Sloan Management Review: Shin and Sudhir on firing as a last resort and the cheaper alternatives.
- [Customer Lifetime Value Research in Marketing: A Review and Future Directions](https://www.isb.edu/faculty-and-research/research-directory/customer-lifetime-value-research-in-marketing-a-review-and-future-directions/): ISB research directory, Dipak Jain and Siddharth S. Singh, Journal of Interactive Marketing (2002): the earlier view that long-lifetime customers are more profitable.

<script src="/assets/posts/customer-lifetime-value/customer-lifetime-value.js"></script>
