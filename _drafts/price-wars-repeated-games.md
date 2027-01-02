---
layout: interactive
title: "Price wars are a game you play forever"
description: "Play a repeated pricing game against bots to see why rivals cut prices, why they stop, and when an incumbent should fight an entrant."
categories: [strategy]
tags: [isb, interactive, game-theory, pricing, competition, strategy]
---

<!--
INTERACTIVE DRAFT. Chart code: /assets/posts/price-wars-repeated-games/price-wars-repeated-games.js
Styles: /assets/posts/price-wars-repeated-games/price-wars-repeated-games.css
Preview locally with:  bundle exec jekyll serve --drafts
All numbers in the explorables are made up and illustrative.
-->

<link rel="stylesheet" href="/assets/posts/price-wars-repeated-games/price-wars-repeated-games.css">

*Based on Economics of Strategy (ECSG) with Prof. Bruce D. Phelps, ISB, Term 8, 2023-24, and Market Competition and Antitrust Policy (MCAP) with Prof. Nishant Ravi, ISB, Term 8, 2023-24, with ideas from Strategic Performance Management (SPMG) with Prof. N.V. Ramanan and Negotiation Analysis (NEGA1) with Prof. Nikhil Madan. Cases: The Mother of All (Pricing) Battles: The 1992 Airline Price War (Kellogg School of Management case KEL006, David Besanko, 2002); Dogfight over Europe: Ryanair (A) (Harvard Business School case 700115, Jan W. Rivkin, 2000); Gas Station exercise (NEGA1 class game).*

<!-- CHECK: the edition of the Kellogg airline price war case used in class is not verified; the course file names it "1992 Airline Price War", so check it is the same case. The Gas Station exercise publisher page is not verified. -->

On 1 September 2016, Mukesh Ambani stood on a stage and announced Reliance Jio. Voice calls would be free. Data would cost ₹50 a GB, when the industry average was about ₹250. And the whole thing would be free until the end of the year. Airtel's shares fell 6.4% and Idea's fell 10.5%.

<!-- YOUR STORY: the Jio SIM queue, or the week your family switched -->

What followed was years of cheap data for us and pain for the telcos. It is also the best live example I know of the game that ECSG and MCAP kept coming back to. A price war is not one decision. It is the same decision, made again and again, against the same rivals.

## One round: why everyone cuts

Start with two telcos and one choice each: hold the price or cut it. Here are some made-up monthly profits, in crores.

If both hold, each earns 100. If you cut and your rival holds, you steal customers and earn 140, while they drop to 40. If both cut, each earns 60.

Look at it from your side. If your rival holds, cutting gets you 140 instead of 100. If your rival cuts, cutting gets you 60 instead of 40. Cutting wins either way. Your rival thinks the same. So both cut and both earn 60, when both could have had 100. This is the prisoner's dilemma. Prof. Ravi used Jio and Airtel as the example in MCAP.

<figure class="ix-figure" data-ix="price-wars-repeated-games-table">
  <div class="ix-controls">
    <label>Both hold: each earns <strong data-out="R"></strong>
      <input type="range" name="R" min="0" max="200" step="5" value="100">
    </label>
    <label>You cut, rival holds: you earn <strong data-out="T"></strong>
      <input type="range" name="T" min="0" max="200" step="5" value="140">
    </label>
    <label>You hold, rival cuts: you earn <strong data-out="S"></strong>
      <input type="range" name="S" min="0" max="200" step="5" value="40">
    </label>
    <label>Both cut: each earns <strong data-out="P"></strong>
      <input type="range" name="P" min="0" max="200" step="5" value="60">
    </label>
  </div>
  <div class="pw-buttons">
    <button type="button" class="pw-btn pw-btn--quiet" name="reset">Reset to the example</button>
  </div>
  <div class="ix-chart"></div>
  <div class="ix-readout">
    <span>Your pick: <strong data-out="pick"></strong></span>
    <span>Nash equilibrium: <strong data-out="nash"></strong></span>
    <span>Patience needed to keep both holding, against grim trigger: <strong data-out="delta"></strong></span>
  </div>
  <p class="pw-status" data-out="verdict"></p>
  <figcaption>Explorable 1: the pricing table. Click a cell to see both profits. Orange arrows point to your best reply in each column, green arrows to the rival's best reply in each row. Where both point in, no one wants to move: that cell is a Nash equilibrium. Try making a cut steal fewer customers, by pulling "You cut, rival holds" below "Both hold", and watch the dilemma vanish. Payoffs are illustrative, in ₹ crore a month.</figcaption>
</figure>

## Many rounds: the shadow of the future

