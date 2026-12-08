# Brief: add two new Airbnb reviews (28 → 30)

From the phone session (2026-12-08). Stage with the next batch and get Greg's OK before publishing.

Source: Airbnb's "left a 5-star review" emails in Greg's Gmail. Both reviews were posted after the 2026-11-15 copy in `site/config/reviews.json`. Follow the file's `_note`: copy word for word (typos included), first names only.

## 1. Mark, Airbnb, 5 stars (stay Nov 25–29, 2026; email Dec 1)

Full public review text, as it appears in the email:

> Greg was an amazing host, place was prefect for a peaceful Thanksgiving for my family! Beautiful view! Comfy house and beds!

```json
{ "text": "Greg was an amazing host, place was prefect for a peaceful Thanksgiving for my family! Beautiful view! Comfy house and beds!", "name": "Mark", "month": "November 2026", "source": "Airbnb", "url": "https://www.airbnb.com/rooms/1532001368489397788" }
```

Do not publish Mark's private "Note from Mark" (towel bar, wind chime). It was sent to Greg privately.

## 2. Ronald, Airbnb, 5 stars (stay Dec 2–7, 2026; email Dec 8)

The email only shows the start of the review:

> We live in Georgia. My wife has 5 sisters who all live in Kentucky. Greg's home is perfect for their reunion with ample room for all including their …

**Wait for the full text before adding this one.** Greg will copy it from the listing, or it can be read from the public listing page. Don't publish the cut-off version. Use `"month": "December 2026"` and the same listing URL.

## 3. Counts and date

- `platforms[Airbnb].count`: 18 → 20. The hero line and "Read all … reviews" then show 30. Check that Airbnb's rating is still 5.0 on the listing.
- `asOf`: "December 2026".

## 4. Featured reviews

- **Add Ronald to `featured`** once the full text is in, near the top. It's the only review about a multi-family reunion, which is what Week at the Lake and the "Sleeps 15" pitch are for.
- **Use Mark on the Holiday package page** if that page can show a review. Otherwise put him in the list but not in `featured`: it's a short review and the "prefect" typo can't be corrected.
