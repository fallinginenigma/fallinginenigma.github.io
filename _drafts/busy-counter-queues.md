---
layout: interactive
title: "Why a 90% busy counter is a disaster"
description: "An explorable explainer on queues: Little's Law, the utilisation hockey stick, variability and pooled lines."
categories: [operations]
tags: [isb, interactive, operations, queues]
---

<!--
Interactive draft. Chart code: /assets/posts/busy-counter-queues/busy-counter-queues.js
Styles: /assets/posts/busy-counter-queues/busy-counter-queues.css
Preview locally with:  bundle exec jekyll serve --drafts
-->

<link rel="stylesheet" href="/assets/posts/busy-counter-queues/busy-counter-queues.css">

*Based on Operations Management (OPMG) with Profs. Sripad Devalkar and Vijaya Sunder, and Managing Services in a Digital World (MSDW) with Prof. Manpreet Hora, ISB, PGP 2023-24 (Terms 3 and 6); with ideas from Marketing of Services (MKSV, Dr. Piyush Kumar) and Analytics for Marketplace and Retail Operations (AMRO, Prof. Kashish Arora). Cases: Benihana of Tokyo (Harvard Business School 673057, W. Earl Sasser and John R. Klug, 1972); Eastern Lotus Bank (MSDW assignment; publisher page not verified).*

Picture the one billing counter at a neighbourhood supermarket on a Sunday evening. The cashier is never idle. The manager is happy: no wasted salary. The line is eight people long and nobody is happy.

What surprised me at ISB: you need no slow cashier and no huge crowd for this. Just a counter that is busy most of the time, plus a little randomness.

<!-- YOUR STORY: a line you stood in that made no sense until you saw the maths. -->

## Little's Law: the one formula that always holds

Start with a rule so simple it feels like cheating. The average number of people in a system equals the rate at which they arrive times the average time each one spends inside.

$$L = \lambda \times W$$

If one shopper reaches the counter every minute and each spends nine minutes waiting and paying, about nine people are standing there on average. John D.C. Little of MIT proved this in 1961, and it holds under remarkably general conditions. It works for cars at a toll booth, patients in an emergency ward and bottles in a wine cellar.

In OPMG my group used it on the Rent-A-Dress case. We tabled flow rate, inventory and flow time for each step a dress passes through: customer, shipping, inspection, cleaning. Know any two and the law gives the third.

<figure class="ix-figure" data-ix="busy-counter-queues-littles">
  <div class="ix-controls">
    <label>Shoppers arriving per minute
      <input type="range" name="arrivals" min="0.2" max="1.5" step="0.05" value="0.8">
    </label>
    <label>Average time at the counter (seconds)
      <input type="range" name="service" min="20" max="90" step="5" value="60">
    </label>
    <button type="button" data-action="play">Play</button>
    <button type="button" data-action="again">Run again</button>
  </div>
  <div class="ix-readout">
    <span>Arrivals <strong data-out="lam"></strong></span>
    <span>Service <strong data-out="ts"></strong></span>
    <span>Cashier busy <strong data-out="rho"></strong></span>
    <span>Clock <strong data-out="clock"></strong></span>
    <span>People in the system, L <strong data-out="L"></strong></span>
    <span>λ × W <strong data-out="LW"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Explorable 1: the Little's Law counter. <span data-out="note"></span> Arrivals and service times are random (a simulated two hour shift, played fast). Push the arrivals past what one cashier can serve and watch what happens.</figcaption>
</figure>

## The hockey stick

Now the main event. Utilisation is the share of time the cashier is busy. Say service takes 54 seconds on average. With shoppers arriving at random, the average wait in line grows like this:

<section class="ix-scrolly" data-ix="busy-counter-queues-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

At **50%** utilisation, the average wait in line is **about 1 minute**.

</div>
<div class="ix-step" markdown="1">

At **80%**, it is **3.6 minutes**.

</div>
<div class="ix-step" markdown="1">

At **90%**, it is **8.1 minutes**. From 80% to 90% busy, the wait more than doubles.

</div>
<div class="ix-step" markdown="1">

At **95%**, it is **17.1 minutes**. From 90% to 95%, it doubles again.

</div>
<div class="ix-step" markdown="1">

At 90% there is no slack to absorb a burst of arrivals, so every burst becomes a line that takes ages to clear.

</div>
  </div>
</section>

| Utilisation | Average wait in line |
|---|---|
| 50% | about 1 minute |
| 80% | 3.6 minutes |
| 90% | 8.1 minutes |
| 95% | 17.1 minutes |

