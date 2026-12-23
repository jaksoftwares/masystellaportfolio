# Stella Arts pricing model (proposal)

**Status:** the section 9 values are applied (migration `003`). The rest is a proposal for review. Change any price in the admin under **Services** or **Work**.

**Who this is for:** MaryStella Knight and the Dovepeak team, to review and decide.

---

## 1. How prices work

- **Two currencies.** Kenyan visitors see **KSh**. Everyone else sees **USD**. A visitor can switch with the KSh | USD buttons.
- **Set one price, derive the other.** Enter the KSh price first. The USD price is the KSh price divided by the exchange rate, rounded to the nearest $5.
- **Exchange rate used in this proposal: KSh 130 = USD 1.** This is an assumption. Update the rate when it moves a lot, and check it before you publish.
- **Starting prices, not fixed quotes.** Most pieces are priced by size and detail. The site shows a "starting from" price and the final quote is agreed before work begins.
- **Round numbers.** All KSh prices are multiples of 500 so they are easy to quote and remember.

## 2. Sizes

Paper sizes used for graphite drawings:

| Size | Approximate dimensions |
|---|---|
| A5 | 15 × 21 cm |
| A4 | 21 × 30 cm |
| A3 | 30 × 42 cm |
| A2 | 42 × 59 cm |

## 3. Drawing prices

### 3a. Pencil portraits (from a photo)

| Size | KSh | USD |
|---|---|---|
| A5 | 4,500 | 35 |
| A4 | 7,500 | 60 |
| A3 | 13,500 | 105 |
| A2 | 22,000 | 170 |

- **Detailed work** (detailed hair or clothing, a full background, or texture-heavy scenes): add **30%**.
- **Two people:** add **50%**. **Three or more people:** quote on request.
- **Colour pencil:** add **25%**. Charcoal is priced the same as graphite.

### 3b. Landscapes, and nature & wildlife studies

| Size | KSh | USD |
|---|---|---|
| A5 | 4,000 | 30 |
| A4 | 6,500 | 50 |
| A3 | 11,500 | 90 |
| A2 | 18,000 | 140 |

- **Many elements** (a dense forest, a field of plants, a scene with several animals): add **20%**.
- **Botanical or field-study pages with labels:** add **20%**.

### 3c. Original drawings for sale (finished pieces)

- Use the price for the same size from 3a or 3b. Set the price on each piece in the admin under **Work**.
- Set the availability to **Available** or **Sold**. Use **Not for sale** for pieces that are not on offer.

### 3d. Other drawings

Anything that does not fit the sizes above (very large pieces, mixed media, commissions with unusual subjects) is quoted individually.

## 4. Add-ons

| Item | KSh | USD |
|---|---|---|
| Framing (standard frame, A4 size) | 3,500 | 25 |
| Clean high-resolution file, no watermark, personal use | 1,500 | 10 |
| Extra round of changes, after the included rounds | 1,000 | 10 |
| Rush order (delivery in under 10 working days) | add 30% to the drawing price | add 30% |
| Delivery outside Nairobi | at cost | at cost |

## 5. Video and journalism

Video is priced per project. These are the starting points.

| Service | KSh | USD |
|---|---|---|
| Short edit (up to 2 minutes, from footage you supply or we shoot) | 15,000 | 115 |
| Event coverage, half day (up to 4 hours of filming, with edit) | 25,000 | 190 |
| Event coverage, full day (up to 8 hours of filming, with edit) | 40,000 | 310 |
| Documentary or news package (starting point, up to 5 minutes) | 60,000 | 460 |

Travel outside Nairobi is charged at cost.

## 6. Photography

| Service | KSh | USD |
|---|---|---|
| Portrait session, 1 hour, 10 edited photos | 10,000 | 75 |

Extra photos beyond 10 are quoted.

## 7. Turnaround

| Work | Typical time |
|---|---|
| Portrait, A5 or A4 | 2 weeks |
| Portrait, A3 or A2 | 3 weeks |
| Landscape or nature study | 3 to 4 weeks |
| Short video edit | 5 working days |
| Event coverage | 3 working days after the event |
| Photo session | 1 to 2 weeks for delivery |

## 8. Payment and terms (to confirm with you)

- **Deposit:** 50% of the agreed price to start. The balance is paid before the final piece or video is delivered.
- **Quotes** are valid for 14 days.
- **Cancellation:** the deposit is not refunded once drawing or editing has started.
- **Copyright:** all artwork, photos and video stay the copyright of MaryStella Knight. Clients receive the right to use the finished piece for personal use. Commercial use needs a written agreement and may cost extra.
- **Payment methods** (M-Pesa, bank transfer, others): to be confirmed by you.

## 9. Suggested values for the Services page

These replace the current placeholder values in the **Services** admin. Enter them as shown.

| Service (slug) | KSh | USD | Note shown to visitors |
|---|---|---|---|
| custom-portrait | 7,500 | 60 | A4 size, starting price. Other sizes on request. |
| landscape-drawing | 6,500 | 50 | A4 size, starting price. Other sizes on request. |
| nature-study | 6,500 | 50 | A4 size, starting price. Other sizes on request. |
| journalism-video | 15,000 | 115 | Short edit, starting price. Larger projects are quoted. |
| event-photography | 10,000 | 75 | Per 1-hour session, 10 edited photos. |

The **Price note** is shown under the price on the site, so keep it short and true for both currencies, as above. Migration `003_proposed_prices.sql` applies these values to the existing rows, but only where the price is still the first placeholder. Prices already changed in the admin are left alone.

## 10. What to check before publishing

- The KSh figures match what you actually charge. These are proposals based on general market levels, not on your past sales.
- The exchange rate in section 1.
- Deposit, cancellation and payment terms in section 8.
- Turnaround times, which the site shows to visitors.
