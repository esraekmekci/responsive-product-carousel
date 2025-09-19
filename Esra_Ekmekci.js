(() => {
  const PRODUCTS_URL = "https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json";
  const PRODUCTS_KEY = "case_products";
  const WISHLIST_KEY = "wishlist_products";
  const RATING_KEY = "product_ratings";

  const self = {};

  const init = async () => {
    if (window.location.origin !== "https://www.e-bebek.com" || window.location.pathname !== "/") {
      console.log("wrong page!");
      return;
    }
    const products = await self.loadProducts();
    self.buildHTML(products);
    self.buildCSS();
    self.setEvents();
  };

  self.loadProducts = async function () {
    try {
      const cached = localStorage.getItem(PRODUCTS_KEY);

      if (cached) {
        const data = JSON.parse(cached);
        console.log("fetched from local storage: ", data)
        return data;
      }

      const res = await fetch(PRODUCTS_URL);
      const data = await res.json();

      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(data));

      console.log("fetched from api: ", data)
      return data;
    } catch {
      console.log("cannot find products!")
      return [];
    }
  };

  const buildHTML = (products) => {
    // build container
    let container = document.querySelector(".case-container");
    if (!container) {
      const html = `
        <div class="case-container">
          <div class="pc-header">
            <h2 class="pc-title">Beğenebileceğinizi Düşündüklerimiz</h2>
          </div>
          <div class="pc-wrapper">
            <button class="pc-nav pc-prev"><i class="toys-icon toys-icon-arrow-left"></i></button>
            <div class="pc-list"></div>
            <button class="pc-nav pc-next"><i class="toys-icon toys-icon-arrow-right"></i></button>
          </div>
        </div>
      `;

      const section2A = document.querySelector(".Section2A");
      if (section2A) {
        section2A.insertAdjacentHTML("beforebegin", html);
      } else {
        document.body.insertAdjacentHTML("beforeend", html);
      }
      container = document.querySelector(".case-container");
    }

    // in case of any error
    if (!container) return;

    // add products
    const listEl = container.querySelector(".pc-list");

    listEl.innerHTML = "";

    (products ?? []).forEach((p) => {
      const img = p.img ?? "";
      const name = p.name ?? "";
      const brand = p.brand ?? "";
      const url = p.url ?? "#";
      const price = p.price ?? "";
      const originalPrice = p.original_price ?? "";

      const priceNum = Number(price);
      const originalNum = Number(originalPrice);
      const hasDiscount = !isNaN(priceNum) && !isNaN(originalNum) && priceNum < originalNum;
      const discountPct = hasDiscount ? Math.round(100 - (priceNum * 100) / originalNum) : 0;

      const priceHtml = hasDiscount
        ? `
            <div class="price-row">
              <div class="old-price"><span>${String(originalPrice).replace(".", ",")} TL</span></div>
              <div class="discount-badge"><span>%${discountPct}</span></div>
            </div>
            <div class="new-price"><strong>${formatPrice(priceNum)}</strong></div>
          `
        : `
            <div class="same-price">${formatPrice(priceNum)}</div>
          `;

      const productCardHtml = `
        <article class="product-card">
          <a class="product-link" href="${url}" target="_blank" rel="noopener">
            <figure class="product-image">
              <img src="${img}" alt="${name}" loading="lazy" />
            </figure>
            <div class="product-content">
              <h2 class="product-title"><b>${brand} - </b><span class="description plist-desc">${name}</span></h2>
              <div class="product-stars" data-id="${p.id || ""}">
                <span class="star cx-icon fas fa-star ng-star-inserted" data-value="1"></span>
                <span class="star cx-icon fas fa-star ng-star-inserted" data-value="2"></span>
                <span class="star cx-icon fas fa-star ng-star-inserted" data-value="3"></span>
                <span class="star cx-icon fas fa-star ng-star-inserted" data-value="4"></span>
                <span class="star cx-icon fas fa-star ng-star-inserted" data-value="5"></span>
                <span style="color: #a2b1bc;">(0)</span>
              </div>
              <div class="product-price">${priceHtml}</div>
            </div>
          </a>
          <div class="heart-btn" data-id="${p.id || ""}">
            <i class="heart-icon"></i>
          </div>
          <button type="button" class="btn btn-add btn-add-circle">
            <div class="inner-btn">
                <i class="toys-icon toys-icon-plus-blue add-icon"></i>
                <i class="toys-icon toys-icon-plus-white add-icon hovered"></i>
            </div>
          </button>
        </article>
      `;
      listEl.insertAdjacentHTML("beforeend", productCardHtml);
    });

    document.querySelectorAll(".pc-wrapper").forEach(setCarouselNav);
  };

  const buildCSS = () => {
    const css = `
      .case-container{--gap:16px;--cols:5;max-width:100%;width:100%;padding:50px 15px;margin:auto}
      .case-container .btn.btn-add.btn-add-circle { position: absolute;right: 12px;bottom: 12px; }
      .pc-header{margin-bottom:16px}
      .pc-title{margin:0;font-size:24px;font-weight:500;color:#2b2f33;font-family:Quicksand-SemiBold;}
      .pc-wrapper{position:relative}
      .pc-nav{position:absolute;top:50%;transform:translateY(-50%);z-index:10;width:36px;height:36px;border-radius:50%;border:none;background:#fff;box-shadow:0 2px 9px rgba(0,0,0,.08),0 0 1px rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;cursor:pointer}
      .pc-prev{left:-65px}
      .pc-next{right:-65px}
      .pc-nav i{width:14px;color:#333}
      .pc-list{display:flex;gap:var(--gap);overflow-x:auto;padding:4px 2px 10px;scroll-snap-type:x mandatory;scroll-snap-stop: always;scrollbar-width:none;align-items:stretch;max-width:100%;box-sizing:border-box;}
      .pc-list::-webkit-scrollbar{display:none}
      .product-card{flex: 0 0 calc((100% - (var(--cols) - 1)*var(--gap)) / var(--cols));max-width:calc((100% - (var(--cols) - 1)*var(--gap)) / var(--cols));display:flex;flex-direction:column;border:1px solid #f2f5f7;border-radius:8px;background:#fff;overflow:hidden;position:relative;transition:all .2s ease;scroll-snap-align: start;min-width: 0;}
      .product-card:hover{border-color:#d0d7de;box-shadow:0 2px 6px rgba(0,0,0,.05)}
      .product-link{display:flex;flex-direction:column;color:inherit;text-decoration:none;height:100%}
      .product-image{position:relative;text-align:center;padding:12px 12px 0;display:flex;align-items:flex-end;justify-content:center;height:240px}
      .product-image img{max-width:100%;max-height:100%;object-fit:contain;display:block;border-radius:4px;margin:0 auto}
      .product-content{flex:1 1 auto;display:flex;flex-direction:column;padding:8px 10px 14px;box-sizing:border-box}
      .product-title{font-size:12px;color:#2b2f33;margin:0 0 10px;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;text-overflow:ellipsis;min-height:34px;white-space:normal;line-height:1.4;max-height: calc(1.4em * 2);flex: 0 0 auto;}
      .product-title b{font-weight:700}
      .product-price{flex: 0 0 auto;display:flex;flex-direction:column;align-items:flex-start;font-family:Quicksand-SemiBold;line-height:20px;justify-content: flex-start;margin-top:auto;padding-top:40px}
      .product-price .price-row{display:flex;align-items:center;gap:8px;margin-bottom:2px}
      .product-price .old-price{color:#a2b1bc;font-size:12px}
      .product-price .discount-badge{background:#00a365;color:#fff;font-size:12px;border-radius:16px;padding:0 6px;line-height:20px}
      .product-price .new-price{color:#00a365;font-size:20px}
      .product-price .same-price{color:#2b2f33;font-size:20px}
      .price-int{font-size:20px;line-height:1}
      .price-decimal{font-size:14px;line-height:1}
      :root{--heart-orange:#ff8a00;--heart-gray:#c8d0d6}
      .heart-btn{position:absolute;top:10px;right:10px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;cursor:pointer}
      .heart-icon{display:block;width:15px;height:15px;background:url(/assets/toys/svg/heart-outline.svg) no-repeat center/contain}
      .heart-btn:not(.active):hover .heart-icon{background:url(/assets/toys/svg/heart-orange-outline.svg) no-repeat center/contain}
      .heart-btn.active .heart-icon{background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ff8a00' stroke='%23ff8a00' stroke-width='1'><path d='M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z'/></svg>")}
      .product-stars{margin-bottom:8px;flex: 0 0 auto;}
      @media (max-width:1479.98px){ .case-container{--cols:4;} }
      @media (max-width:1279.98px){ .case-container{--cols:3;} }
      @media (max-width:991.98px){ .case-container{--cols:2;} }
      @media (max-width:767.98px){ .case-container{--cols:2;} }
      @media (max-width:575.98px){ .case-container{--cols:2; --gap:12px} .product-image{height:200px} }
      @media (max-width:420px){ .case-container{--cols:2; --gap:8px} .product-image{height:180px} .pc-title{font-size:20px} }
    `;
    if (!document.querySelector("style.carousel-style")) {
      const style = document.createElement("style");
      style.classList.add("carousel-style");
      style.innerHTML = css;
      document.head.appendChild(style);
    }
  };

  const setEvents = () => {
    const container = document.querySelector(".case-container");
    if (!container) return;

    const wl = new Set(getWishlist());
    container.querySelectorAll(".heart-btn").forEach((btn) => {
      const id = btn.getAttribute("data-id");
      if (id && wl.has(String(id))) btn.classList.add("active");
    });

    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".heart-btn");
      if (!btn) return;
      const id = String(btn.getAttribute("data-id") || "");
      if (!id) return;
      let list = new Set(getWishlist());
      if (list.has(id)) {
        list.delete(id);
        btn.classList.remove("active");
      } else {
        list.add(id);
        btn.classList.add("active");
      }
      saveWishlist([...list]);
    });

    const ratings = getRatings();

    container.querySelectorAll(".product-stars").forEach(starsEl => {
      const pid = starsEl.getAttribute("data-id");
      const current = ratings[pid] || 0;
      updateStars(starsEl, current);  
      starsEl.addEventListener("click", e => {
        const star = e.target.closest(".star");
        if (!star) return;
        e.preventDefault();
        e.stopPropagation();
        const val = Number(star.getAttribute("data-value"));
        ratings[pid] = val;
        saveRatings(ratings);
        updateStars(starsEl, val);
      });
    });
  };

  // because int part's font size is 20px, decimal part's is 14px in original
  function formatPrice(num) {
    if (isNaN(num)) return "";
    const [intPart, decimalPart] = num.toFixed(2).split(".");
    return `<span class="price-int">${intPart}</span><span class="price-decimal">,${decimalPart} TL</span>`;
  }

  // wishlist helpers
  function getWishlist() {
    try { return JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]"); }
    catch { return []; }
  }

  function saveWishlist(arr) {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(arr));
  }

  // ratings helpers
  function getRatings(){
    try { return JSON.parse(localStorage.getItem(RATING_KEY) || "{}"); }
    catch { return {}; }
  }

  function saveRatings(obj){
    localStorage.setItem(RATING_KEY, JSON.stringify(obj));
  }

  function updateStars(starsEl, val) {
    starsEl.querySelectorAll(".star").forEach(star => {
        const v = Number(star.getAttribute("data-value"));
        if (v <= val) {
            star.classList.remove("far");
            star.classList.add("fas");
            star.style.color = "#ff8a00";
        } else {
            star.classList.remove("fas");
            star.classList.add("far");
            star.style.color = "#ffe8cc";
        }
    });
  }

  function setCarouselNav(wrapper) {
    const list = wrapper.querySelector(".pc-list");
    const prevBtn = wrapper.querySelector(".pc-prev");
    const nextBtn = wrapper.querySelector(".pc-next");

    //finding the pixel value for scrolling left/right by one product card (default 300px)
    const stepPx = () => {
        const cards = list.querySelectorAll(".product-card");
        if (cards.length >= 2) {
        const a = cards[0].getBoundingClientRect();
        const b = cards[1].getBoundingClientRect();
        return Math.round(b.left - a.left);
        }
        if (cards.length === 1) return Math.round(cards[0].getBoundingClientRect().width);
        return 300;
    };

    const snapToNearest = () => {
        const step = stepPx();
        const idx = Math.round(list.scrollLeft / step);
        const target = idx * step;
        list.scrollTo({ left: target, behavior: "instant" in list ? "instant" : "auto" });
    };

    const scrollByOne = (dir) => {
        list.scrollBy({ left: dir * stepPx(), behavior: "smooth" });
    };

    prevBtn.addEventListener("click", () => scrollByOne(-1));
    nextBtn.addEventListener("click", () => scrollByOne(1));

    let resizeTimer;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(snapToNearest, 120);
    });
  }

  self.buildHTML = buildHTML;
  self.buildCSS = buildCSS;
  self.setEvents = setEvents;

  init();
})();