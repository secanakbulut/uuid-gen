# uuid-gen

<p align="center">
  <img src="docs/screenshot.png" width="48%"/>
  <img src="docs/screenshot-2.png" width="48%"/>
</p>

Small thing for generating UUIDs in the browser. Two versions: v4 (random) and v7 (time-ordered). You can ask for up to 50 at a time, copy them one by one, or copy the whole list.

## v4 vs v7

A UUID is 128 bits no matter the version. The difference is what you put in those bits.

- **v4**: 122 random bits, 4 bits to mark the version, 2 bits for the variant. Two v4s generated back to back have no relationship to each other.
- **v7**: the first 48 bits are a Unix millisecond timestamp, then 74 random bits, then the same 6 fixed bits. Because the timestamp is at the high end, v7 ids sort by creation time when ordered as strings or as integers. That makes them nicer as primary keys, you get rough time order without an extra column.

Randomness comes from `crypto.getRandomValues`, no library involved.

## Running it

No build, no npm. Open the file.

```
git clone https://github.com/secanakbulut/uuid-gen.git
cd uuid-gen
open index.html
```

## Files

- `index.html` markup
- `style.css` styling
- `script.js` v4 and v7 generation, copy logic

## License

PolyForm Noncommercial 1.0.0. Fine for personal use and learning, not for commercial work.
