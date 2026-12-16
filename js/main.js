(() => {
  "use strict";
  const ingredients = window.FOODWISE_INGREDIENTS || [];
  const $ = (selector, root = document) => root.querySelector(selector);
  const currentFile = window.location.pathname.split("/").pop() || "index.html";

  // Saved / Reading Bag State
  const BAG_KEY = "foodwise_saved_bag";
  const getSaved = () => {
    try { return JSON.parse(localStorage.getItem(BAG_KEY) || "[]"); }
    catch { return []; }
  };
  const toggleSaved = slug => {
    const list = getSaved();
    const next = list.includes(slug) ? list.filter(s => s !== slug) : [...list, slug];
    localStorage.setItem(BAG_KEY, JSON.stringify(next));
    syncBagUI();
  };

  const header = `
  <nav class="navbar navbar-expand-lg site-navbar">
    <div class="container">
      <a class="navbar-brand" href="index.html">
        <span class="brand-mark"><i class="bi bi-bag-heart-fill"></i></span>
        <span>food<span class="brand-accent">wise</span></span>
      </a>
      <div class="d-flex align-items-center gap-2 order-lg-3">
        <button type="button" class="bag-pill-btn" id="open-bag-btn" aria-label="Open saved guides">
          <i class="bi bi-bookmark-heart"></i>
          <span>Saved</span>
          <span class="badge rounded-pill bg-dark" id="bag-count">0</span>
        </button>
        <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
      </div>
      <div class="collapse navbar-collapse order-lg-2" id="mainNav">
        <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-1">
          <li class="nav-item"><a class="nav-link ${currentFile === "index.html" ? "active" : ""}" href="index.html">Home</a></li>
          <li class="nav-item"><a class="nav-link ${["ingredients.html", "ingredient.html"].includes(currentFile) ? "active" : ""}" href="ingredients.html">Catalog</a></li>
          <li class="nav-item"><a class="nav-link ${currentFile === "about.html" ? "active" : ""}" href="about.html">About</a></li>
          <li class="nav-item"><a class="nav-link ${currentFile === "contact.html" ? "active" : ""}" href="contact.html">Contact</a></li>
        </ul>
      </div>
    </div>
  </nav>`;

  const footer = `
  <footer class="site-footer">
    <div class="container">
      <div class="row g-4 pb-5">
        <div class="col-lg-5">
          <a class="footer-brand" href="index.html"><i class="bi bi-bag-heart-fill"></i> food<span>wise</span></a>
          <p class="footer-about mt-3">Mobile-friendly guides to everyday ingredients — nutrition, balanced benefits, and clear safety notes.</p>
        </div>
        <div class="col-6 col-lg-2">
          <h6>Catalog</h6>
          <a href="ingredients.html">All ingredients</a>
          <a href="about.html">Our approach</a>
        </div>
        <div class="col-6 col-lg-2">
          <h6>Support</h6>
          <a href="contact.html">Contact us</a>
          <a href="disclaimer.html">Health disclaimer</a>
        </div>
        <div class="col-lg-3">
          <h6>Editorial Note</h6>
          <p class="footer-small">Clear language · Evidence-informed context · No miracle claims.</p>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© <span id="year"></span> FoodWise. All rights reserved.</span>
        <span>Educational reference only</span>
      </div>
    </div>
  </footer>
  <div class="offcanvas offcanvas-end" tabindex="-1" id="savedBagDrawer" aria-labelledby="savedBagLabel">
    <div class="offcanvas-header border-bottom">
      <h5 class="offcanvas-title fw-bold" id="savedBagLabel">Saved Ingredient Guides</h5>
      <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
    </div>
    <div class="offcanvas-body" id="saved-bag-body"></div>
  </div>`;

  const headerSlot = $("#site-header"), footerSlot = $("#site-footer");
  if (headerSlot) headerSlot.innerHTML = header;
  if (footerSlot) footerSlot.innerHTML = footer;
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const card = item => {
    const isSaved = getSaved().includes(item.slug);
    const badge = item.nutrition?.[0] ? `${item.nutrition[0][1]}` : item.category;
    return `
    <div class="col-6 col-lg-3">
      <div class="ingredient-card">
        <div class="ingredient-card-image">
          <a href="ingredient.html?slug=${encodeURIComponent(item.slug)}">
            <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" loading="lazy">
          </a>
          <span class="card-category">${escapeHTML(item.category)}</span>
          <button type="button" class="card-action-icon ${isSaved ? "saved" : ""}" data-save-slug="${escapeHTML(item.slug)}" title="${isSaved ? "Remove saved guide" : "Save guide"}">
            <i class="bi ${isSaved ? "bi-bookmark-check-fill" : "bi-bookmark-plus"}"></i>
          </button>
        </div>
        <a class="ingredient-card-body" href="ingredient.html?slug=${encodeURIComponent(item.slug)}">
          <h3>${escapeHTML(item.name)}</h3>
          <p>${escapeHTML(item.tagline)}</p>
          <div class="card-footer-row">
            <span class="card-tag">${escapeHTML(badge)}</span>
            <span class="card-read">Guide <i class="bi bi-arrow-right-short"></i></span>
          </div>
        </a>
      </div>
    </div>`;
  };

  const featured = $("#featured-ingredients");
  if (featured) featured.innerHTML = ingredients.slice(0, 4).map(card).join("");

  // Live Search Autocomplete
  const heroSearch = $("#hero-search");
  const heroInput = $("#hero-search-input");
  const heroDropdown = $("#hero-search-dropdown");
  if (heroSearch && heroInput && heroDropdown) {
    heroInput.addEventListener("input", () => {
      const q = heroInput.value.trim().toLowerCase();
      if (!q) {
        heroDropdown.classList.remove("show");
        return;
      }
      const matches = ingredients.filter(i => `${i.name} ${i.category} ${i.tagline}`.toLowerCase().includes(q)).slice(0, 5);
      heroDropdown.innerHTML = matches.length
        ? matches.map(m => `<a class="search-dropdown-item" href="ingredient.html?slug=${encodeURIComponent(m.slug)}"><strong>${escapeHTML(m.name)}</strong><small>${escapeHTML(m.category)}</small></a>`).join("")
        : `<div class="search-dropdown-item text-muted small">Press Enter to view all matching items</div>`;
      heroDropdown.classList.add("show");
    });

    document.addEventListener("click", e => {
      if (!heroSearch.contains(e.target)) heroDropdown.classList.remove("show");
    });

    heroSearch.addEventListener("submit", event => {
      event.preventDefault();
      const query = heroInput.value.trim();
      const match = ingredients.find(item => item.name.toLowerCase() === query.toLowerCase());
      if (match) location.href = `ingredient.html?slug=${encodeURIComponent(match.slug)}`;
      else location.href = `ingredients.html?q=${encodeURIComponent(query)}`;
    });
  }

  // Catalog Filtering & Sorting
  const libraryGrid = $("#all-ingredients");
  if (libraryGrid) {
    const searchInput = $("#library-search");
    const categorySelect = $("#category-filter");
    const sortSelect = $("#sort-filter");
    const categories = [...new Set(ingredients.map(item => item.category))].sort();
    categories.forEach(category => categorySelect.insertAdjacentHTML("beforeend", `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`));

    const params = new URLSearchParams(location.search);
    if (params.has("category")) categorySelect.value = params.get("category");
    if (params.has("q")) searchInput.value = params.get("q");

    const render = () => {
      const query = searchInput.value.trim().toLowerCase();
      const category = categorySelect.value;
      const sort = sortSelect ? sortSelect.value : "featured";

      let filtered = ingredients.filter(item =>
        (category === "All" || item.category === category) &&
        `${item.name} ${item.tagline} ${item.category}`.toLowerCase().includes(query)
      );
      if (sort === "az") filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
      if (sort === "category") filtered = [...filtered].sort((a, b) => a.category.localeCompare(b.category));

      libraryGrid.innerHTML = filtered.map(card).join("");
      $("#results-count").textContent = `${filtered.length} ${filtered.length === 1 ? "item" : "items"}`;
      $("#no-results").classList.toggle("d-none", filtered.length > 0);
    };

    searchInput.addEventListener("input", render);
    categorySelect.addEventListener("change", render);
    if (sortSelect) sortSelect.addEventListener("change", render);
    render();
  }

  // Ingredient Detail View
  const detail = $("#ingredient-detail");
  if (detail) {
    const slug = new URLSearchParams(location.search).get("slug") || ingredients[0]?.slug;
    const item = ingredients.find(entry => entry.slug === slug);
    if (!item) {
      detail.innerHTML = `<section class="section-space"><div class="container text-center"><h1 class="section-title">Ingredient not found</h1><p class="muted-text mt-2">This guide isn't in the current catalog.</p><a class="btn btn-dark-pill mt-3" href="ingredients.html">Browse catalog</a></div></section>`;
    } else {
      document.title = `${item.name} — FoodWise`;
      const isSaved = getSaved().includes(item.slug);
      const list = (items, type) => items.map(([title, body]) => `
        <div class="detail-point ${type}">
          <span class="point-icon"><i class="bi ${type === "benefit" ? "bi-check2" : "bi-exclamation-lg"}"></i></span>
          <div><h3>${escapeHTML(title)}</h3><p>${escapeHTML(body)}</p></div>
        </div>`).join("");

      detail.innerHTML = `
      <section class="detail-hero">
        <div class="container">
          <div class="breadcrumb-line">
            <a href="index.html">Home</a> <i class="bi bi-chevron-right"></i>
            <a href="ingredients.html">Catalog</a> <i class="bi bi-chevron-right"></i>
            <span>${escapeHTML(item.name)}</span>
          </div>
          <div class="row align-items-center g-4 mt-2">
            <div class="col-lg-6">
              <span class="eyebrow">${escapeHTML(item.category)}</span>
              <h1 class="detail-title mt-3">${escapeHTML(item.name)}</h1>
              <p class="detail-tagline mt-2">${escapeHTML(item.tagline)}</p>
              <p class="detail-intro mt-3">${escapeHTML(item.intro)}</p>
              <div class="d-flex flex-wrap gap-2 mt-4">
                <button type="button" class="btn ${isSaved ? "btn-crimson" : "btn-outline-pill"}" data-save-slug="${escapeHTML(item.slug)}">
                  <i class="bi ${isSaved ? "bi-bookmark-check-fill" : "bi-bookmark-plus"}"></i>
                  <span>${isSaved ? "Saved in Bag" : "Save Guide"}</span>
                </button>
                <a href="ingredients.html" class="btn btn-dark-pill">All Ingredients</a>
              </div>
            </div>
            <div class="col-lg-6">
              <div class="detail-image"><img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}"></div>
            </div>
          </div>
        </div>
      </section>
      <section class="section-space">
        <div class="container">
          <div class="row g-4">
            <div class="col-lg-8">
              <div class="detail-section">
                <span class="eyebrow">Benefits</span>
                <h2 class="section-title mt-2">Potential benefits</h2>
                <p class="muted-text small">Balanced context without overstated health claims.</p>
                ${list(item.benefits, "benefit")}
              </div>
              <div class="detail-section">
                <span class="eyebrow">Precautions</span>
                <h2 class="section-title mt-2">Risks & cautions</h2>
                <p class="muted-text small">Interactions, supplement differences, and groups needing extra care.</p>
                ${list(item.risks, "risk")}
              </div>
              <div class="detail-section">
                <span class="eyebrow">Everyday Use</span>
                <h2 class="section-title mt-2">How to enjoy ${escapeHTML(item.name.toLowerCase())}</h2>
                <p class="mb-0 text-secondary">${escapeHTML(item.how)}</p>
              </div>
              <div class="evidence-box">
                <div class="evidence-icon"><i class="bi bi-microscope"></i></div>
                <div>
                  <h3>What the evidence says</h3>
                  <p>${escapeHTML(item.evidence)}</p>
                  <small>${escapeHTML(item.sourceNote)}</small>
                </div>
              </div>
              <div class="disclaimer-inline">
                <i class="bi bi-info-circle-fill"></i>
                <p>Educational information only, not medical advice. Speak with a qualified healthcare professional about personal health or medications. <a href="disclaimer.html">Health disclaimer</a></p>
              </div>
            </div>
            <div class="col-lg-4">
              <div class="nutrition-card">
                <span class="eyebrow">Snapshot</span>
                <h3>Nutrition profile</h3>
                <p class="small muted-text">Approximate reference values; varies by serving.</p>
                ${item.nutrition.map(([label, value]) => `<div class="nutrition-row"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`).join("")}
                <small class="muted-text d-block mt-3">Illustrative starter values. Verify with a food-composition database prior to publication.</small>
              </div>
              <div class="sidebar-note mt-4">
                <i class="bi bi-sparkles text-danger"></i>
                <strong>Big picture matters</strong>
                <p>Your overall eating pattern matters far more than any single ingredient.</p>
                <a href="ingredients.html">Explore more ingredients <i class="bi bi-arrow-right"></i></a>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section class="related-section">
        <div class="container">
          <div class="section-heading">
            <div><span class="eyebrow">More Picks</span><h2 class="section-title mt-2">Similar & related guides</h2></div>
            <a href="ingredients.html" class="text-link">View all <i class="bi bi-arrow-right"></i></a>
          </div>
          <div class="row g-3">${ingredients.filter(entry => entry.slug !== item.slug).slice(0, 4).map(card).join("")}</div>
        </div>
      </section>`;
    }
  }

  // Saved Bag Drawer Logic
  function syncBagUI() {
    const savedSlugs = getSaved();
    const countEl = $("#bag-count");
    if (countEl) countEl.textContent = savedSlugs.length;

    document.querySelectorAll("[data-save-slug]").forEach(btn => {
      const slug = btn.getAttribute("data-save-slug");
      const active = savedSlugs.includes(slug);
      btn.classList.toggle("saved", active);
      if (btn.classList.contains("card-action-icon")) {
        btn.innerHTML = `<i class="bi ${active ? "bi-bookmark-check-fill" : "bi-bookmark-plus"}"></i>`;
      } else {
        const icon = btn.querySelector("i");
        const label = btn.querySelector("span");
        if (icon) icon.className = `bi ${active ? "bi-bookmark-check-fill" : "bi-bookmark-plus"}`;
        if (label) label.textContent = active ? "Saved in Bag" : "Save Guide";
      }
    });

    const bagBody = $("#saved-bag-body");
    if (bagBody) {
      const savedItems = savedSlugs.map(s => ingredients.find(i => i.slug === s)).filter(Boolean);
      if (!savedItems.length) {
        bagBody.innerHTML = `<div class="text-center py-5 text-muted"><i class="bi bi-bookmark fs-2 d-block mb-2"></i>No guides saved yet. Tap the bookmark icon on any ingredient.</div>`;
      } else {
        bagBody.innerHTML = savedItems.map(item => `
          <div class="d-flex align-items-center justify-content-between gap-3 py-3 border-bottom">
            <a href="ingredient.html?slug=${encodeURIComponent(item.slug)}" class="d-flex align-items-center gap-3 flex-grow-1">
              <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" style="width:52px;height:52px;object-fit:cover;border-radius:10px;">
              <div>
                <div class="fw-bold">${escapeHTML(item.name)}</div>
                <div class="small text-muted">${escapeHTML(item.category)}</div>
              </div>
            </a>
            <button type="button" class="btn btn-sm btn-outline-pill" data-save-slug="${escapeHTML(item.slug)}"><i class="bi bi-trash3"></i></button>
          </div>`).join("");
      }
    }
  }

  document.addEventListener("click", e => {
    const btn = e.target.closest("[data-save-slug]");
    if (!btn) return;
    e.preventDefault();
    toggleSaved(btn.getAttribute("data-save-slug"));
  });

  const openBagBtn = $("#open-bag-btn");
  if (openBagBtn) {
    openBagBtn.addEventListener("click", () => {
      syncBagUI();
      if (window.bootstrap) new window.bootstrap.Offcanvas($("#savedBagDrawer")).show();
    });
  }
  syncBagUI();

  // Newsletter & Contact Forms
  const newsletter = $("#newsletter-form");
  if (newsletter) newsletter.addEventListener("submit", event => {
    event.preventDefault();
    $("#newsletter-message").textContent = "Thanks! Newsletter signup is a demo until connected to an email service.";
    newsletter.reset();
  });

  const contact = $("#contact-form");
  if (contact) contact.addEventListener("submit", event => {
    event.preventDefault();
    const name = $("#contact-name").value, email = $("#contact-email").value, subject = $("#contact-subject").value, message = $("#contact-message").value;
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    $("#contact-message-status").textContent = "Opening your email client with a prepared message.";
    location.href = `mailto:hello@yourdomain.com?subject=${encodeURIComponent("FoodWise: " + subject)}&body=${body}`;
  });
})();