The second lever is variability. The queueing note in MIT's supply chain design course gives the standard approximation, the one OPMG taught as Kingman's formula:

$$W_q \approx \frac{\rho}{1-\rho} \times \frac{CV_a^2 + CV_s^2}{2} \times t_s$$

Here $$\rho$$ is utilisation, $$t_s$$ is the average service time, and the two CVs measure how uneven arrivals and service times are. Random arrivals and random service give a CV of 1 each. Make service steady, with a CV of 0.3, and the wait at 90% falls from 8.1 to about 4.4 minutes. No extra staff needed.

<figure class="ix-figure" data-ix="busy-counter-queues-kingman">
  <div class="ix-controls">
    <label>How busy the cashier is (%)
      <input type="range" name="rho" min="10" max="99" step="1" value="90">
    </label>
    <label>Average service time (seconds)
      <input type="range" name="ts" min="20" max="120" step="1" value="54">
    </label>
    <label>How uneven arrivals are (CV of the gaps)
      <input type="range" name="cva" min="0" max="2" step="0.1" value="1">
    </label>
    <label>How uneven service is (CV of service times)
      <input type="range" name="cvs" min="0" max="2" step="0.1" value="1">
    </label>
    <button type="button" data-action="shift">Run a shift</button>
  </div>
  <div class="ix-readout">
    <span>Busy <strong data-out="rho"></strong></span>
    <span>Average wait in line <strong data-out="wq"></strong></span>
    <span>People waiting, on average <strong data-out="lq"></strong></span>
    <span>If demand rises 5% <strong data-out="extra"></strong></span>
    <span>Danger zone <strong data-out="danger"></strong></span>
    <span>Simulated shifts <strong data-out="shift"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Explorable 2: why 90% is a disaster. The line is Kingman's approximation; drag the dot or use the sliders. The shaded danger zone is where a 5% rise in demand adds more than a minute of waiting. "Run a shift" simulates eight hour shifts at several utilisations and plots each one's average wait as a dot. Single shifts scatter a lot near the top, which is the same lesson again. People waiting comes from Little's Law: arrival rate times wait.</figcaption>
</figure>

Frances Frei's HBR article, which opened MSDW, says much of this variability comes from customers. They differ in when they arrive, what they ask for, what they can do themselves, their effort and their preferences. A firm can accommodate this, which costs money, or reduce it, which can annoy customers.

## One line or many?

Suppose the supermarket opens a second counter. Should there be two lines or one snake line feeding both? With two counters each at 90% busy, separate lines give the same 8.1 minute wait. One shared line cuts it to about 3.8 minutes. Same staff, same shoppers, less than half the waiting.

The reason is pooling. With separate lines, one cashier can sit idle while the other line grows. A shared line never wastes an idle cashier, and it feels fairer. MKSV made the same point, and the Benihana of Tokyo case added a trick: a bar that holds waiting diners as a planned buffer.

<figure class="ix-figure" data-ix="busy-counter-queues-pooling">
  <div class="ix-controls">
    <label>Counters
      <input type="range" name="counters" min="2" max="4" step="1" value="2">
    </label>
    <label>How busy each cashier is (%)
      <input type="range" name="rho" min="50" max="98" step="1" value="90">
    </label>
    <label>Line layout
      <select name="mode">
        <option value="separate">One line per counter</option>
        <option value="shared">One shared line</option>
      </select>
    </label>
    <button type="button" data-action="again">Run again</button>
  </div>
  <div class="ix-readout">
    <span>Counters <strong data-out="c"></strong></span>
    <span>Busy <strong data-out="rho"></strong></span>
    <span>Average wait, <span data-out="mode"></span> <strong data-out="avg"></strong> (formula <span data-out="theory"></span>)</span>
    <span>Other layout <strong data-out="other"></strong></span>
    <span>Waited over 10 minutes <strong data-out="long"></strong></span>
    <span>Overtaken by a later shopper <strong data-out="overtaken"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Explorable 3: snake line against separate lines. Each run simulates 20,000 shoppers with random arrivals and random 54 second service. With separate lines, each shopper joins a line at random and stays in it. "Overtaken" counts shoppers who saw someone who arrived after them reach a cashier first. The formula is M/M/1 for separate lines and M/M/c for the shared line; a single run lands near it, not on it.</figcaption>
</figure>