Real telcos do not play once. They play every month, for years. That changes everything.

Suppose your rival plays "grim trigger": hold as long as you hold, and cut forever the moment you cut. Cutting now gets you 140 once, then 60 every month after. Holding gets you 100 every month. Which is better depends on how much you value next month against this month. Economists call this the discount factor, δ. It mixes patience with the odds that the game goes on.

Cooperation holds when the future is worth enough:

$$\delta \;\ge\; \frac{\pi_{\text{cheat}} - \pi_{\text{cooperate}}}{\pi_{\text{cheat}} - \pi_{\text{punish}}} \;=\; \frac{140 - 100}{140 - 60} \;=\; 0.5$$

In our example, a firm that values next month at half of this month or more will keep its price. That is the idea MCAP called collusion in repeated games, and the reason antitrust watches it closely.

Robert Axelrod ran famous computer tournaments on this game. Experts sent in strategies as programs. The simplest entry, tit for tat, won. It starts by cooperating, then copies whatever the other side did last round. In a second, bigger tournament with 62 entries, it won again. Axelrod's conclusion was that cooperation can grow among selfish players when "the shadow of the future is long enough". NEGA1's gas station game is a version of the same thing.

<!-- YOUR STORY: how your section played the gas station game -->

Now it is your turn. You run one telco, a bot runs the other, and you both price at the same time, every round. The payoffs are the ones from the table above, so if you changed them there, they changed here too.

<figure class="ix-figure ix-wide" data-ix="price-wars-repeated-games-arena">
  <div class="ix-controls pw-controls">
    <label>Rival bot
      <select name="bot">
        <option value="mystery" selected>Mystery bot (revealed at the end)</option>
        <option value="tft">Tit for tat</option>
        <option value="grim">Grim trigger</option>
        <option value="forgive">Forgiving tit for tat</option>
        <option value="cut">Always cut</option>
        <option value="hold">Always hold</option>
      </select>
    </label>
    <label>Patience δ: chance the game goes on after each round <strong data-out="delta"></strong>
      <input type="range" name="delta" min="0.1" max="0.99" step="0.01" value="0.9">
    </label>
    <label>Noise: chance the rival misreads your move <strong data-out="noise"></strong>
      <input type="range" name="noise" min="0" max="20" step="1" value="0">
    </label>
  </div>
  <div class="pw-buttons">
    <button type="button" class="pw-btn pw-btn--hold" data-move="H">Hold price</button>
    <button type="button" class="pw-btn pw-btn--cut" data-move="C">Cut price</button>
    <button type="button" class="pw-btn pw-btn--quiet" name="newmatch">New match (run again with a new seed)</button>
  </div>
  <div class="ix-readout">
    <span>Round <strong data-out="round"></strong></span>
    <span>Your profit <strong data-out="you"></strong></span>
    <span>Rival's profit <strong data-out="bot"></strong></span>
    <span>Playing against <strong data-out="botname"></strong></span>
  </div>
  <p class="pw-status" data-out="status" aria-live="polite"></p>
  <div class="ix-chart"></div>
  <p class="pw-summary" data-out="summary" aria-live="polite"></p>
  <p class="ix-note">At this patience a match lasts about <strong data-out="length"></strong> rounds on average (at most 20). <span data-out="shadow"></span></p>

  <p class="pw-subhead">The tournament: every bot plays every other bot, and itself, for up to 200 rounds</p>
  <div class="pw-buttons">
    <button type="button" class="pw-btn" name="tournament">Run the tournament</button>
    <button type="button" class="pw-btn pw-btn--quiet" name="tourseed">Run again with a new seed</button>
  </div>
  <div class="ix-readout">
    <span>Winner: <strong data-out="winner"></strong></span>
    <span>Always cut came <strong data-out="cutrank"></strong></span>
    <span>Settings: <span data-out="toursettings"></span></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Explorable 2: the price war arena. H is hold and C is cut. A ring on your chip means the rival misread that move. The dashed line is what each firm would have if both held every round. The tournament uses the same patience, noise and payoffs: each round's profit is weighted by the chance the game is still going. Try patience 0.9 with no noise, then add 5% noise, then drop patience below 0.5. Inspired by Nicky Case's The Evolution of Trust. Payoffs are illustrative.</figcaption>
</figure>

## Why real price wars start anyway

If cooperation is so rational, why do price wars happen? Three reasons came up in class.

First, noise. In ECSG we studied the 1992 US airline price war, which followed American Airlines' "Value Pricing" move. The course used it as a lesson in signals going wrong. A move one firm means as tidy can look like an attack to another, and misreadings start wars nobody planned.

