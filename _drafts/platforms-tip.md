---
layout: interactive
title: "Chicken and egg: how platforms tip"
description: "Grow a network, price both sides of a marketplace and launch a ride-hailing app to see how platforms reach critical mass, or stall."
categories: [strategy]
tags: [isb, interactive, platforms, network-effects, digital-strategy, strategy]
---

<!--
INTERACTIVE DRAFT. Chart code: /assets/posts/platforms-tip/platforms-tip.js
Styles: /assets/posts/platforms-tip/platforms-tip.css
Preview locally with:  bundle exec jekyll serve --drafts
All numbers in the explorables are made up and illustrative.
-->

<link rel="stylesheet" href="/assets/posts/platforms-tip/platforms-tip.css">

*Based on Strategies for the Digital Economy (SDE) with Prof. Rajib Saha and Prof. Deepa Mani, ISB, Term 4, PGP 2023-24, and Analytics for Marketplace and Retail Operations (AMRO) with Prof. Kashish Arora, ISB, Term 8, 2023-24, with ideas from Digital Innovation Strategies (DGIS) with Prof. Vishal Karungulam, Strategies for Growth (SGFG) with Prof. Deepak Jena, Government, Society and Business (GSBC) with Prof. Anjal Prakash and Entrepreneurship (ENTR) with Prof. Anusha Sirigiri. Cases: PayPal Merchant Services (Harvard Business School case 806-188, Thomas R. Eisenmann and Lauren Barley, 2006); &#36;19B 4 txt app WhatsApp...omg! (Harvard Business School, David B. Yoffie and Aakash Mehta; the (B) update is case 718-513); PhonePe: Democratising Payments in India; Upwork (AMRO).*

<!-- CHECK: check that PayPal Merchant Services (806-188) is the PayPal case in the SDE pack. The WhatsApp (A) case publisher page, the PhonePe case and the Upwork case publisher pages are not verified. -->

Think of the chai stall near your office with a QR code stuck to the counter. Today that feels normal. But picture the day before UPI. Why would the stall owner bother with a QR code if nobody pays by phone? And why would you pay by phone if no stall accepts it?

