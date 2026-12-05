/* K-Hair Lab — tool logic. Runs entirely in the browser: no data leaves the page. */
(function () {
  "use strict";

  var KRW_PER_USD = 1400; /* planning rate; the page states this explicitly */
  var CUT_FEE = 45000;    /* women's layered cut, the line this salon adds when a cut is separate */

  function won(n) { return "\u20A9" + n.toLocaleString("en-US"); }
  function usd(n) { return "$" + Math.round(n / KRW_PER_USD).toLocaleString("en-US"); }

  /* ------------------------------------------------------------------ *
   * Korean Perm Finder
   * ------------------------------------------------------------------ */

  var RECS = [
    {
      when: function (a) { return a.history === "recent"; },
      tag: "Wait", caution: true,
      title: "Give your hair 8\u201312 weeks before the next perm",
      body: "Perming over a fresh perm doubles the chemical load, and the usual result is damage rather than more volume. Wait at least 8 weeks, ideally 12, and book a consultation first. A stylist who agrees to perm over it without looking at your hair is not doing you a favour.",
      time: "\u2014", lasts: "\u2014",
      price: "Consultation first",
      tip: "In the meantime, use a bond-building treatment weekly and keep heat tools off the most fragile sections."
    },
    {
      when: function (a) { return a.concern === "mens"; },
      tag: "Best match",
      title: "Men's down perm (\uC606\uBA38\uB9AC \uB2E4\uC6B4\uD38C)",
      body: "A down perm presses the side hair flat so it sits close to the head instead of springing out. It is a small, localised service, usually done together with a cut, and it takes well under an hour.",
      time: "40\u201360 min",
      lasts: "4\u20138 weeks",
      price: "\u20A960,000\u201380,000 with a cut (salon menu)",
      tip: "If your hair is fine, ask for a soft down perm. A strong solution makes fine hair look flat and greasy within days."
    },
    {
      when: function (a) { return a.history === "bleached"; },
      tag: "Caution", caution: true,
      title: "A setting perm only after a strand test",
      body: "Bleached hair takes the solution faster and can break mid-process. A responsible stylist will test a strand, dilute the solution, and may refuse a tight curl altogether. Expect a softer setting perm, or a cut-and-treatment plan instead.",
      time: "2\u20132.5 hours",
      lasts: "2\u20134 months",
      price: "\u20A9200,000\u2013260,000 plus treatment",
      tip: "Never book a same-day bleach-and-perm. Leave at least two weeks between chemical services."
    },
    {
      when: function (a) { return a.concern === "roots" && a.maintenance === "low"; },
      tag: "Best match",
      title: "Root volume perm (\uBFCC\uB9AC\uBCFC\uB968\uD38C)",
      body: "This lifts only the root section, wound in a zigzag pattern so the volume stays where the hair grows instead of falling flat by lunchtime. The rest of your hair is left alone, which is why it is the lowest-maintenance answer to a pressed-down crown.",
      time: "1.5 hours",
      lasts: "3\u20135 months",
      price: "\u20A9110,000 (salon menu)",
      tip: "Keep the root area dry and unbrushed for 48 hours. After that, lift it with your fingers rather than a comb."
    },
    {
      when: function (a) { return a.concern === "frizz"; },
      tag: "Best match",
      title: "Magic setting (\uB9E4\uC9C1\uC14B\uD305, C or S curl)",
      body: "This straightens the frizz through the lengths and puts a controlled C or S curl at the ends. It is the usual answer for puffy, curly hair that wants smoothness with some movement rather than a dead-straight finish. The design cut is inside the price.",
      time: "2 hours",
      lasts: "3\u20136 months",
      price: "\u20A9260,000, or \u20A9240,000 with Naver Pay or a review",
      tip: "Choose a C curl for a neat, inward end; an S curl for a softer, more romantic shape."
    },
    {
      when: function (a) { return a.concern === "overall" && a.thickness === "fine"; },
      tag: "Best match",
      title: "Volume magic (\uBCFC\uB968\uB9E4\uC9C1)",
      body: "Fine, straight hair that collapses needs volume at the root without heavy waves. Volume magic straightens the mid-lengths and lifts the root, so the shape stays airy instead of hanging.",
      time: "1.5 hours",
      lasts: "3\u20135 months",
      price: "\u20A9200,000, or \u20A9180,000 with Naver Pay or a review",
      tip: "Ask for a soft setting, not a strong one. Fine hair loses volume when the solution is too strong."
    },
    {
      when: function (a) { return a.concern === "overall" && a.thickness === "thick"; },
      tag: "Best match",
      title: "Digital / setting perm",
      body: "Thick, heavy hair can carry a real wave. A digital or setting perm gives it movement and takes weight off the sides, so it stops looking like a helmet by day three. The design cut is inside the price.",
      time: "1.5 hours",
      lasts: "4\u20136 months",
      price: "\u20A9200,000, or \u20A9180,000 with Naver Pay or a review",
      tip: "Ask for larger rods if you want a loose wave rather than tight curls."
    },
    {
      when: function (a) { return a.concern === "overall"; },
      tag: "Best match",
      title: "Volume magic or a setting perm",
      body: "For medium hair that lies flat, either volume magic (a straighter finish) or a setting perm (more wave) works. The choice is really about whether you want smooth volume or visible curl.",
      time: "1.5\u20132 hours",
      lasts: "3\u20135 months",
      price: "\u20A9200,000, or \u20A9180,000 with Naver Pay or a review",
      tip: "Bring two photos: one smooth-volume look and one wavy look. Your stylist can tell you which your hair will actually hold."
    },
    {
      when: function () { return true; },
      tag: "Best match",
      title: "Root volume perm",
      body: "For a localised root problem with low maintenance, a root volume perm is the most efficient choice. It lifts the crown without committing the rest of your hair to a curl.",
      time: "1.5 hours",
      lasts: "3\u20135 months",
      price: "\u20A9110,000 (salon menu)",
      tip: "Keep the root area dry for the first 48 hours."
    }
  ];

  var permForm = document.getElementById("perm-form");
  var permResult = document.getElementById("perm-result");

  function recommend(a) {
    for (var i = 0; i < RECS.length; i++) {
      if (RECS[i].when(a)) return RECS[i];
    }
    return RECS[RECS.length - 1];
  }

  if (permForm && permResult) {
    permForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var r = recommend({
        thickness: document.getElementById("thickness").value,
        history: document.getElementById("history").value,
        concern: document.getElementById("concern").value,
        maintenance: document.getElementById("maintenance").value
      });

      var html =
        '<span class="tag' + (r.caution ? " caution" : "") + '">' + r.tag + "</span>" +
        "<h4>" + r.title + "</h4>" +
        "<p>" + r.body + "</p>" +
        '<div class="facts">' +
          '<div class="fact"><b>Chair time</b><span>' + r.time + "</span></div>" +
          '<div class="fact"><b>Usually lasts</b><span>' + r.lasts + "</span></div>" +
        "</div>" +
        '<div class="fact"><b>Price guide</b><span>' + r.price + "</span></div>" +
        '<p class="note" style="margin-top:12px">' + r.tip + "</p>";

      permResult.innerHTML = html;
      permResult.classList.add("show");
      permResult.focus({ preventScroll: true });
    });
  }

  /* ------------------------------------------------------------------ *
   * Seoul Salon Price Estimator
   * Anchors: the 36-item booking menu of a Gongdeok, Mapo-gu salon
   * (checked 6 Dec 2026). list = price list; book = Naver Pay / review price.
   * len = fixed won steps by length (short, collarbone, below chest), or null.
   * ------------------------------------------------------------------ */

  var PERM_LEN = [0, 22000, 44000];
  var SIG_LEN  = [0, 22000, 66000];

  var SERVICES = {
    /* women's perms */
    rootvol:      { label: "Root volume perm",              ko: "\uBFCC\uB9AC\uBCFC\uB968\uD38C",       list: 110000, book: null,   time: "1.5 hours",   len: null,     cut: false },
    rootperm:     { label: "Root perm, syringe",            ko: "\uBFCC\uB9AC\uD38C (\uB9C1\uAC70\uD38C)", list: 99000,  book: 88000,  time: "30 min",      len: null,     cut: false },
    volmagic:     { label: "Women's volume magic",          ko: "\uC5EC\uC790 \uBCFC\uB968\uB9E4\uC9C1",  list: 200000, book: 180000, time: "1.5 hours",   len: PERM_LEN, cut: false },
    digital:      { label: "Digital / setting perm",        ko: "\uB514\uC9C0\uD138\u00B7\uC14B\uD305\uD38C", list: 200000, book: 180000, time: "1.5 hours", len: PERM_LEN, cut: true },
    magicset:     { label: "Magic setting (C / S curl)",    ko: "\uB9E4\uC9C1 \uC14B\uD305",             list: 260000, book: 240000, time: "2 hours",     len: PERM_LEN, cut: true },
    hippie:       { label: "Hippie perm",                   ko: "\uD790\uAE00\uD790\uAE00\uD788\uD53C\uD38C", list: 260000, book: 240000, time: "3.5 hours", len: PERM_LEN, cut: true },
    rootmagic:    { label: "Women's root magic",            ko: "\uC5EC\uC790 \uBFCC\uB9AC\uB9E4\uC9C1",  list: 170000, book: 150000, time: "1.5 hours",   len: null,     cut: false },
    shortperm:    { label: "Women's short-cut perm",        ko: "\uC5EC\uC790 \uC20F\uCEE4\uC77C\uBC18\uD38C", list: 160000, book: 140000, time: "1 hour",  len: null,     cut: true },
    sigmagicset:  { label: "Signature magic setting",       ko: "\uC218\uC18C\uCF00\uC5B4\uB9E4\uC9C1\uC14B\uD305", list: 400000, book: 350000, time: "4 hours", len: SIG_LEN, cut: false },
    sigperm:      { label: "Signature magic",               ko: "\uC218\uC18C\uCF00\uC5B4\uB9E4\uC9C1",  list: 350000, book: 300000, time: "3.5 hours",   len: SIG_LEN,  cut: false },

    /* men's perms — cut, down perm and clinic inside the price */
    ironwave:     { label: "Men's iron wave perm",          ko: "\uB0A8\uC790 \uC544\uC774\uB871\uC6E8\uC774\uBE0C\uD38C", list: 180000, book: 160000, time: "1.5 hours", len: null, cut: true },
    seethrough:   { label: "Men's see-through perm",        ko: "\uB0A8\uC790 \uC2DC\uC2A4\uB8E8\uD38C",  list: 180000, book: 160000, time: "1.5 hours",   len: null,     cut: true },
    loosehippie:  { label: "Loose hippie / shadow perm",    ko: "\uB8E8\uC988\uD788\uD53C\u00B7\uC270\uB3C4\uC6B0\uD38C", list: 160000, book: 140000, time: "1 hour", len: null, cut: true },
    garma:        { label: "Parting / baby perm + side down", ko: "\uAC00\uB974\uB9C8\u00B7\uBCA0\uC774\uBE44\uD38C", list: 130000, book: 110000, time: "1 hour", len: null, cut: true },

    /* colour — the line is already the length */
    colorjaw:     { label: "Colour, jaw-length bob",        ko: "\uB2E8\uBC1C \uC5FC\uC0C9",             list: 130000, book: null,   time: "1 hour",      len: null,     cut: false },
    colorshoulder:{ label: "Colour, shoulder",              ko: "\uC5B4\uAE68 \uC5FC\uC0C9",             list: 150000, book: null,   time: "1 hour",      len: null,     cut: false },
    colorchest:   { label: "Colour, chest",                 ko: "\uAC00\uC2B4 \uC5FC\uC0C9",             list: 170000, book: null,   time: "1 hour",      len: null,     cut: false },
    rootcolor:    { label: "Low-irritation root colour",    ko: "\uC800\uC790\uADF9 \uBFCC\uB9AC\uC5FC\uC0C9", list: 120000, book: 80000, time: "1 hour", len: null,     cut: false },

    /* cuts */
    cutdesign:    { label: "Design consultation cut",       ko: "\uB098\uB9CC\uC758 \uB514\uC790\uC778 \uCEE4\uD2B8", list: 56000, book: null, time: "1 hour", len: null, cut: true },
    cutwomen:     { label: "Women's layered cut",           ko: "\uC5EC\uC790 \uB808\uC774\uC5B4\uB4DC \uCEE4\uD2B8", list: 45000, book: null, time: "30 min", len: null, cut: true },
    cutdandy:     { label: "Men's dandy cut",               ko: "\uB0A8\uC790 \uB304\uB514\uCEE4\uD2B8",  list: 35000, book: null,   time: "30 min",      len: null,     cut: true },
    cutdown:      { label: "Men's cut + side down perm",    ko: "\uB0A8\uC790\uCEE4\uD2B8 + \uC606\uBA38\uB9AC \uB2E4\uC6B4\uD38C", list: 60000, book: null, time: "1 hour", len: null, cut: true },
    cutdownback:  { label: "Men's cut + side & back down",   ko: "\uB0A8\uC790\uCEE4\uD2B8 + \uC606\u00B7\uB4B7\uBA38\uB9AC \uB2E4\uC6B4\uD38C", list: 80000, book: null, time: "1 hour", len: null, cut: true }
  };

  var priceForm = document.getElementById("price-form");
  var priceResult = document.getElementById("price-result");
  var serviceEl = document.getElementById("service");
  var lengthEl = document.getElementById("length");
  var addcutEl = document.getElementById("addcut");
  var hintEl = document.getElementById("price-hint");

  function currentService() { return SERVICES[serviceEl.value]; }

  function syncForm() {
    var s = currentService();
    var lenApplies = !!s.len;

    lengthEl.disabled = !lenApplies;
    if (!lenApplies) lengthEl.value = "short";

    addcutEl.disabled = s.cut;
    if (s.cut) addcutEl.value = "no";

    if (hintEl) {
      hintEl.textContent = s.cut
        ? "The cut is inside this price — do not add one."
        : !lenApplies
          ? "No length step on this line, and the cut is quoted separately."
          : "The cut is not included. Add one, or book a design perm that includes it.";
    }
  }

  if (priceForm && priceResult) {
    if (serviceEl) {
      serviceEl.addEventListener("change", syncForm);
      syncForm();
    }

    priceForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var s = currentService();
      var lenKey = lengthEl.disabled ? "short" : lengthEl.value;
      var lenIdx = lenKey === "mid" ? 1 : lenKey === "long" ? 2 : 0;
      var lenStep = s.len ? s.len[lenIdx] : 0;
      var addCut = !addcutEl.disabled && addcutEl.value === "yes";
      var cutStep = addCut ? CUT_FEE : 0;

      var isChem = serviceEl.value.indexOf("cut") !== 0; /* perms and colour: clinic can be added */
      var total = s.list + lenStep + cutStep;
      var bookTotal = s.book ? s.book + lenStep + cutStep : null;

      var parts = [won(s.list)];
      if (lenStep) parts.push("+ " + won(lenStep) + " length");
      if (cutStep) parts.push("+ " + won(cutStep) + " cut");

      var html =
        '<span class="tag">Estimate</span>' +
        "<h4>" + s.label + "<br><span class=\"ko\" style=\"font-weight:600;color:#7a6f65\">" + s.ko + "</span></h4>" +
        '<div class="price">' + won(total) +
          " <small>\u2248 " + usd(total) + "</small></div>" +
        '<p class="note" style="margin:0 0 10px">' + parts.join(" ") + "</p>" +
        (bookTotal
          ? '<div class="fact"><b>With Naver Pay or a review</b><span>' + won(bookTotal) + " <small>\u2248 " + usd(bookTotal) + "</small></span></div>"
          : "") +
        '<div class="facts">' +
          '<div class="fact"><b>Length step</b><span>' +
            (s.len ? (lenStep ? "+" + won(lenStep) : "None") : "In the line") + "</span></div>" +
          '<div class="fact"><b>Cut</b><span>' +
            (s.cut ? "Included" : addCut ? "Added " + won(CUT_FEE) : "Not included") + "</span></div>" +
          '<div class="fact"><b>Usual chair time</b><span>' + s.time + "</span></div>" +
          (isChem
            ? '<div class="fact"><b>Repair clinic</b><span>Often added, from \u20A980,000</span></div>'
            : "") +
        "</div>" +
        '<p class="note"><strong>Base price, not a final quote.</strong> Length and the condition of your hair ' +
        "decide whether a length step and a repair clinic are added — on long, bleached or over-processed hair " +
        "both are usually necessary rather than optional. The stylist confirms the total after an in-person " +
        "diagnosis at the consultation, so it can differ from this figure in either direction. A booking through " +
        "Naver holds a \u20A910,000 deposit, deducted from the bill. USD at \u20A91,400 = $1.</p>";

      priceResult.innerHTML = html;
      priceResult.classList.add("show");
      priceResult.focus({ preventScroll: true });
    });
  }
})();
