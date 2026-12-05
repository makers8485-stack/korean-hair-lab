/* K-Hair Lab — tool logic. Runs entirely in the browser: no data leaves the page. */
(function () {
  "use strict";

  var KRW_PER_USD = 1400; /* planning rate; the page states this explicitly */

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
      title: "Root volume perm (\uBFC4\uB9AC\uBCFC\uB968\uD38C)",
      body: "This lifts only the root section, wound in a zigzag pattern so the volume stays where the hair grows instead of falling flat by lunchtime. The rest of your hair is left alone, which is why it is the lowest-maintenance answer to a pressed-down crown.",
      time: "1.5 hours",
      lasts: "3\u20135 months",
      price: "\u20A9110,000 (Mapo salon menu)",
      tip: "Keep the root area dry and unbrushed for 48 hours. After that, lift it with your fingers rather than a comb."
    },
    {
      when: function (a) { return a.concern === "frizz"; },
      tag: "Best match",
      title: "Magic setting (\uB9E4\uC9C1\uC14B\uD305, C or S curl)",
      body: "This straightens the frizz through the lengths and puts a controlled C or S curl at the ends. It is the usual answer for puffy, curly hair that wants smoothness with some movement rather than a dead-straight finish.",
      time: "2\u20132.5 hours",
      lasts: "3\u20136 months",
      price: "\u20A9260,000 (Mapo salon menu)",
      tip: "Choose a C curl for a neat, inward end; an S curl for a softer, more romantic shape."
    },
    {
      when: function (a) { return a.concern === "overall" && a.thickness === "fine"; },
      tag: "Best match",
      title: "Volume magic (\uBCFC\uB968\uB9E4\uC9C1) \u2014 soft setting",
      body: "Fine, straight hair that collapses needs volume at the root without heavy waves. Volume magic straightens the mid-lengths and lifts the root, so the shape stays airy instead of hanging.",
      time: "2\u20132.5 hours",
      lasts: "3\u20135 months",
      price: "\u20A9150,000\u2013250,000 (salon dependent)",
      tip: "Ask for a soft setting, not a strong one. Fine hair loses volume when the solution is too strong."
    },
    {
      when: function (a) { return a.concern === "overall" && a.thickness === "thick"; },
      tag: "Best match",
      title: "Digital / setting perm",
      body: "Thick, heavy hair can carry a real wave. A digital or setting perm gives it movement and takes weight off the sides, so it stops looking like a helmet by day three.",
      time: "2\u20133 hours",
      lasts: "4\u20136 months",
      price: "\u20A9200,000 (Mapo salon menu)",
      tip: "Ask for larger rods if you want a loose wave rather than tight curls."
    },
    {
      when: function (a) { return a.concern === "overall"; },
      tag: "Best match",
      title: "Volume magic or a setting perm",
      body: "For medium hair that lies flat, either volume magic (a straighter finish) or a setting perm (more wave) works. The choice is really about whether you want smooth volume or visible curl.",
      time: "2\u20132.5 hours",
      lasts: "3\u20135 months",
      price: "\u20A9150,000\u2013250,000 (salon dependent)",
      tip: "Bring two photos: one smooth-volume look and one wavy look. Your stylist can tell you which your hair will actually hold."
    },
    {
      when: function () { return true; },
      tag: "Best match",
      title: "Root volume perm",
      body: "For a localised root problem with low maintenance, a root volume perm is the most efficient choice. It lifts the crown without committing the rest of your hair to a curl.",
      time: "1.5 hours",
      lasts: "3\u20135 months",
      price: "\u20A9110,000 (Mapo salon menu)",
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
   * Anchors below are from a real Mapo-gu salon menu (checked Dec 2026).
   * ------------------------------------------------------------------ */

  var SERVICES = {
    root:   { label: "Root volume perm",              base: 110000, low: 90000,  high: 150000 },
    volume: { label: "Volume magic",                  base: 200000, low: 150000, high: 250000 },
    set:    { label: "Digital / setting perm",        base: 200000, low: 160000, high: 280000 },
    magic:  { label: "Magic setting (C / S curl)",    base: 260000, low: 220000, high: 350000 },
    mens:   { label: "Men's cut + down perm",         base: 70000,  low: 60000,  high: 80000  },
    iron:   { label: "Men's iron wave perm",          base: 160000, low: 140000, high: 200000 },
    cut:    { label: "Cut only",                      base: 35000,  low: 30000,  high: 50000  }
  };

  var LENGTH_MULT = { short: 1.0, medium: 1.1, long: 1.25 };
  var CHAIR_TIME = {
    root: "1.5 hours", volume: "2\u20132.5 hours", set: "2\u20133 hours",
    magic: "2\u20132.5 hours", mens: "40\u201360 min", iron: "1.5 hours", cut: "30\u201360 min"
  };

  var priceForm = document.getElementById("price-form");
  var priceResult = document.getElementById("price-result");

  if (priceForm && priceResult) {
    priceForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var key = document.getElementById("service").value;
      var len = document.getElementById("length").value;
      var addcut = document.getElementById("addcut").value === "yes";
      var s = SERVICES[key];
      var m = LENGTH_MULT[len];

      var low = Math.round((s.low * m) / 10000) * 10000;
      var high = Math.round((s.high * m) / 10000) * 10000;
      var withCut = addcut && key !== "cut" && key !== "mens";

      if (withCut) { low += 30000; high += 50000; }

      var html =
        '<span class="tag">Estimate</span>' +
        "<h4>" + s.label + (withCut ? " + cut" : "") + "</h4>" +
        '<div class="price">' + won(low) + " \u2013 " + won(high) +
          " <small>\u2248 " + usd(low) + "\u2013" + usd(high) + "</small></div>" +
        '<div class="facts">' +
          '<div class="fact"><b>Length adjustment</b><span>' +
            (len === "short" ? "None" : len === "medium" ? "+10%" : "+25%") + "</span></div>" +
          '<div class="fact"><b>Usual chair time</b><span>' + CHAIR_TIME[key] + "</span></div>" +
        "</div>" +
        '<p class="note">An estimate, not a quote. The final price depends on hair density, damage, ' +
        "products used, and the salon. Consultations are free at most Seoul salons. USD figures use " +
        "\u20A91,400 = $1 and will move with the exchange rate.</p>";

      priceResult.innerHTML = html;
      priceResult.classList.add("show");
      priceResult.focus({ preventScroll: true });
    });
  }
})();
