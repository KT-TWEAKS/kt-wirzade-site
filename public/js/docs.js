/* KT WIRZADE Docs públicos — interações */
(function () {
  "use strict";

  // Página ativa no sidebar (via <body data-page="...">)
  var page = document.body.getAttribute("data-page") || "";
  document.querySelectorAll(".nav-link").forEach(function (a) {
    if (a.getAttribute("data-nav") === page) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    }
  });

  // Toggle sidebar mobile
  var toggle = document.querySelector(".menu-toggle");
  var sidebar = document.querySelector(".sidebar");
  if (toggle && sidebar) {
    function setSidebarOpen(open) {
      sidebar.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Fechar menu da documentação" : "Abrir menu da documentação");
    }
    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      setSidebarOpen(!sidebar.classList.contains("open"));
    });
    document.addEventListener("click", function (e) {
      if (
        sidebar.classList.contains("open") &&
        !sidebar.contains(e.target) &&
        !toggle.contains(e.target)
      ) {
        setSidebarOpen(false);
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && sidebar.classList.contains("open")) {
        setSidebarOpen(false);
        toggle.focus();
      }
    });
  }

  // Copiar blocos de código
  document.querySelectorAll(".copy-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var block = btn.closest(".code-block");
      var pre = block && block.querySelector("pre");
      if (!pre) return;
      var text = pre.textContent || "";
      function done() {
        var old = btn.innerHTML;
        btn.textContent = 'Copiado';
        setTimeout(function () { btn.innerHTML = old; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {});
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });

  // Tabs do fluxo público APBX → KT WIRZADE
  var flowTabs = document.querySelectorAll("[data-flow-tab]");
  var flowTabPanels = document.querySelectorAll("[data-flow-panel]");
  if (flowTabs.length && flowTabPanels.length) {
    function activateFlowTab(index, moveFocus) {
      var next = Math.max(0, Math.min(index, flowTabs.length - 1));
      flowTabs.forEach(function (tab, tabIndex) {
        var active = tabIndex === next;
        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
        tab.setAttribute("tabindex", active ? "0" : "-1");
      });
      flowTabPanels.forEach(function (panel, panelIndex) {
        panel.hidden = panelIndex !== next;
      });
      if (moveFocus) flowTabs[next].focus();
    }
    flowTabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () { activateFlowTab(index, false); });
      tab.addEventListener("keydown", function (event) {
        var next = index;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") next += 1;
        if (event.key === "ArrowLeft" || event.key === "ArrowUp") next -= 1;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = flowTabs.length - 1;
        if (next !== index) {
          event.preventDefault();
          activateFlowTab(next < 0 ? flowTabs.length - 1 : next >= flowTabs.length ? 0 : next, true);
        }
      });
    });
    activateFlowTab(0, false);
  }

  // Busca instantânea na FAQ
  var faqSearch = document.querySelector("[data-faq-search]");
  var faqItems = document.querySelectorAll("[data-faq-item]");
  var faqCount = document.getElementById("faq-count");
  var faqEmpty = document.querySelector("[data-faq-empty]");
  if (faqSearch && faqItems.length) {
    function filterFaq() {
      var query = (faqSearch.value || "").trim().toLowerCase();
      var visible = 0;
      faqItems.forEach(function (item) {
        var matches = !query || (item.textContent || "").toLowerCase().indexOf(query) !== -1;
        item.hidden = !matches;
        if (matches) visible += 1;
      });
      if (faqCount) faqCount.textContent = visible + (visible === 1 ? " pergunta visível" : " perguntas visíveis");
      if (faqEmpty) faqEmpty.hidden = visible !== 0;
    }
    faqSearch.addEventListener("input", filterFaq);
    filterFaq();
  }

  // Reveal suave nos headings
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.style.opacity = "1";
          en.target.style.transform = "none";
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll(".content h2, .callout, .doc-card, .step-item").forEach(function (el) {
      el.style.opacity = "0";
      el.style.transform = "translateY(14px)";
      el.style.transition = "opacity .5s ease, transform .5s ease";
      io.observe(el);
    });
  }
})();
