---
layout: interactive
title: "Profit is not cash"
description: "An explorable on accruals, the cash conversion cycle and why fast growth can drain the bank."
categories: [finance]
tags: [isb, interactive, accounting, working-capital, cash-flow]
---

<link rel="stylesheet" href="/assets/posts/profit-is-not-cash/profit-is-not-cash.css">

*Based on Financial Accounting in Decision Making (FADM, "FAD") with Prof. Karthik Balakrishnan, Prof. Hariom Manchiraju and Prof. Swaminathan Sridharan, ISB, Term 1, PGP 2023-24; Financial Statement Analysis (FSAN) with Prof. Hariom Manchiraju, Term 4; and Supply Chain Management A: Demand Fulfillment (LSCMA) with Prof. Sripad Devalkar and Prof. Subodha Kumar, Term 4. Cases: Clarkson Lumber Co. (Thomas R. Piper, Harvard Business School, 297-028, 1996); Grocery Gateway: Customer Delivery Operations (P. Fraser Johnson, Ivey Publishing, 902D03, 2002). Company data: Dr Reddy's Laboratories 2022 annual report, from my FAD workbook.*

A while back I wrote [book notes on Shoe Dog](https://fallinginenigma.github.io/nike/), Phil Knight's memoir about building Nike. Rereading the book for this piece, the part that matters here is how a growing shoe business kept getting squeezed for cash. <!-- CHECK: against the book. -->

<!-- YOUR STORY: add the Shoe Dog passage about growing assets and inventory straining cash. It is not in the live post yet, so pull the exact words from the book. -->

You don't need Nike to see this. Think of the kirana uncle who lets half the colony buy on udhaar. His notebook says he made a profit this month. His cash box says he can't pay the distributor on Friday. Both are true. This piece is about why.

## Accruals: when profit is counted

Accounting counts revenue when it is earned, not when cash arrives. It matches costs to the revenue they helped earn. That is the accrual principle, and it is why the income statement and the bank balance tell different stories.

Sell ₹1 lakh of goods on 60 days' credit and you book ₹1 lakh of revenue today. The cash comes in two months. Buy a delivery van and the cash leaves today, but the cost shows up slowly as depreciation over years. Prof. Manchiraju's FSAN course gave a simple gauge: accruals are the gap between net income and cash from operations. A big, growing gap is a question worth asking.

$$\text{Accruals} = \text{Net income} - \text{Cash from operations}$$

## Run a small shop for a year

Here is a T-shirt shop that opens in month 1. It sells ₹4 lakh a month, keeps 30% as gross margin, pays ₹0.6 lakh a month in rent and salaries, and starts with ₹9 lakh in the bank. The green line is profit so far, counted the accrual way. The orange line is cash generated so far. The shaded gap between them is the accruals. Scroll, and change one thing at a time.

<section class="ix-scrolly" data-ix="profit-is-not-cash-scrolly">
  <div class="ix-scrolly__graphic">
    <div class="ix-chart"></div>
  </div>
  <div class="ix-scrolly__steps">
<div class="ix-step" markdown="1">

**A cash shop.** Customers pay at the till. Stock sits for 30 days, and suppliers are paid after 30 days, so the two cancel out. Profit and cash move together.

</div>
<div class="ix-step" markdown="1">

**Now give 60 days' credit.** Profit does not change at all: the sales still count the day they are made. Cash drops by about two months of sales, and stays down all year. That money is sitting in customers' pockets.

</div>
<div class="ix-step" markdown="1">

**Now grow 10% a month.** Profit more than doubles. Cash ends the year even lower, because every month's bigger sales are still waiting to be collected, and the stock for next month's bigger sales has to be paid for first.

</div>
<div class="ix-step" markdown="1">

**Now buy a ₹5 lakh machine in month 4.** Profit hardly notices: it takes only a small slice of depreciation each month. The cash leaves in one go, and the shop goes past its opening cash. The dot marks the month it cannot pay its bills.

</div>
<div class="ix-step" markdown="1">

**Now ask suppliers for 60 days instead of 30.** Nothing about the business changed except timing, and the shop survives the year. Same profit, different cash.

</div>
  </div>
</section>

Your turn. Set the terms yourself. The overdraft adds a ₹4 lakh bank limit before the cash runs out.

<figure class="ix-figure" data-ix="profit-is-not-cash-shop">
  <div class="ix-controls">
    <label>Days of credit you give customers: <span data-out="dso"></span>
      <input type="range" name="dso" min="0" max="90" step="5" value="30">
    </label>
    <label>Days of stock you hold: <span data-out="dio"></span>
      <input type="range" name="dio" min="0" max="120" step="5" value="30">
    </label>
    <label>Days you take to pay suppliers: <span data-out="dpo"></span>
      <input type="range" name="dpo" min="0" max="90" step="5" value="30">
    </label>
    <label>Sales growth: <span data-out="g"></span>
      <input type="range" name="g" min="0" max="15" step="1" value="5">
    </label>
    <label class="pnc-check"><input type="checkbox" name="machine"> Buy a ₹5 lakh machine in month 4</label>
    <label class="pnc-check"><input type="checkbox" name="od"> Add a ₹4 lakh overdraft</label>
  </div>
  <div class="ix-readout">
    <span>Profit for the year <strong data-out="profit"></strong></span>
    <span>Cash generated <strong data-out="cash"></strong></span>
    <span>Accruals (the gap) <strong data-out="accruals"></strong></span>
    <span>Lowest bank balance <strong data-out="low"></strong></span>
    <span>Cash runs out <strong data-out="runout"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Illustrative shop. Profit uses accrual timing; cash uses the day money actually moves. Stock for later months is bought ahead, so long stock days hit cash in month 1.</figcaption>
</figure>

## Working capital and the cash conversion cycle

The cash conversion cycle counts how many days a rupee spent on stock takes to come back as cash. Add the days inventory sits, add the days customers take to pay, then subtract the days you take to pay suppliers.

In FAD I reformatted Dr Reddy's 2022 statements into an analyst layout. My workbook came out at roughly 175 inventory days, 99 receivable days and 74 payable days. That is a cycle of about 200 days. A very profitable company can still have a lot of cash sitting in the pipe.

$$CCC = DIO + DSO - DPO$$

$$DSO = \frac{365}{\text{Sales} / \text{Avg AR}} \quad DIO = \frac{365}{\text{COGS} / \text{Avg inventory}} \quad DPO = \frac{365}{\text{COGS} / \text{Avg AP}}$$

<figure class="ix-figure" data-ix="profit-is-not-cash-ccc">
  <div class="ix-controls">
    <label>Inventory days (DIO): <span data-out="dio"></span>
      <input type="range" name="dio" min="0" max="250" step="1" value="60">
    </label>
    <label>Receivable days (DSO): <span data-out="dso"></span>
      <input type="range" name="dso" min="0" max="200" step="1" value="45">
    </label>
    <label>Payable days (DPO): <span data-out="dpo"></span>
      <input type="range" name="dpo" min="0" max="200" step="1" value="40">
    </label>
    <label>Annual sales: <span data-out="sales"></span>
      <input type="range" name="sales" min="10" max="1000" step="10" value="100">
    </label>
    <button type="button" data-preset="175,99,74">My Dr Reddy's workbook</button>
    <button type="button" data-preset="20,2,60">Paid before it pays suppliers</button>
  </div>
  <div class="ix-readout">
    <span>Cash conversion cycle <strong data-out="ccc"></strong></span>
    <span>Cash tied up <strong data-out="tied"></strong></span>
    <span>Quick version (COGS a day × CCC) <strong data-out="simple"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>Stretch the cycle. Cost of goods is set at 50% of sales for illustration. Stock and payables are carried at cost and receivables at the selling price, so the full figure differs a little from the quick version. The second preset is an illustrative business that collects before it pays, which gives a negative cycle.</figcaption>
</figure>

This is also my day job. <!-- YOUR STORY: a week in demand planning when inventory days moved and finance noticed before sales did. -->

## Growth eats cash

Here is the counterintuitive part. Growing faster can make the cash problem worse. More sales need more stock and more receivables before any of that cash returns. Neil Churchill and John Mullins made this point in Harvard Business Review in 2001. They tie how fast a company can grow on its own money to its operating cash cycle, the cash needed per rupee of sales, and the cash each rupee of sales generates.

The Clarkson Lumber case, which we did in FSAN, is the classic version. A fast-growing lumber business has to work out how much financing it needs, and whether a bank or equity investors will provide it.

My simplified version: if working capital is a share k of sales and net margin is m, a business funding itself only from profits can grow at about this rate.

$$g_{\max} \approx \frac{m}{k - m}, \qquad k \approx \frac{CCC}{365}\times\frac{COGS}{\text{Sales}}$$

<figure class="ix-figure" data-ix="profit-is-not-cash-growth">
  <div class="ix-controls">
    <label>Net margin: <span data-out="margin"></span>
      <input type="range" name="margin" min="1" max="25" step="1" value="4">
    </label>
    <label>Cash conversion cycle: <span data-out="ccc"></span>
      <input type="range" name="ccc" min="0" max="250" step="5" value="120">
    </label>
    <label>Cost of goods as a share of sales: <span data-out="cogs"></span>
      <input type="range" name="cogs" min="30" max="90" step="5" value="70">
    </label>
    <label>Target growth: <span data-out="target"></span>
      <input type="range" name="target" min="0" max="100" step="1" value="30">
    </label>
    <button type="button" name="cut">Cut 30 days of inventory</button>
  </div>
  <div class="ix-readout">
    <span>Working capital per rupee of sales (k) <strong data-out="k"></strong></span>
    <span>Self-funded growth limit <strong data-out="limit"></strong></span>
    <span>Funding gap per ₹100 crore of sales <strong data-out="gap"></strong></span>
  </div>
  <div class="ix-chart"></div>
  <figcaption>How fast can you afford to grow? The line is the most you can grow from your own profits. If your target dot sits above it, the orange bar is the gap a bank or investors must fill each year. Illustrative, and it ignores capex and tax timing.</figcaption>
</figure>

## Operations is a cash lever

LSCMA showed me that supply chain choices are finance choices too. In our Grocery Gateway work, raising deliveries from 2.7 to 4 stops an hour cut cost per delivery from about &#36;13.49 to about &#36;9.1. We also found that owning more trucks did not pay, so we recommended outsourcing fleet growth to a third-party logistics partner. Trucks you own tie up cash before they earn anything. A partner you pay per delivery does not.

## What I took away

When you read a set of accounts, look at the cash flow statement before the profit line. Watch inventory, receivable and payable days, because a few days either way can mean crores. If you are growing fast, plan the funding before the growth, not after. And if you sit in operations, remember that your decisions show up in the cash box first.

## Credits and sources

- Course: FADM Financial Accounting in Decision Making, Prof. Karthik Balakrishnan, Prof. Hariom Manchiraju and Prof. Swaminathan Sridharan, Indian School of Business. Also FSAN Financial Statement Analysis (Prof. Hariom Manchiraju) and LSCMA Supply Chain Management A: Demand Fulfillment (Prof. Sripad Devalkar, Prof. Subodha Kumar).
- Case: Clarkson Lumber Co., Thomas R. Piper, Harvard Business School, 297-028 (1996). [HBR Store](https://store.hbr.org/product/clarkson-lumber-co/297028) and [HBS faculty page](https://www.hbs.edu/faculty/Pages/item.aspx?num=7835)
- Case: Grocery Gateway: Customer Delivery Operations, P. Fraser Johnson, Ivey Publishing, 902D03 (2002). [HBR Store](https://store.hbr.org/product/grocery-gateway-customer-delivery-operations/902D03)
- Book notes: [Shoe Dog: Move 37, my earlier post (2022)](https://fallinginenigma.github.io/nike/)
- [How Fast Can Your Company Afford to Grow?](https://beta.london.edu/faculty-and-research/academic-research/h/how-fast-can-your-company-afford-to-grow), Neil C. Churchill and John W. Mullins: Harvard Business Review, May 2001 (citation on London Business School's page).
- [The same article's opening, reprinted as Appendix D of The Handbook of Financing Growth](https://www.oreilly.com/library/view/the-handbook-of/9780470525999/will_9780470525999_oeb_ap4_r1.html): O'Reilly preview: operating cash cycle and cash needed per unit of sales.
- [Word of the Week: Cash Conversion Cycle](https://info.online.hbs.edu/word-of-the-week-cash-conversion-cycle): HBS Online: definition and formula.
- [15.511 Financial Accounting, Prof. S. P. Kothari](https://ocw.mit.edu/courses/15-511-financial-accounting-summer-2004/pages/lecture-notes): MIT OpenCourseWare (Summer 2004): accrual accounting, statement of cash flows, receivables and inventories.
- [15.501 Introduction to Financial and Managerial Accounting, Prof. Sugata Roychowdhury](https://ocw.mit.edu/courses/15-501-introduction-to-financial-and-managerial-accounting-spring-2004/pages/lecture-notes): MIT OpenCourseWare (Spring 2004): accrual principles and the cash flow statement.
- [Faculty page, Prof. Hariom Manchiraju](https://www.isb.edu/faculty-and-research/faculty-directory/hariom-manchiraju): ISB: teaches financial statement analysis and financial accounting.

<p class="ix-note">Models, all illustrative. Shop: monthly sales S grow at g; cost of goods is 70% of sales; cash from customers arrives DSO days after a sale, stock is bought DIO days before it sells and paid for DPO days after it is bought; the machine is depreciated over 60 months. Cycle: cash tied up ≈ COGS a day × (DIO − DPO) + sales a day × DSO. Growth limit: profit next year m(1 + g) must cover extra working capital k × g, which gives g = m / (k − m).</p>

<script src="/assets/posts/profit-is-not-cash/profit-is-not-cash.js"></script>
