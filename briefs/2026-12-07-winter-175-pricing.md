# Brief: winter $175 weeknights vs. packages, codes, and the nightly floor

From the phone session (2026-12-07). Greg approved the direction. Stage everything in one batch and get Greg's OK before publishing.

## Background

Greg lowered winter weeknights to $175 in PriceLabs. Live prices (/.netlify/functions/prices, refreshed 2026-12-07) show $175 on 9 nights in Dec 2026, 21 in Jan 2027 and 20 in Feb 2027. From March 2027 on, the lowest night is $363.60, so the changes below only affect this winter.

Two things break at $175:

1. **Add-a-night packages show a dead end.** The added night costs `max(addonPrice $200, half price)`. `eligiblePromos` in `pricing.js` only offers it when the night's regular rate is higher than that (`o.t.cents > addFor(o.t.cents)`). A $175 Thursday or Sunday fails that check, so a Fri–Sat stay on any getaway package (Guys', Girls', Couples', Lake Retreat) gets stage "blocked". `whyNot()` in `package.js` (around line 144) has no case for this, so the guest sees: "These dates fit, but we can't add a night to them: Thu, Jan 14 doesn't work with this package, and Sun, Jan 17 doesn't work with this package." Greg's reproduction: Lake/Guys Retreat page, Jan 15–17, 2027, 12 guests. The same applies to Midweek Retreat and Remote Work Week, whose added nights are all $175 weeknights in winter.
2. **The nightly floor cancels discounts.** `pricing.json` has `nightlyFloor: 287`, with the note "Greg's PriceLabs minimum". Percent packages (`eligiblePromos`) and codes (`codes.js` around line 595) never take a night below it. On a $175 night that means $0 off, for Week at the Lake's 10% and for every code.

## Changes

### 1. Cap the added night at its regular rate, and keep the gift

- New rule for every addon-night package: added-night price = `min(regular rate, max(addonPrice, half price or addonOff price))`.
- When the cap applies (regular rate at or under the package price), still make the offer, at the regular rate. The gift is what the guest gets for the extra night.
- Offer wording when capped, for example: "Add Thursday, Jan 14 at our regular $175 and we'll have the grill kit waiting at check-in." Don't say "half price" or show a crossed-out price, because nothing is discounted.
- Check each place that assumes `save > 0` or sorts by savings (`promoOffers`, `nudges`, `packageState`, `formPackageOptions`, the home page and `/packages/` cards, the request form and quote). A capped offer has `save = 0` but must still count as an offer.
- Holiday package: apply the same cap. Holiday nights are well above $200, so in practice nothing should change.

### 2. Make the guest-facing wording true year-round

- Badges ("+1 weeknight half price + grill kit" and the others in `packages.json`): change to something like "+1 weeknight up to half off + grill kit".
- `GROUPS` subtitles in `package-kit.js` ("Add a night at half price…", "Add a weeknight at half price…") and anything similar in `pages_content.py` and the package pages: same change.
- Check the agreement and FAQ for "half price" promises. Flag anything in the agreement to Legal rather than editing it.

### 3. Fill in `whyNot()`

Even with change 1, add specific reasons before the generic fallback so it is never what a guest sees for a known cause. One example: "Thu, Jan 14 would push the stay past 6 nights."

### 4. Lower the nightly floor to $150

- `pricing.json`: `nightlyFloor: 150`. Update `_nightlyFloor_note` to say it's the lowest price a discount may take a night to. It's no longer the PriceLabs minimum, which is $175 this winter.
- At $150, Week at the Lake's 10% works on $175 nights ($157.50), and codes can take off up to $25 a night.
- Wherever the floor limits a code or percent discount, the estimate should say so ("Winter rates are already low, so this code takes off $25 a night") rather than show the code as applied with the total unchanged. Check what currently happens on a $175 night with a percent code and a dollar code, and report it.

## Checks before asking Greg

- Jan 15–17, 2027, 12 guests, on each getaway package: both ends offered at $175 with the gift, and no "doesn't work" message.
- A Sun–Wed winter stay on Midweek Retreat: an offer at $175 with the retreat kit.
- A Fri–Sat stay in June 2027: still half price with the $200 minimum, prices unchanged from today.
- A 7-night winter stay: Week at the Lake takes 10% off the $175 nights.
- One percent code and one dollar code on a $175 night: the discount and wording match change 4.

In the report, list each changed line of guest-facing wording, before and after.