Second, players meet in many markets. In ECSG we saw how firms that compete on many routes or products can punish each other everywhere at once. That can keep the peace, or spread a local fight to every market.

Third, a new player may have a very different δ. An entrant that wants market share sees today's losses as an investment. Reliance said it had put ₹1.5 lakh crore into Jio's network. A player with that much sunk in, and that long a horizon, is not playing the incumbents' game. It is changing it.

And the ending fits the theory. India's market narrowed to two serious players, with Jio and Airtel now holding over 80% of mobile revenue. In December 2019, Airtel, Vodafone Idea and Jio all announced tariff hikes of up to 40% within days of each other. With fewer players and a long future together, holding the price becomes easier again.

## Should the incumbent fight?

The other side of the story is entry. When an entrant arrives, the incumbent can fight with a price war or accommodate. ECSG taught us to draw this as a game tree and solve it backwards, from the last move. A threat to fight only works if fighting would really be the incumbent's best move when the time comes. Otherwise the entrant should ignore it.

This is where the Ryanair case comes in. A small airline takes on big rivals on the Dublin to London route. Will they crush it, or live with it? A clever entrant can stay small and cheap on purpose, so that fighting costs the incumbent more than sharing. ECSG calls this judo economics.

<section class="ix-scrolly" data-ix="price-wars-repeated-games-entry-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

Here is the game. A low cost entrant moves first: **enter** or **stay out**. If it enters, the incumbent chooses to **fight** with a price war or **accommodate**. Each box shows made-up yearly profits, in crores. The incumbent earns 100 on its own.

</div>
<div class="ix-step" markdown="1">

The incumbent makes a loud threat: come in and we will fight. If that happened, the entrant would lose **5** a year and the incumbent would fall to **64**. Scary, if you believe it.

</div>
<div class="ix-step" markdown="1">

Solve it backwards. Suppose the entrant is already in, with 15% of the market and a 30% discount. Fighting means matching that discount for most customers, which leaves the incumbent **64**. Living with the entrant leaves it **85**. So when the time comes, it accommodates. The threat is empty.

</div>
<div class="ix-step" markdown="1">

Now step back to the entrant's choice. It knows the incumbent will accommodate, so entering earns it **4** against **0** for staying out. It enters. That is backward induction: the last move decides the first.

</div>
<div class="ix-step" markdown="1">

Now let the entrant get greedy and build capacity for 40% of the market. Sharing would now leave the incumbent only **60**, less than the **64** it keeps by fighting. The threat becomes real, and the entrant stays out. Being small was its shield.

</div>
  </div>
</section>

Akshay Rao, Mark Bergen and Scott Davis gave practical advice in Harvard Business Review. Do not match a price cut by reflex. Look first at how price-sensitive customers really are, your costs and your rival's likely reply. Fight with value, partners or bundles before price. Cut only where it will neutralise a rival you truly cannot live with. An MIT Sloan Management Review piece on the Dutch grocer Albert Heijn adds a rule I like. Pick the battlefield and the target, and do not fight everywhere.

<figure class="ix-figure" data-ix="price-wars-repeated-games-entry">
  <div class="ix-controls">
    <label>Entrant's capacity: <strong data-out="capacity"></strong> of the market
      <input type="range" name="capacity" min="5" max="50" step="1" value="15">
    </label>
    <label>Entrant's price discount: <strong data-out="discount"></strong>
      <input type="range" name="discount" min="0" max="40" step="1" value="30">
    </label>
    <label>Incumbent's cost of a war: must discount <strong data-out="war"></strong> of its customers
      <input type="range" name="war" min="10" max="100" step="5" value="60">
    </label>
  </div>
  <div class="ix-readout">
    <span>Incumbent: accommodate <strong data-out="incacc"></strong> vs fight <strong data-out="incfight"></strong>, so it would <strong data-out="incpick"></strong></span>
    <span>Entrant: <strong data-out="entpick"></strong> (it would get <span data-out="entgets"></span> by entering)</span>
  </div>
  <p class="pw-status" data-out="verdict" aria-live="polite"></p>
  <div class="ix-chart"></div>
  <div class="ix-chart"></div>
  <figcaption>Explorable 3: enter or stay out. The lit path is what backward induction predicts. The map below shows every capacity and discount pair for the war cost you set; the dot is your entrant. The judo zone is where the entrant is big enough to make money but small enough that fighting it is not worth it. Profits are illustrative, in ₹ crore a year.</figcaption>
</figure>

