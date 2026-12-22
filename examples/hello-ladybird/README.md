# Hello Ladybird

Reference extension for the Ladybird Addons scanner and gate tests. It stores a counter with `browser.storage.local` and shows it in a popup.

Do not install it as a daily extension. It exists so contributors can run the scanner and see a clean report:

```
node scanner/scan.mjs --input examples/hello-ladybird --format terminal
```
