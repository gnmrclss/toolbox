# Motion Kit

Small animation library for interfaces that should feel alive. One file, no dependencies, about 6 KB. It uses the Web Animations API and respects `prefers-reduced-motion`.

[Try the demo](https://gnmrclss.github.io/toolbox/packages/motion-kit/demo.html)

```html
<script src="motion-kit.js"></script>
<script>
  Mo.enter('.card', { y: 10 });
  Mo.count(document.querySelector('#total'), 12800);
</script>
```

| Call | What it does |
|---|---|
| `Mo.to(els, frames, opts)` | Animates to a state with real springs. A new call takes over from where the element is |
| `Mo.enter(els, opts)` | Group entrance, at most 8 elements |
| `Mo.count(el, value, format, ms)` | Rolls a number from its last value |
| `Mo.decode(el, text, ms)` | Scrambled letters that resolve into the text |
| `Mo.materialize(box, ghost, real, ms)` | Outline first, then the real object behind a light beam |
| `Mo.parallax(box, layers)` | Layers follow the pointer |
| `Mo.flip(els, change)` | Moves elements smoothly to their new place |
| `Mo.spring(opts)` | Returns a CSS `linear()` curve and its duration |

Comments in the source are in Italian.
