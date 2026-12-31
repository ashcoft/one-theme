/*!
 * 1Panel Theme — Vue 3 + Vuetify 3 progressive enhancement
 *
 * Adds a floating "Quick Launch" command palette and a little motion polish
 * on top of the server-rendered Webmin/Usermin pages.
 *
 * The whole Vuetify application lives inside a Shadow DOM so that Vuetify's
 * global CSS reset can never leak into (and break) Authentic Theme's
 * Bootstrap 3 layout. Everything is optional: if Vue/Vuetify fail to load the
 * rest of the theme keeps working.
 *
 * Licensed under MIT.
 */
(function () {
  "use strict";

  if (window.__at1pInit) return;
  window.__at1pInit = true;

  var DOCK_ID = "at1p-dock";

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn, { once: true });
    } else {
      fn();
    }
  }

  function getWebprefix() {
    return document.documentElement.getAttribute("data-webprefix") || "";
  }

  function assetBase() {
    var prefix = getWebprefix();
    if (prefix && prefix.charAt(prefix.length - 1) === "/") prefix = prefix.slice(0, -1);
    return prefix + "/unauthenticated/";
  }

  function isLoginPage() {
    return /session_login|pam_login|password_change/.test(location.pathname) ||
      document.body.classList.contains("session_login");
  }

  /* ------------------------------------------------------------------ */
  /* Module catalogue, harvested from the rendered sidebar               */
  /* ------------------------------------------------------------------ */

  var ICON_RULES = [
  [/fa-terminal/, "mdi-console"],
  [/fa-folder|file-manager/, "mdi-folder-outline"],
  [/fa-server/, "mdi-server"],
  [/fa-user|users/, "mdi-account-group-outline"],
  [/fa-cog|settings/, "mdi-cog-outline"],
  [/fa-database/, "mdi-database-outline"],
  [/fa-line-chart|area-chart/, "mdi-chart-line"],
  [/fa-network|globe/, "mdi-earth"],
  [/fa-shield|lock|key/, "mdi-shield-lock-outline"],
  [/fa-clock/, "mdi-clock-outline"],
  [/fa-hdd|disk/, "mdi-harddisk"],
  [/fa-update|cloud/, "mdi-cloud-download-outline"]
];

function iconFor(el) {
  if (!el) return "mdi-file-document-outline";
  var cls = el.className || "";
  for (var i = 0; i < ICON_RULES.length; i++) {
    if (ICON_RULES[i][0].test(cls)) return ICON_RULES[i][1];
  }
  return "mdi-file-document-outline";
}

function moduleFromLink(a) {
  var href = a.getAttribute("href") || "";
  if (!href || href === "#" || /^javascript:/i.test(href)) return null;
  if (a.hasAttribute("data-has-sub-link")) return null;
  var span = a.querySelector("span");
  var name = (span ? span.textContent : a.textContent || "").trim();
  if (!name) return null;
  return { name: name, href: href, icon: iconFor(a.querySelector("i")) };
}

function collectModules() {
  var seen = Object.create(null);
  var out = [];
  var links = document.querySelectorAll("#sidebar ul.navigation a[href]");
  Array.prototype.forEach.call(links, function (a) {
    var mod = moduleFromLink(a);
    if (!mod) return;
    var key = mod.href + "::" + mod.name;
    if (seen[key]) return;
    seen[key] = 1;
    out.push(mod);
  });
  return out;
}

