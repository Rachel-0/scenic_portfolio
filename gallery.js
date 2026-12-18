(function () {
  const gallery = document.getElementById("gallery");
  if (!gallery) return;

  const items = Array.from(gallery.querySelectorAll(".g-item"));
  const filterBtns = document.querySelectorAll(".g-filter");
  const viewBtns = document.querySelectorAll(".g-view");

  const lb = document.getElementById("lightbox");
  const lbImg = lb.querySelector(".lb-img");
  const lbCaption = lb.querySelector(".lb-caption");
  const lbCount = lb.querySelector(".lb-count");
  const lbClose = lb.querySelector(".lb-close");

  let visible = items.slice();
  let current = 0;
  let lastFocus = null;

  /* ---- Make each photo clickable and keyboard-accessible ---- */
  items.forEach(function (item) {
    item.tabIndex = 0;
    item.setAttribute("role", "button");
    item.addEventListener("click", function () { openLightbox(item); });
    item.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

  /* ---- Category filters ---- */
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const cat = btn.dataset.filter;
      filterBtns.forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", b === btn);
      });
      items.forEach(function (item) {
        const show = cat === "all" || item.dataset.category === cat;
        item.classList.toggle("is-hidden", !show);
      });
      visible = items.filter(function (item) {
        return !item.classList.contains("is-hidden");
      });
    });
  });

  /* ---- Mosaic / Grid toggle ---- */
  viewBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      viewBtns.forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-pressed", b === btn);
      });
      gallery.dataset.view = btn.dataset.view;
    });
  });

  /* ---- Lightbox ---- */
  function openLightbox(item) {
    lastFocus = item;
    current = visible.indexOf(item);
    showCurrent();
    lb.hidden = false;
    requestAnimationFrame(function () { lb.classList.add("is-open"); });
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }

  function closeLightbox() {
    lb.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(function () {
      lb.hidden = true;
      lbImg.removeAttribute("src");
    }, 250);
    if (lastFocus) lastFocus.focus();
  }

  function showCurrent() {
    const img = visible[current].querySelector("img");
    lbImg.classList.remove("is-zoomed");
    // Use a larger version if one is given in data-full, otherwise the same file
    lbImg.src = img.dataset.full || img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = img.alt;
    lbCount.textContent = (current + 1) + " / " + visible.length;
    preload(current + 1);
    preload(current - 1);
  }

  function preload(i) {
    const n = visible.length;
    const img = visible[(i + n) % n].querySelector("img");
    new Image().src = img.dataset.full || img.src;
  }

  function step(dir) {
    current = (current + dir + visible.length) % visible.length;
    showCurrent();
  }

  lb.querySelector(".lb-prev").addEventListener("click", function () { step(-1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { step(1); });
  lbClose.addEventListener("click", closeLightbox);

  // Click the dark background to close
  lb.addEventListener("click", function (e) {
    if (e.target === lb || e.target.classList.contains("lb-stage")) closeLightbox();
  });

  // Click the photo to zoom in further on the spot you clicked
  lbImg.addEventListener("click", function (e) {
    if (!lbImg.classList.contains("is-zoomed")) {
      const rect = lbImg.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      lbImg.style.transformOrigin = x + "% " + y + "%";
    }
    lbImg.classList.toggle("is-zoomed");
  });

  // Keyboard: arrows to move, Esc to close
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });

  // Swipe left/right on phones
  let touchX = null;
  lb.addEventListener("touchstart", function (e) {
    touchX = e.touches[0].clientX;
  }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (touchX === null || lbImg.classList.contains("is-zoomed")) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    touchX = null;
  });
})();
