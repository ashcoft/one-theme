(function () {
  "use strict";

  var form = document.getElementById("webmin_search_form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
    });
  }

  var toggle = document.getElementById("preview-toggle-dark");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var html = document.documentElement;
      var next = html.getAttribute("data-bgs") === "nightRider" ? "gainsboro" : "nightRider";
      html.setAttribute("data-bgs", next);
    });
  }

  var subLinks = document.querySelectorAll("#sidebar li.has-sub > a[data-has-sub-link]");
  Array.prototype.forEach.call(subLinks, function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var li = a.parentElement;
      var sub = li.querySelector("ul.sub");
      if (!sub) return;
      var isOpen = sub.style.display !== "none";
      sub.style.display = isOpen ? "none" : "block";
      li.classList.toggle("active", !isOpen);
    });
  });
})();