Pooling is not magic, though. A study by Sarang Deo and colleagues, listed in ISB's research repository, modelled a clinic in Zambia that merged HIV and outpatient services. Integration alone should cut waits. But waits actually rose after the merger, largely because fewer staff were available and operating conditions changed. Pool the lines, and protect the capacity behind them.

## The wait you feel

Finally, the wait on the clock is not the wait in your head. David Maister's "The Psychology of Waiting Lines" (1985) set out a short list:

- Occupied time feels shorter than empty time.
- People want to get started.
- Anxiety, uncertainty and unexplained delays make waits feel longer.
- Unfair waits feel longer than fair ones.
- People wait longer for more valuable service.
- Solo waits feel longer than group ones.

His first law of service: satisfaction equals perception minus expectation. MIT's Richard Larson turned a bad wait at a Sears counter into a research career. He says lines work best when people believe the wait is efficient and fair, and can see progress.

A "token called in about 10 minutes" screen changes nothing on the clock and a lot in the head.

## What I took away

Treat 100% utilisation as a warning light, not a goal. If a team, a machine or a counter runs flat out, expect queues, and expect them to explode with small surges. Before adding staff, try cutting variability and pooling lines, then manage how the wait feels.

<!-- YOUR STORY: a planning or approval queue at work that behaves like this. -->

## Credits and sources

- Course: OPMG Operations Management, Profs. Sripad Devalkar and Vijaya Sunder (Profs. Parshuram Hotkar and Vishwakant Malladi taught other sections), Indian School of Business.
- Course: MSDW Managing Services in a Digital World, Prof. Manpreet Hora; MKSV Marketing of Services, Dr. Piyush Kumar (visiting from the University of Georgia); AMRO Analytics for Marketplace and Retail Operations, Prof. Kashish Arora. Indian School of Business.
- Case: Benihana of Tokyo, W. Earl Sasser and John R. Klug, Harvard Business School product 673057 (1972). <https://store.hbr.org/product/benihana-of-tokyo/673057>
- Case: Eastern Lotus Bank, MSDW individual assignment on queue layouts (publisher page not verified). Rent-A-Dress, OPMG group assignment (publisher page not verified).
- John D.C. Little, faculty page: MIT Sloan School of Management: Little is best known in operations research for proving L = λW. <https://mitsloan.mit.edu/faculty/directory/john-dc-little>
- Little's Law as Viewed on Its 50th Anniversary: Operations Research, John D.C. Little (2011): the 1961 proof, the general conditions, and the toll booth, supermarket, wine cellar and emergency department examples. <https://people.cs.umass.edu/~emery/classes/cmpsci691st/readings/OS/Littles-Law-50-Years-Later.pdf>
- Basic Queueing Theory note, 15.763J Manufacturing System and Supply Chain Design: MIT OpenCourseWare (2004/2005): M/M/1 waiting time and the variability approximation with squared coefficients of variation. <https://ocw.mit.edu/courses/15-763j-manufacturing-system-and-supply-chain-design-spring-2005/22f4805864deb06eee85acc1601463ba_queueing_note.pdf>
- Avenue Queue: One long wait inspired career shift: MIT News (2008): Richard Larson's work on queue psychology, fairness and visible progress. <https://news.mit.edu/2008/eureka-larson-tt0206>
- Breaking the Trade-Off Between Efficiency and Service: Harvard Business Review, Frances X. Frei (2006): five types of customer-introduced variability; accommodate or reduce. <https://store.hbr.org/product/breaking-the-trade-off-between-efficiency-and-service/R0611E>
- The Psychology of Waiting Lines: David Maister (1985, in The Service Encounter, Lexington Books): the propositions on perceived waiting and the first law of service. <https://davidmaister.com/articles/1/52/index.html>
- Modeling the Impact of Integrating HIV and Outpatient Health Services on Patient Waiting Times in an Urban Health Clinic in Zambia: PLOS ONE, S. Deo et al. (2012), ISB eprints: integration can cut waits, but staffing changes raised them. <https://eprints.exchange.isb.edu/id/eprint/5/>
- The supermarket numbers are invented. Waits use the M/M/1 and M/M/2 formulas with a 54 second service time.

<p class="ix-note">Models: Little's Law L = λW; single counter waits from the M/M/1 formula and Kingman's approximation; the shared line from the M/M/c (Erlang C) formula; simulations use a seeded random number generator, so "Run again" gives a new but repeatable run. All numbers are illustrative.</p>

<script src="/assets/posts/busy-counter-queues/busy-counter-queues.js"></script>