<p class="ix-note">Model for the entry game: a monopolist earns 100 (price 100, unit cost 50, 2 units). The entrant has a unit cost of 40 and a yearly fixed cost of 5. If the incumbent accommodates, it keeps 100(1 − k) and the entrant earns 2k(60 − 100d) − 5, where k is capacity and d the discount. If it fights, it matches the discount for a share w of its customers and keeps 100 − 200wd, and the entrant is left with −5.</p>

## What I took away

Whenever I am tempted to win this quarter by cutting a price, I now ask what my rival will do next quarter, and the one after. The best strategies are nice, quick to respond and forgiving, and they are easy for others to read. If you are the incumbent, make sure your threats are ones you would actually carry out. And if you are the entrant, remember that being small can be your best shield.

## Credits and sources

- Course: ECSG Economics of Strategy, Prof. Bruce D. Phelps, Indian School of Business. MCAP Market Competition and Antitrust Policy, Prof. Nishant Ravi, Indian School of Business. Also SPMG Strategic Performance Management (Prof. N.V. Ramanan) and NEGA1 Negotiation Analysis (Prof. Nikhil Madan), Indian School of Business.
- Case: [The Mother of All (Pricing) Battles: The 1992 Airline Price War](https://www.kellogg.northwestern.edu/academics-research/research/detail/2002/the-mother-of-all-pricing-battles-the-1992-airline), David Besanko, Kellogg School of Management case KEL006 (2002).
- Case: [Dogfight over Europe: Ryanair (A)](https://store.hbr.org/product/dogfight-over-europe-ryanair-a/700115), Jan W. Rivkin, Harvard Business School case 700115 (2000).
- [Jio launches mother of all telecom battles](https://www.business-standard.com/article/companies/jio-launches-mother-of-all-telecom-battles-116090200007_1.html): Business Standard (2 September 2016): Jio's launch offer, ₹50 per GB against an industry average of ₹250, and the fall in rivals' shares.
- [Big shake up in India's telecom market](https://www.dawn.com/news/1283491/big-shake-up-in-indias-telecom-market): Dawn, from The Straits Times/ANN (12 September 2016): free services until 31 December and Reliance's ₹1.5 trillion investment.
- [Airtel, Vodafone Idea and Jio to hike mobile data tariffs by up to 40%](https://thewire.in/business/airtel-vodafone-idea-and-jio-to-hike-mobile-data-tariffs-by-up-to-40): The Wire (2 December 2019): the three tariff hikes.
- [Airtel vs Jio: How India's telecom market became a duopoly](https://yourstory.com/2026/02/airtel-jio-indias-telecom-market-duopoly): YourStory (2026): two serious players with over 80% of mobile revenue.
- [Reliance Jio: Ultimate Datagiri](https://store.hbr.org/product/reliance-jio-ultimate-datagiri/ISB542): Indian School of Business case ISB542 (Javadekar, Divekar, Sharma and Seshadri, 2026), further reading on Jio's entry and the consolidation that followed.
- [How to Fight a Price War](https://hbswk.hbs.edu/archive/how-to-fight-a-price-war-analyzing-the-battleground): Akshay R. Rao, Mark E. Bergen and Scott Davis, Harvard Business Review (March-April 2000), summarised on HBS Working Knowledge: avoid reflex cuts, use non-price tools, cut selectively.
- [How to Win a Price War](https://sloanreview.mit.edu/article/how-to-win-a-price-war): MIT Sloan Management Review: Albert Heijn's 2003-2005 price war and five rules of engagement.
- [Chapter 12 Lecture Notes: Repeated Games](https://ocw.mit.edu/courses/14-12-economic-applications-of-game-theory-fall-2025/resources/mit14_12f12_chapter12_f12_pdf/): MIT OpenCourseWare, 14.12 Economic Applications of Game Theory: formal treatment of repeated games.
- [The Evolution of Cooperation, citation classic](https://websites.umich.edu/~axe/CC/ECHome/ECCitationClassic.html): Robert Axelrod, University of Michigan: the two tournaments, 62 entries, tit for tat winning, and "the shadow of the future".
- Inspiration: [The Evolution of Trust](https://ncase.me/trust/): Nicky Case, an interactive guide to the game theory of trust.

<p class="ix-note">Model for the arena: a repeated prisoner's dilemma with the payoffs from the table. After each round the game goes on with probability δ, up to 20 rounds in a match and 200 in the tournament. With noise, a move is misread by the other side with the chance you set. Forgiving tit for tat here cuts back only after two cuts in a row. Random draws use a fixed seed, so a match replays the same way until you press "New match".</p>

<script src="/assets/posts/price-wars-repeated-games/price-wars-repeated-games.js"></script>
