(function () {
  var key = "count";
  var output = document.getElementById("count");
  var button = document.getElementById("increment");

  function render(value) {
    output.textContent = String(value);
  }

  browser.storage.local.get(key).then(function (stored) {
    render(typeof stored[key] === "number" ? stored[key] : 0);
  });

  button.addEventListener("click", function () {
    browser.storage.local.get(key).then(function (stored) {
      var next = (typeof stored[key] === "number" ? stored[key] : 0) + 1;
      var update = {};
      update[key] = next;
      render(next);
      return browser.storage.local.set(update);
    });
  });
})();
