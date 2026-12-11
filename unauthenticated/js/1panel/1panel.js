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

  function collectModules() {
    var seen = Object.create(null);
    var out = [];
    var links = document.querySelectorAll("#sidebar ul.navigation a[href]");
    Array.prototype.forEach.call(links, function (a) {
      var href = a.getAttribute("href") || "";
      if (!href || href === "#" || /^javascript:/i.test(href)) return;
      if (a.hasAttribute("data-has-sub-link")) return;
      var span = a.querySelector("span");
      var name = (span ? span.textContent : a.textContent || "").trim();
      if (!name) return;
      var iconEl = a.querySelector("i");
      var icon = "mdi-application-outline";
      if (iconEl) {
        var cls = iconEl.className || "";
        if (/fa-terminal/.test(cls)) icon = "mdi-console";
        else if (/fa-folder|file-manager/.test(cls)) icon = "mdi-folder-outline";
        else if (/fa-server/.test(cls)) icon = "mdi-server";
        else if (/fa-user|users/.test(cls)) icon = "mdi-account-group-outline";
        else if (/fa-cog|settings/.test(cls)) icon = "mdi-cog-outline";
        else if (/fa-database/.test(cls)) icon = "mdi-database-outline";
        else if (/fa-line-chart|area-chart/.test(cls)) icon = "mdi-chart-line";
        else if (/fa-network|globe/.test(cls)) icon = "mdi-earth";
        else if (/fa-shield|lock|key/.test(cls)) icon = "mdi-shield-lock-outline";
        else if (/fa-clock/.test(cls)) icon = "mdi-clock-outline";
        else if (/fa-hdd|disk/.test(cls)) icon = "mdi-harddisk";
        else if (/fa-update|cloud/.test(cls)) icon = "mdi-cloud-download-outline";
      }
      var key = href + "::" + name;
      if (seen[key]) return;
      seen[key] = 1;
      out.push({ name: name, href: href, icon: icon });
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
        }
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
          var q = this.query.trim().toLowerCase();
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
          if (v) this.refreshModules();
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
        vuetify.theme.global.name = isDark ? "at1pDark" : "at1pLight";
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
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */

  ready(function () {
    attachRipple();
    if (isLoginPage()) return;
    /* Let Authentic Theme finish its first paint before adding the dock. */
    setTimeout(mountDock, 350);
  });
})();