function navigateTo(href) {
    var target = null;
    var anchors = document.querySelectorAll("#sidebar ul.navigation a[href]");
    Array.prototype.forEach.call(anchors, function (a) {
      if (!target && a.getAttribute("href") === href) target = a;
    });
    if (target) {
      target.click();
    } else {
      window.location.href = href;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Quick Launch app (Shadow DOM isolated)                              */
  /* ------------------------------------------------------------------ */

  function mountDock() {
    if (!window.Vue || !window.Vuetify) {
      console.warn("[1panel] Vue/Vuetify not available, skipping Quick Launch.");
      return;
    }
    if (document.getElementById(DOCK_ID)) return;

    var Vue = window.Vue;
    var Vuetify = window.Vuetify;
    var base = assetBase();

    var host = document.createElement("div");
    host.id = DOCK_ID;
    host.style.cssText =
      "position:fixed;top:0;right:0;bottom:0;left:0;width:auto;height:auto;pointer-events:none;z-index:1000050;";
    document.body.appendChild(host);

    var shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML =
      '<link rel="stylesheet" href="' + base + 'css/1panel/vuetify.min.css">' +
      '<link rel="stylesheet" href="' + base + 'css/1panel/mdi.css">' +
      '<link rel="stylesheet" href="' + base + 'css/1panel/1panel.css">' +
      '<div id="at1p-app"></div>';

    var appEl = shadow.getElementById("at1p-app");

    var modules = collectModules();
    var dark = document.documentElement.getAttribute("data-bgs") === "nightRider";

    var vuetify = Vuetify.createVuetify({
      theme: {
        defaultTheme: dark ? "at1pDark" : "at1pLight",
        themes: {
          at1pLight: {
            dark: false,
            colors: {
              primary: "#005eeb",
              secondary: "#337eef",
              surface: "#ffffff",
              background: "#f4f4f4",
              success: "#16a34a",
              warning: "#f59e0b",
              error: "#dc2626",
              info: "#005eeb"
            }
          },
          at1pDark: {
            dark: true,
            colors: {
              primary: "#4c8ef1",
              secondary: "#337eef",
              surface: "#1f232b",
              background: "#16181d",
              success: "#22c55e",
              warning: "#fbbf24",
              error: "#f87171",
              info: "#4c8ef1"
            }
          }
        },
        stylesheetId: "at1p-vuetify-theme",
        unimportant: true,
        utilities: false
      },
      icons: { defaultSet: "mdi" }
    });

    var RECENT_KEY = "at1p.recent.v1";

    var app = Vue.createApp({
      data: function () {
        return {
          open: false,
          query: "",
          modules: modules,
          recents: [],
          clock: ""
        };
      },
      computed: {
        filtered: function () {
          var q = (this.query || "").trim().toLowerCase();
          if (!q) {
            var byHref = {};
            this.modules.forEach(function (m) { byHref[m.href] = m; });
            var rec = this.recents.map(function (h) { return byHref[h]; }).filter(Boolean);
            var rest = this.modules.filter(function (m) { return rec.indexOf(m) < 0; });
            return rec.concat(rest).slice(0, 12);
          }
          return this.modules.filter(function (m) {
            return m.name.toLowerCase().indexOf(q) !== -1 || m.href.toLowerCase().indexOf(q) !== -1;
          }).slice(0, 20);
        },
        quickActions: function () {
          return this.modules.slice(0, 6);
        }
      },
      methods: {
        go: function (m) {
          this.remember(m.href);
          this.open = false;
          navigateTo(m.href);
        },
        remember: function (href) {
          var r = this.recents.filter(function (h) { return h !== href; });
          r.unshift(href);
          this.recents = r.slice(0, 5);
          try { localStorage.setItem(RECENT_KEY, JSON.stringify(this.recents)); } catch (e) {}
        },
        tick: function () {
          var d = new Date();
          this.clock = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        },
        refreshModules: function () {
          var next = collectModules();
          if (next.length) this.modules = next;
        },
        onKey: function (e) {
          if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
            e.preventDefault();
            this.open = !this.open;
          }
          if (e.key === "Escape") this.open = false;
        },
        onDocumentPointer: function (e) {
          if (!this.open) return;
          var path = e.composedPath ? e.composedPath() : [];
          if (path.indexOf(host) === -1) this.open = false;
        }
      },
      watch: {
        open: function (v) {
          var self = this;
          if (v) {
            this._prevFocus = document.activeElement;
            this.refreshModules();
            Vue.nextTick(function () {
              var el = self.$refs.search;
              if (el && el.focus) el.focus({ preventScroll: true });
            });
          } else if (this._prevFocus && this._prevFocus.focus) {
            this._prevFocus.focus({ preventScroll: true });
            this._prevFocus = null;
          }
        }
      },
      mounted: function () {
        var self = this;
        try {
          this.recents = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]") || [];
        } catch (e) { this.recents = []; }
        this.tick();
        this._timer = setInterval(function () { self.tick(); }, 15000);
        window.addEventListener("keydown", this.onKey);
        document.addEventListener("pointerdown", this.onDocumentPointer, true);
      },
      beforeUnmount: function () {
        clearInterval(this._timer);
        window.removeEventListener("keydown", this.onKey);
        document.removeEventListener("pointerdown", this.onDocumentPointer, true);
      },
      template: [
        '<div class="at1p-dock-inner">',
        '  <transition name="at1p-menu">',
        '    <v-card v-if="open" class="at1p-panel" width="430" elevation="16" rounded="xl" role="dialog" aria-label="Quick Launch">',
        '      <div class="at1p-panel-head">',
        '        <div class="at1p-panel-title">',
        '          <span class="at1p-dot"></span>',
        '          <div>',
        '            <div class="at1p-h1">Quick Launch</div>',
        '            <div class="at1p-sub">Jump to any Webmin module</div>',
        '          </div>',
        '        </div>',
        '        <div class="at1p-clock">{{ clock }}</div>',
        '      </div>',
        '      <div class="at1p-search">',
        '        <v-text-field ref="search" v-model="query" density="comfortable" variant="solo-filled"',
        '          placeholder="Search modules…" aria-label="Search Webmin modules" prepend-inner-icon="mdi-magnify" hide-details clearable></v-text-field>',
        '      </div>',
        '      <div v-if="!query" class="at1p-quick">',
        '        <span class="at1p-quick-label">Quick actions</span>',
        '        <div class="at1p-chips">',
        '          <v-chip v-for="m in quickActions" :key="m.href" class="at1p-chip" size="small"',
        '            variant="tonal" color="primary" @click="go(m)">',
        '            <v-icon start size="16">{{ m.icon }}</v-icon>{{ m.name }}',
        '          </v-chip>',
        '        </div>',
        '      </div>',
        '      <v-list class="at1p-list" density="comfortable" nav>',
        '        <v-list-item v-for="(m, i) in filtered" :key="m.href + i" @click="go(m)"',
        '          :style="{ animationDelay: (i * 18) + \'ms\' }" class="at1p-item">',
        '          <template v-slot:prepend>',
        '            <v-avatar size="32" class="at1p-avatar"><v-icon size="18">{{ m.icon }}</v-icon></v-avatar>',
        '          </template>',
        '          <v-list-item-title>{{ m.name }}</v-list-item-title>',
        '          <v-list-item-subtitle>{{ m.href }}</v-list-item-subtitle>',
        '        </v-list-item>',
        '        <div v-if="!filtered.length" class="at1p-empty">No modules match “{{ query }}”.</div>',
        '      </v-list>',
        '      <div class="at1p-foot">',
        '        <span><kbd>Ctrl</kbd><kbd>⌘</kbd> + <kbd>K</kbd> to toggle</span>',
        '        <span class="at1p-brand">1Panel theme</span>',
        '      </div>',
        '    </v-card>',
        '  </transition>',
        '  <v-btn class="at1p-fab" color="primary" size="large" elevation="10" icon aria-label="Open Quick Launch" :aria-expanded="open ? \'true\' : \'false\'" @click="open = !open">',
        '    <v-icon size="24">mdi-view-dashboard-outline</v-icon>',
        '  </v-btn>',
        '</div>'
      ].join("")
    });

    app.use(vuetify);
    var vm = app.mount(appEl);

    /* Keep the catalogue fresh as Authentic Theme swaps sidebar content. */
    var timer = null;
    var sidebar = document.getElementById("sidebar");
    if (sidebar && window.MutationObserver) {
      var mo = new MutationObserver(function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          if (vm && vm.refreshModules) vm.refreshModules();
        }, 400);
      });
      mo.observe(sidebar, { childList: true, subtree: true });
    }

    /* Follow Authentic Theme's light/dark switch. */
    if (window.MutationObserver) {
      new MutationObserver(function () {
        var isDark = document.documentElement.getAttribute("data-bgs") === "nightRider";
        var name = isDark ? "at1pDark" : "at1pLight";
        if (vuetify.theme && typeof vuetify.theme.change === "function") {
          vuetify.theme.change(name);
        } else {
          vuetify.theme.global.name = name;
        }
      }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-bgs"] });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Ripple polish for native Bootstrap buttons                          */
  /* ------------------------------------------------------------------ */

  function attachRipple() {
    if (window.__at1pRipple) return;
    window.__at1pRipple = true;
    document.addEventListener("pointerdown", function (e) {
      var btn = e.target.closest && e.target.closest(".btn-primary, .btn-success, .btn-danger, .btn-warning");
      if (!btn) return;
      var rect = btn.getBoundingClientRect();
      btn.style.setProperty("--at1p-x", ((e.clientX - rect.left) / rect.width) * 100 + "%");
      btn.style.setProperty("--at1p-y", ((e.clientY - rect.top) / rect.height) * 100 + "%");
      btn.classList.remove("at1p-rippling");
      void btn.offsetWidth;
      btn.classList.add("at1p-rippling");
      setTimeout(function () { btn.classList.remove("at1p-rippling"); }, 600);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------ */
  /* Bulk-action fallback                                                */
  /* ------------------------------------------------------------------ */

  /*
   * Webmin renders bulk actions (tick rows, pick "Delete", press "Update
   * Servers") as a button[type=button] that the core theme submits through a
   * delegated click handler. When that handler does not run — another script
   * throwing first, or the button being re-rendered after a pjax update — the
   * button does nothing and the action silently never happens.
   *
   * Keep those forms usable, and ask before a destructive action.
   */
  function submitForm(form) {
    try {
      if (form.requestSubmit) form.requestSubmit();
      else form.submit();
    } catch (e) { /* nothing else we can do */ }
  }

  function isDeleteForm(form) {
    var action = form.querySelector('select[name="action"]');
    return !!action && action.value === "delete" &&
      form.querySelectorAll('input[name="d"]:checked').length > 0;
  }

  /*
   * Inline confirmation for destructive bulk actions. A modal would be hidden
   * by content blockers and window.confirm can be silenced by the browser, so
   * the prompt is part of the page itself.
   *
   * The bar is a singleton, so it remembers which form it is confirming
   * instead of closing over the first form it ever saw.
   */
  function showBulkConfirm(form) {
    var bar = document.getElementById("at1p-bulk-confirm");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "at1p-bulk-confirm";
      bar.style.cssText =
        "margin:10px 0;padding:10px 14px;border:1px solid #d9534f;" +
        "border-radius:6px;background:#fdf2f2;color:#1f2937;display:none;" +
        "gap:12px;align-items:center;flex-wrap:wrap";
      var text = document.createElement("span");
      text.textContent = "Delete the selected item(s)? This cannot be undone.";
      text.style.fontWeight = "600";
      var yes = document.createElement("button");
      yes.type = "button";
      yes.className = "btn btn-danger";
      yes.textContent = "Delete";
      var no = document.createElement("button");
      no.type = "button";
      no.className = "btn";
      no.textContent = "Cancel";
      no.addEventListener("click", function () {
        bar.style.display = "none";
        bar._at1pForm = null;
      });
      yes.addEventListener("click", function () {
        var target = bar._at1pForm;
        bar.style.display = "none";
        bar._at1pForm = null;
        /* A pjax swap can replace the form while the bar is open. */
        if (target && target.isConnected !== false) submitForm(target);
      });
      bar.appendChild(text);
      bar.appendChild(yes);
      bar.appendChild(no);
    }
    bar._at1pForm = form;
    if (bar.parentNode !== form.parentNode && form.parentNode) {
      form.parentNode.insertBefore(bar, form);
    }
    bar.style.display = "flex";
    if (bar.scrollIntoView) bar.scrollIntoView({ block: "center" });
  }

  function installBulkActionFallback() {
    document.addEventListener("click", function (event) {
      var button = event.target.closest &&
        event.target.closest('button.ui_form_end_submit[type="button"]');
      if (!button || button.disabled) return;
      var form = button.form || button.closest("form");
      if (!form || !form.querySelector('select[name="action"]')) return;

      /* Destructive actions always go through the inline bar. */
      if (isDeleteForm(form)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        showBulkConfirm(form);
        return;
      }

      /* Otherwise only step in when the core handler did not submit. */
      var submitted = false;
      form.addEventListener("submit", function () {
        submitted = true;
      }, { once: true });
      window.setTimeout(function () {
        if (submitted) return;
        /* Never let the timer submit a delete without confirmation. */
        if (isDeleteForm(form)) {
          showBulkConfirm(form);
          return;
        }
        submitForm(form);
      }, 60);
    }, true);
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */

  ready(function () {
    attachRipple();
    installBulkActionFallback();
    if (isLoginPage()) return;
    /* Let Authentic Theme finish its first paint before adding the dock. */
    setTimeout(mountDock, 350);
  });
})();

/* The File Manager extension binds its delete handler with
   $(container).on("click", "#removeDialog button._at_filemanager_delete_submit"),
   so #removeDialog must stay inside the container: moving it to <body> silently
   kills deletion. Instead bring the backdrop into the same stacking context and
   keep it below the dialog. */
(function waitForJQuery(tries) {
  if (!window.jQuery) {
    if (tries > 0) setTimeout(function () { waitForJQuery(tries - 1); }, 200);
    return;
  }
  var $ = window.jQuery;
  $(document).on("shown.bs.modal", ".modal", function () {
    if (!this.parentNode) return;
    this.style.zIndex = "2147483000";
    var backdrops = document.querySelectorAll(".modal-backdrop");
    for (var i = 0; i < backdrops.length; i++) {
      if (backdrops[i].parentNode !== this.parentNode) {
        this.parentNode.insertBefore(backdrops[i], this);
      }
      backdrops[i].style.zIndex = "2147482900";
    }
    /* The dialog renders at the top of the page container, so a scrolled page
       hides it. Bootstrap locks body scrolling, so bring it into view here. */
    var dialog = this.querySelector(".modal-dialog");
    if (dialog && dialog.scrollIntoView) dialog.scrollIntoView({ block: "center" });
  });
})(50);


/* File Manager: keep the toolbar (breadcrumb + actions) visible while the file
   list scrolls, the way a desktop file manager does. */
(function () {
  function build() {
    var body = document.querySelector('#content > .container-fluid[data-dcontainer] > .panel.panel-default > .panel-body');
    if (!body || body.querySelector('.fm-sticky-bar')) return;
    var crumb = body.querySelector('ol.breadcrumb');
    var actions = body.querySelector('div.btn-group.pull-right');
    if (!crumb || !actions) return;
    var bar = document.createElement('div');
    bar.className = 'fm-sticky-bar';
    body.insertBefore(bar, body.firstChild);
    bar.appendChild(crumb);
    bar.appendChild(actions);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
