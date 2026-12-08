# Brief: add two new Airbnb reviews (28 → 30)

From the phone session (2026-12-08). Stage with the next batch and get Greg's OK before publishing.

Sources: Airbnb's "left a 5-star review" emails in Greg's Gmail. Ronald's full text comes from a screenshot of the review in Greg's Airbnb app. Both reviews were posted after the 2026-11-15 copy in `site/config/reviews.json`. First names only.

## 0. New rule from Greg: typo fixes and excerpts are allowed

Greg, 2026-12-08: "You can fix the typo. You can also excerpt them as long as we don't cut off anything negative."

- Rewrite `_note` in `reviews.json` to say this. Typos may be fixed and reviews may be excerpted, as long as an excerpt never drops anything negative or changes the meaning. Never combine reviews or add words. First names only.
- Excerpts: keep the full text in `text`, and put the excerpt in a new optional `excerpt` field. Cards show the excerpt with "Read more" opening the full text, so the full review is always one tap away. If `excerpt` doesn't fit how the review cards work, propose another way and ask Greg.
- Only Mark's typo fix below is approved. Don't go back through the 26 existing reviews to fix or excerpt them unless Greg asks.

## 1. Mark, Airbnb, 5 stars (stay Nov 25–29, 2026)

The review is entirely positive. "prefect" is corrected to "perfect", with Greg's OK.

```json
{ "text": "Greg was an amazing host, place was perfect for a peaceful Thanksgiving for my family! Beautiful view! Comfy house and beds!", "name": "Mark", "month": "November 2026", "source": "Airbnb", "url": "https://www.airbnb.com/rooms/1532001368489397788" }
```

Do not publish Mark's private "Note from Mark" (towel bar, wind chime). He sent it to Greg privately; it is not part of the review.

## 2. Ronald, Airbnb, 5 stars (stay Dec 2–7, 2026, 5 nights)

The review is entirely positive. Full public review, word for word:

```json
{ "text": "We live in Georgia. My wife has 5 sisters who all live in Kentucky. Greg’s home is perfect for their reunion with ample room for all including their husbands. Additionally Greg had beautifully decorated for the Christmas holidays. Our guests all raved about how beautiful and well appointed his home was. We all agreed this is the perfect place for our future gatherings.", "excerpt": "My wife has 5 sisters who all live in Kentucky. Greg’s home is perfect for their reunion with ample room for all including their husbands. … We all agreed this is the perfect place for our future gatherings.", "name": "Ronald", "month": "December 2026", "source": "Airbnb", "url": "https://www.airbnb.com/rooms/1532001368489397788" }
```

## 3. Counts and date

- `platforms[Airbnb].count`: 18 → 20. The hero line and "Read all … reviews" then show 30. Check that Airbnb's rating is still 5.0 on the listing.
- `asOf`: "December 2026".

## 4. Where to quote them

- **Homepage `featured`:** add `"Ronald|Airbnb"` first. It's the only review about a multi-family reunion, which is who books a 15-person house. Use the excerpt above.
- **Holiday at the Lake package page:** both fit there if that page can show a review. Mark is about Thanksgiving. For Ronald, use a second excerpt: "Greg had beautifully decorated for the Christmas holidays. Our guests all raved about how beautiful and well appointed his home was." If the page has no review slot, say so in the report rather than building one.
- **Week at the Lake / family pages:** Ronald's reunion excerpt, if those pages show reviews.