That is the chicken and egg problem, and every platform has to solve it. UPI did, at a scale that still surprises me. It launched in August 2016. In 2017-18 it handled about 915 million transactions. By 2022-23 that was 83.7 billion. I wrote about this problem once before, in my [notes on The Cold Start Problem](https://fallinginenigma.github.io/cold/). This post is the version with sliders.

## Why more users make it better

A normal product is worth the same to you whether a hundred or a million people own it. A network is not. A phone is useless if you are the only one with a phone. Each new user makes the network more valuable for everyone already on it. This is a network effect.

MIT's Initiative on the Digital Economy puts it neatly. Old industries grew on supply-side economies of scale, where bigger factories make cheaper units. Platforms grow on demand-side economies of scale, where more users make the product better.

In SGFG, my group's WhatsApp memo closed with Metcalfe's law. The number of possible connections grows roughly with the square of the users. We used it, along with WhatsApp's high daily use, to argue that Facebook was buying a network it could not build. Networks are hard to copy. As I wrote in my book notes, "It may be easy to copy features, but it's nearly impossible to copy a network."

$$\text{connections} = \frac{n(n-1)}{2} \qquad \text{value} \propto n^2$$

<figure class="ix-figure" data-ix="platforms-tip-web">
  <div class="ix-controls pt-controls">
    <label>Users: <strong data-out="users"></strong>
      <input type="range" name="users" min="2" max="200" step="1" value="12">
    </label>
    <label>Network
      <select name="mode">
        <option value="one" selected>One-sided: everyone connects with everyone</option>
        <option value="two">Two-sided: buyers and sellers</option>
      </select>
    </label>
    <label>How much a buyer values each seller: <strong data-out="alpha"></strong>
      <input type="range" name="alpha" min="0" max="2" step="0.1" value="1">
    </label>
    <label>How much a seller values each buyer: <strong data-out="beta"></strong>
      <input type="range" name="beta" min="0" max="2" step="0.1" value="1">
    </label>
  </div>
  <div class="ix-readout">
    <span>Connections <strong data-out="conn"></strong></span>
    <span>Value per user <strong data-out="vpu"></strong></span>
    <span>Total value <strong data-out="total"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Explorable 1: watch the web grow. Every line is a possible connection. Value per user <span data-out="cross"></span>, and keeps rising while the cost to serve each user stays flat; <span data-out="double"></span>. In the two-sided view only lines between a buyer and a seller count, and the two strength sliders set how much each side cares about the other. Values are an illustrative index.</figcaption>
</figure>

## Who pays? The subsidy side and the money side

Most platforms have two sides: riders and drivers, shoppers and sellers, payers and merchants. Each side wants the other to be big. So who should pay?

Thomas Eisenmann, Geoffrey Parker and Marshall Van Alstyne answered this in Harvard Business Review. Platforms usually give one side a free or cheap ride to pull in volume, and charge the other side for access. Subsidise the side that is more sensitive to price. Charge the side whose demand grows faster as the other side grows. Adobe gave away Reader and charged the people who make PDFs. But giveaways only work when each extra user costs almost nothing. One free PC scheme they describe lost about &#36;80 million.

Sunil Gupta at HBS showed why the free side still matters. On eBay, buyers paid no fees, yet Gupta's model found an extra buyer was worth nearly as much as an extra seller. The free side is valuable because it is what the paying side is paying for. In SDE, the PayPal case asked exactly this: how should PayPal split its spending between consumers and merchants as Google entered payments?

UPI adds an Indian twist. Since January 2020, merchants pay no merchant discount rate on UPI. So the side that pays in a card network pays nothing here. In GSBC, Prof. Prakash used the PhonePe case to show how a public rail plus regulation can shape a market that private players then grow.

<section class="ix-scrolly" data-ix="platforms-tip-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

Say you launch a marketplace with 1 lakh possible shoppers and 50,000 possible sellers. Shoppers are price-sensitive. Sellers care a lot about how many shoppers show up. To be fair, you charge both sides the same: **₹20 a month**.

</div>
<div class="ix-step" markdown="1">

It stalls. Shoppers wait for sellers, and sellers wait for shoppers. After three years only <strong data-out="a-b"></strong> of shoppers and <strong data-out="a-s"></strong> of sellers are on it. Neither curve gets near the tipping line.

</div>
<div class="ix-step" markdown="1">

Now flip it. Pay shoppers **₹20 a month** to join, and charge sellers **₹60**. Shoppers come first. Once there are enough of them, sellers follow, and each side pulls in more of the other. Both curves cross the tipping line in month <strong data-out="b-tip"></strong>.

</div>
<div class="ix-step" markdown="1">

The cash meter shows what the take-off cost. Before tipping, the platform burned about <strong data-out="b-burn"></strong> paying shoppers to show up. That is the price of the chicken.

</div>
<div class="ix-step" markdown="1">

After tipping, the money side pays for everything. By month 36 the platform <span data-out="b-final-sign"></span> <strong data-out="b-final"></strong> a month. Same product, same market. Only the prices changed.

</div>
  </div>
</section>

Now run your own marketplace. It starts with the same prices on both sides, so it stalls. Can you make it tip, and make money once it has?

<figure class="ix-figure" data-ix="platforms-tip-prices">
  <div class="ix-controls">
    <label>Price for shoppers, a month: <strong data-out="pb"></strong>
      <input type="range" name="pb" min="-50" max="100" step="5" value="20">
    </label>
    <label>Price for sellers, a month: <strong data-out="ps"></strong>
      <input type="range" name="ps" min="-50" max="100" step="5" value="20">
    </label>
    <label>How much shoppers value sellers: <strong data-out="alpha"></strong>
      <input type="range" name="alpha" min="0" max="2" step="0.1" value="1">
    </label>
    <label>How much sellers value shoppers: <strong data-out="beta"></strong>
      <input type="range" name="beta" min="0" max="2" step="0.1" value="1.5">
    </label>
    <label>Shoppers' price sensitivity: <strong data-out="sb"></strong>
      <input type="range" name="sb" min="0.2" max="2" step="0.1" value="1.5">
    </label>
    <label>Sellers' price sensitivity: <strong data-out="ss"></strong>
      <input type="range" name="ss" min="0.2" max="2" step="0.1" value="0.5">
    </label>
  </div>
  <div class="pt-buttons">
    <button type="button" class="pt-btn pt-btn--main" name="launch">Launch</button>
  </div>
  <div class="ix-readout">
    <span>Tipped <strong data-out="tip"></strong></span>
    <span>Burned before tipping <strong data-out="burn"></strong></span>
    <span>Month 36 cash <strong data-out="final"></strong></span>
    <span>Joined by month 36 <strong data-out="joined"></strong></span>
  </div>
  <p class="pt-status" data-out="verdict" aria-live="polite"></p>
  <div class="ix-chart"></div>
  <figcaption>Explorable 2: set the prices. A negative price is a subsidy. Press Launch to watch the two sides join month by month. If both curves cross the dashed tipping line, the platform takes off; if not, both sides drain away. The cash meter adds up what the prices earn or burn. All numbers are illustrative.</figcaption>
</figure>

<p class="ix-note">Model: each month, the share of each side that wants to join follows an S-shaped curve of its pull, which rises with the size of the other side (times how much it values that side) and falls with its price (times its price sensitivity). The actual share moves a quarter of the way to that target each month. Cash is price times members, for 1 lakh possible shoppers and 50,000 possible sellers.</p>

## Breaking the cold start

So how do you get the first users when the product is worthless without them? The stories are surprisingly hands-on.

Thales Teixeira at HBS studied how Airbnb, Etsy and Uber won their first thousand customers. The advice: win the supply side first. Airbnb sent professional photographers to make early listings look good. Etsy scouted top sellers at craft fairs. None of it scaled, and that was fine. My book notes have the same idea in one line: "If you have a chicken and egg problem, buy the chicken."

Richard Schmalensee and David Evans, writing for MIT Sloan Management Review, add more moves. Give one side something useful on its own, as OpenTable did with table software for restaurants. Grow both sides in small zig-zag steps. Start in one city, not everywhere. Sign big anchor partners early, or supply some of the product yourself. In AMRO, Prof. Arora used the Upwork case to walk through how a marketplace grows. ENTR adds a simple habit: draw a separate business model canvas for each side.

<figure class="ix-figure ix-wide" data-ix="platforms-tip-coldstart">
  <div class="ix-controls">
    <label>Drivers who also drive for a rival app (multi-homing): <strong data-out="multihome"></strong>
      <input type="range" name="multihome" min="0" max="80" step="5" value="20">
    </label>
  </div>
  <div class="pt-buttons">
    <button type="button" class="pt-btn" data-move="guarantee">Driver guarantee<small>₹12 lakh: pay drivers a minimum this month</small></button>
    <button type="button" class="pt-btn" data-move="discount">Rider discount<small>₹10 lakh: cheaper rides this month</small></button>
    <button type="button" class="pt-btn" data-move="tool">Driver tool<small>₹15 lakh, once: an earnings and route app drivers like on its own</small></button>
    <button type="button" class="pt-btn" data-move="expand">New neighbourhood<small>₹10 lakh: more potential users, thinner coverage</small></button>
    <button type="button" class="pt-btn" data-move="wait">Sit tight<small>spend nothing this month</small></button>
    <button type="button" class="pt-btn" name="restart">Start over</button>
  </div>
  <div class="ix-readout">
    <span>Month <strong data-out="month"></strong></span>
    <span>Budget left <strong data-out="budget"></strong></span>
    <span>Riders <strong data-out="riders"></strong></span>
    <span>Drivers <strong data-out="drivers"></strong></span>
    <span>Wait <strong data-out="wait"></strong></span>
    <span>Neighbourhoods <strong data-out="hoods"></strong></span>
  </div>
  <p class="pt-status" data-out="status" aria-live="polite"></p>
  <div class="ix-chart"></div>
  <p class="pt-summary" data-out="summary" aria-live="polite"></p>
  <figcaption>Explorable 3: the cold start lab. You launch a ride-hailing app in one neighbourhood of a four neighbourhood city, with a ₹1 crore budget and 24 months. Each month, pick one move. The network tips when you have 30,000 riders and a wait under 8 minutes. More drivers per rider cut the wait, and a shorter wait brings more riders, who in turn make driving pay. Multi-homing drivers are often busy on the other app, and a guarantee paid to them partly leaks away. A change to multi-homing applies from the next month. All numbers are illustrative.</figcaption>
</figure>

<p class="ix-note">Model: wait time falls as drivers per neighbourhood rise. Riders head toward an S-shaped share of the covered market that rises as the wait falls, boosted in a discount month. Drivers head toward a share that rises with trips per driver, boosted in a guarantee month (less the multi-homing leak) and, for good, once they have the tool. Both close 40% of the gap each month. The app earns ₹40 a rider a month and costs ₹2 lakh a month to run.</p>

## Does the winner take it all?

Not always. Eisenmann, Parker and Van Alstyne list three signs that one platform will win. It is costly for at least one side to use two platforms at once. Cross-side effects are strong. And users do not want special features that a niche rival could offer.

Prof. Tejpavan Gandhok, writing in ISB Insight, warns against assuming the winner takes all. Too many drivers in one spot, or too many riders at peak time, make a platform worse, not better. Many digital markets, like travel, dating and music, settled into three to five players. UPI itself shows this: in April 2023, PhonePe led with 45.8% of UPI transactions. Big, but far from everything.

## What I took away

When I look at any platform now, I ask three questions. Which side is it paying to attract, and is that side really the one the other side wants? What is the first small network it can make useful, one city or one campus? And how easy is it for users to sit on two apps at once? If you are building anything with two sides, even an internal tool, start by doing the unscalable work for the harder side.

## Credits and sources

- Course: SDE Strategies for the Digital Economy, Prof. Rajib Saha and Prof. Deepa Mani, Indian School of Business. AMRO Analytics for Marketplace and Retail Operations, Prof. Kashish Arora, Indian School of Business. Also DGIS Digital Innovation Strategies (Prof. Vishal Karungulam), SGFG Strategies for Growth (Prof. Deepak Jena), GSBC Government, Society and Business (Prof. Anjal Prakash) and ENTR Entrepreneurship (Prof. Anusha Sirigiri), Indian School of Business.
- Case: [PayPal Merchant Services](https://www.hbs.edu/faculty/Pages/item.aspx?num=33248), Thomas R. Eisenmann and Lauren Barley, Harvard Business School case 806-188 (2006).
- Case: [&#36;19B 4 txt app WhatsApp...omg! (B)](https://www.hbs.edu/faculty/Pages/item.aspx?num=54458), David B. Yoffie and Aakash Mehta, Harvard Business School case 718-513 (2018), the update to the (A) case used in SGFG.
- My earlier post: [Book notes: The Cold Start Problem](https://fallinginenigma.github.io/cold/): Move 37 (2022).
- [Strategies for Two-Sided Markets](https://www.hbs.edu/faculty/Pages/profile.aspx?facId=6452&view=publications): Thomas R. Eisenmann, Geoffrey Parker and Marshall Van Alstyne, Harvard Business Review 84, no. 10 (October 2006), listed on Prof. Eisenmann's HBS page: subsidy side vs money side, and when one platform wins.
- [A Staged Solution to the Catch-22](https://www.hbs.edu/faculty/Pages/item.aspx?num=44512): Andrei Hagiu and Thomas Eisenmann, Harvard Business Review (November 2007): the chicken and egg problem for two-sided platforms.
- [How Do You Value a "Free" Customer?](https://www.library.hbs.edu/working-knowledge/how-do-you-value-a-free-customer): HBS Working Knowledge (2007): Sunil Gupta on eBay's buyers being worth nearly as much as sellers.
- [How Uber, Airbnb, and Etsy Attracted Their First 1,000 Customers](https://www.library.hbs.edu/working-knowledge/how-uber-airbnb-and-etsy-attracted-their-first-1-000-customers): HBS Working Knowledge (2016): Thales Teixeira on winning supply first.
- [What You Need to Know Before Starting a Platform Business](https://sloanreview.mit.edu/article/what-you-need-to-know-before-starting-a-platform-business/): MIT Sloan Management Review, Richard Schmalensee and David S. Evans: ways to break the chicken and egg problem.
- [Platforms and the New Rules of Strategy](https://ide.mit.edu/insights/platforms-and-the-new-rules-of-strategy/): MIT Initiative on the Digital Economy (2016): Van Alstyne's talk on demand-side economies of scale.
- [Digital Winner-take-all Platforms: Hype or Reality?](https://isbinsight.isb.edu/digital-winner-take-all-platforms-hype-or-reality/): ISB Insight, Prof. Tejpavan Gandhok (2018): why many platform markets stay oligopolies.
- [Unified Payments Interface: Revolutionising Digital Payments in India](https://blogs.isb.edu/bhartiinstitute/2023/05/11/unified-payments-interface-revolutionising-digital-payments-in-india/): Bharti Institute of Public Policy, ISB (Tuneer Chakraborty and Ritwick George): UPI's launch, zero MDR, transaction growth and PhonePe's share.

<script src="/assets/posts/platforms-tip/platforms-tip.js"></script>
