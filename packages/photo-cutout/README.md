# Photo Cutout

Cuts an object out of a photo with a dark or starry background, in the browser. No AI service and no upload. APSIS uses it to lift ships out of their in-space photos.

```html
<script src="photo-cutout.js"></script>
<script>
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => document.body.append(cutShip(img).c);
  img.src = 'ship.jpg';
</script>
```

`cutShip(img, width)` returns `{ c, box, edge }`: the canvas with a transparent background, the bounds of the object and its edge.

It needs clear contrast between object and background. Photos from another site need CORS enabled. Comments in the source are in Italian.
