/* WATTWISE — indicative solar savings calculator */
(function () {
  "use strict";

  var form = document.getElementById("solarForm");
  if (!form) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Indicative state-level yield (kWh per kW per day) and commercial tariff (₹/kWh).
     Tariffs are deliberately editable in the UI; these are starting points, not discom rates. */
  var STATES = {
    "Andaman & Nicobar Islands": { yield: 4.2, tariff: 10.0 },
    "Andhra Pradesh": { yield: 4.3, tariff: 9.8 },
    "Arunachal Pradesh": { yield: 3.7, tariff: 8.5 },
    "Assam": { yield: 3.7, tariff: 9.2 },
    "Bihar": { yield: 3.9, tariff: 9.8 },
    "Chandigarh": { yield: 4.3, tariff: 9.5 },
    "Chhattisgarh": { yield: 4.0, tariff: 9.0 },
    "Dadra & Nagar Haveli and Daman & Diu": { yield: 4.3, tariff: 9.0 },
    "Delhi": { yield: 4.2, tariff: 10.5 },
    "Goa": { yield: 4.0, tariff: 9.0 },
    "Gujarat": { yield: 4.4, tariff: 9.5 },
    "Haryana": { yield: 4.3, tariff: 10.2 },
    "Himachal Pradesh": { yield: 4.2, tariff: 9.0 },
    "Jammu & Kashmir": { yield: 4.0, tariff: 9.0 },
    "Jharkhand": { yield: 3.9, tariff: 9.5 },
    "Karnataka": { yield: 4.2, tariff: 10.5 },
    "Kerala": { yield: 3.8, tariff: 10.0 },
    "Ladakh": { yield: 5.0, tariff: 9.0 },
    "Lakshadweep": { yield: 4.3, tariff: 10.0 },
    "Madhya Pradesh": { yield: 4.4, tariff: 9.5 },
    "Maharashtra": { yield: 4.0, tariff: 11.5 },
    "Manipur": { yield: 3.8, tariff: 8.8 },
    "Meghalaya": { yield: 3.7, tariff: 8.8 },
    "Mizoram": { yield: 3.8, tariff: 8.8 },
    "Nagaland": { yield: 3.8, tariff: 8.8 },
    "Odisha": { yield: 3.9, tariff: 9.5 },
    "Puducherry": { yield: 4.3, tariff: 9.5 },
    "Punjab": { yield: 4.2, tariff: 9.8 },
    "Rajasthan": { yield: 4.7, tariff: 10.0 },
    "Sikkim": { yield: 3.7, tariff: 8.8 },
    "Tamil Nadu": { yield: 4.3, tariff: 10.0 },
    "Telangana": { yield: 4.3, tariff: 10.0 },
    "Tripura": { yield: 3.8, tariff: 8.8 },
    "Uttar Pradesh": { yield: 4.1, tariff: 9.8 },
    "Uttarakhand": { yield: 4.1, tariff: 9.5 },
    "West Bengal": { yield: 3.8, tariff: 10.2 }
  };

  var CATEGORIES = {
    commercial: { factor: 1.0, capex: 50000, subsidy: false },
    industrial: { factor: 0.85, capex: 48000, subsidy: false },
    residential: { factor: 0.72, capex: 65000, subsidy: true }
  };

  var METHOD_INPUTS = {
    bill: { input: "monthlyBill", panel: "bill" },
    units: { input: "monthlyUnits", panel: "units" },
    area: { input: "roofArea", panel: "area" }
  };

  var formError = document.getElementById("calcError");
  var announce = document.getElementById("calcAnnounce");
  var empty = document.getElementById("calcEmpty");
  var result = document.getElementById("calcResult");
  var resultHeading = document.getElementById("resultHeading");
  var panels = Array.prototype.slice.call(document.querySelectorAll("[data-method-panel]"));
  var methodRadios = Array.prototype.slice.call(form.querySelectorAll('input[name="method"]'));
  var stateSelect = document.getElementById("state");
  var categorySelect = document.getElementById("category");
  var tariffInput = document.getElementById("tariff");
  var areaUnit = document.getElementById("areaUnit");
  var areaSuffix = document.getElementById("areaSuffix");
  var resetButton = document.getElementById("calcReset");

  var fields = {
    monthlyBill: {
      input: document.getElementById("monthlyBill"),
      error: document.getElementById("billError"),
      min: 1000,
      max: 100000000,
      empty: "Enter your average monthly bill.",
      low: "Enter a bill of at least ₹1,000.",
      high: "Enter a monthly bill below ₹10 crore."
    },
    monthlyUnits: {
      input: document.getElementById("monthlyUnits"),
      error: document.getElementById("unitsError"),
      min: 100,
      max: 5000000,
      empty: "Enter your monthly consumption.",
      low: "Enter consumption of at least 100 kWh.",
      high: "Enter monthly consumption below 50,00,000 kWh."
    },
    roofArea: {
      input: document.getElementById("roofArea"),
      error: document.getElementById("areaError"),
      min: 100,
      max: 1000000,
      empty: "Enter your shadow-free roof area.",
      low: "Enter a roof area of at least 100 sq ft.",
      high: "Enter a roof area below 10,00,000 sq ft."
    },
    tariff: {
      input: tariffInput,
      error: document.getElementById("tariffError"),
      min: 1,
      max: 30,
      empty: "Enter your average electricity tariff.",
      low: "Enter a tariff of at least ₹1 per kWh.",
      high: "Enter a tariff of ₹30 per kWh or less."
    }
  };

  function selectedMethod() {
    for (var i = 0; i < methodRadios.length; i++) {
      if (methodRadios[i].checked) return methodRadios[i].value;
    }
    return "bill";
  }

  function parseValue(input) {
    var raw = String(input.value || "").replace(/,/g, "").trim();
    if (raw === "") return NaN;
    return parseFloat(raw);
  }

  function fmtNumber(value, decimals) {
    return Number(value).toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: typeof decimals === "number" ? decimals : 0
    });
  }

  function fmtMoney(value) {
    return "₹" + fmtNumber(Math.round(value), 0);
  }

  function fmtKwh(value) {
    return fmtNumber(Math.round(value), 0) + " kWh";
  }

  function fmtYears(value) {
    if (!isFinite(value) || value <= 0) return "—";
    var text = fmtNumber(value, 1);
    return text + (Number(value) === 1 ? " year" : " years");
  }

  function roundSize(value) {
    if (value < 10) return Math.round(value * 10) / 10;
    return Math.round(value);
  }

  function suggestedTariff() {
    var state = STATE_DATA(stateSelect.value);
    var category = CATEGORIES[categorySelect.value] || CATEGORIES.commercial;
    return Math.round(state.tariff * category.factor * 10) / 10;
  }

  function STATE_DATA(name) {
    return STATES[name] || STATES.Maharashtra;
  }

  function capexFor(size, categoryKey) {
    if (categoryKey === "residential") return CATEGORIES.residential.capex;
    if (size >= 1000) return 40000;
    if (size >= 500) return 43000;
    if (size >= 100) return 46000;
    return CATEGORIES[categoryKey] ? CATEGORIES[categoryKey].capex : 50000;
  }

  function subsidyFor(size, categoryKey) {
    if (categoryKey !== "residential") return 0;
    var amount;
    if (size >= 3) amount = 78000;
    else if (size > 2) amount = 60000 + (size - 2) * 18000;
    else amount = size * 30000;
    return Math.round(amount / 100) * 100;
  }

  function syncMethod() {
    var method = selectedMethod();
    panels.forEach(function (panel) {
      var active = panel.getAttribute("data-method-panel") === METHOD_INPUTS[method].panel;
      panel.hidden = !active;
      Array.prototype.forEach.call(panel.querySelectorAll("input, select"), function (control) {
        control.disabled = !active;
      });
    });
    clearAllErrors();
  }

  function syncTariff() {
    tariffInput.value = suggestedTariff();
  }

  function clearField(key) {
    var field = fields[key];
    if (!field) return;
    field.input.removeAttribute("aria-invalid");
    if (field.error) {
      field.error.textContent = "";
      field.error.hidden = true;
    }
  }

  function clearAllErrors() {
    Object.keys(fields).forEach(clearField);
    if (formError) {
      formError.hidden = true;
      formError.textContent = "";
    }
  }

  function showError(key, message) {
    var field = fields[key];
    if (!field) return;
    field.input.setAttribute("aria-invalid", "true");
    if (field.error) {
      field.error.textContent = message;
      field.error.hidden = false;
    }
  }

  function validateField(key) {
    var field = fields[key];
    if (!field || field.input.disabled) return true;
    var value = parseValue(field.input);
    if (isNaN(value)) {
      showError(key, field.empty);
      return false;
    }
    if (value < field.min) {
      showError(key, field.low);
      return false;
    }
    if (value > field.max) {
      showError(key, field.high);
      return false;
    }
    clearField(key);
    return true;
  }

  function validate() {
    clearAllErrors();
    var method = selectedMethod();
    var activeKey = METHOD_INPUTS[method].input;
    var activeOk = validateField(activeKey);
    var tariffOk = validateField("tariff");
    if (!activeOk || !tariffOk) {
      var firstKey = !activeOk ? activeKey : "tariff";
      if (formError) {
        formError.textContent = "Please check the highlighted field and try again.";
        formError.hidden = false;
      }
      fields[firstKey].input.focus();
      return false;
    }
    return true;
  }

  function calculate() {
    var method = selectedMethod();
    var stateName = stateSelect.value;
    var state = STATE_DATA(stateName);
    var categoryKey = categorySelect.value;
    var category = CATEGORIES[categoryKey] || CATEGORIES.commercial;
    var tariff = parseValue(tariffInput);

    var annualUnits = null;
    var annualBill = null;
    var rawSize = 1;

    if (method === "bill") {
      var bill = parseValue(fields.monthlyBill.input);
      annualBill = bill * 12;
      annualUnits = (bill / tariff) * 12;
      rawSize = annualUnits / (state.yield * 365);
    } else if (method === "units") {
      var units = parseValue(fields.monthlyUnits.input);
      annualUnits = units * 12;
      annualBill = annualUnits * tariff;
      rawSize = annualUnits / (state.yield * 365);
    } else {
      var area = parseValue(fields.roofArea.input);
      var areaSqft = areaUnit.value === "sqm" ? area * 10.7639 : area;
      rawSize = areaSqft / 100;
    }

    var capped = rawSize > 5000;
    var size = Math.min(5000, Math.max(1, rawSize));
    size = roundSize(size);

    var generation = size * state.yield * 365;
    var monthlyGeneration = generation / 12;
    var annualSavings = generation * tariff;
    if (annualBill !== null) annualSavings = Math.min(annualSavings, annualBill);

    var capex = capexFor(size, categoryKey);
    var projectCost = size * capex;
    var subsidy = subsidyFor(size, categoryKey);
    var netCost = Math.max(0, projectCost - subsidy);
    var payback = annualSavings > 0 ? netCost / annualSavings : NaN;
    var lifeSavings = annualSavings * 25;
    var co2 = (generation * 25 * 0.82) / 1000;
    var trees = Math.round(co2 / 0.55);
    var roofNeeded = size * 100;

    document.getElementById("resSize").textContent = fmtNumber(size, size < 10 ? 1 : 0);
    document.getElementById("resRoof").textContent = fmtNumber(Math.round(roofNeeded), 0) + " sq ft of shadow-free roof";
    document.getElementById("resMonthlyGen").textContent = fmtKwh(monthlyGeneration);
    document.getElementById("resAnnualSavings").textContent = fmtMoney(annualSavings);
    document.getElementById("resNetCost").textContent = fmtMoney(netCost);
    document.getElementById("resPayback").textContent = fmtYears(payback);
    document.getElementById("resAnnualGen").textContent = fmtKwh(generation);
    document.getElementById("resLifeGen").textContent = fmtKwh(generation * 25);
    document.getElementById("resProjectCost").textContent = fmtMoney(projectCost);
    document.getElementById("resSubsidy").textContent = category.subsidy
      ? fmtMoney(subsidy) + " (PM Surya Ghar)"
      : "Not applicable — commercial/industrial";
    document.getElementById("resLifeSavings").textContent = fmtMoney(lifeSavings);
    document.getElementById("resCo2").textContent = fmtNumber(co2, 1) + " tonnes";
    document.getElementById("resTrees").textContent = fmtNumber(trees, 0) + " trees";

    var assumption = "Assumes " + fmtNumber(state.yield, 1) + " kWh per kW per day for " + stateName +
      ", a tariff of ₹" + fmtNumber(tariff, 2) + "/kWh and an indicative project cost of ₹" +
      fmtNumber(capex, 0) + "/kW. No tariff escalation, export income or demand-charge reduction is included.";
    if (method === "area") {
      assumption += " All generation is assumed to be consumed on site.";
    }
    if (capped) {
      assumption += " The system has been capped at 5,000 kW — talk to us for utility-scale projects.";
    }
    document.getElementById("resAssumption").textContent = assumption;

    empty.hidden = true;
    result.hidden = false;
    if (announce) {
      announce.textContent = "Estimate ready. Recommended system " + fmtNumber(size, size < 10 ? 1 : 0) +
        " kilowatts. Annual savings " + fmtMoney(annualSavings) + ". Payback " + fmtYears(payback) + ".";
    }
    resultHeading.focus({ preventScroll: true });
    if (window.innerWidth < 980) {
      document.getElementById("calcResults").scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "start"
      });
    }
  }

  /* Keep one method active at a time */
  methodRadios.forEach(function (radio) {
    radio.addEventListener("change", function () {
      syncMethod();
      var key = METHOD_INPUTS[selectedMethod()].input;
      if (fields[key] && !fields[key].input.disabled) fields[key].input.focus();
    });
  });

  areaUnit.addEventListener("change", function () {
    areaSuffix.textContent = areaUnit.value === "sqm" ? "sq m" : "sq ft";
    clearField("roofArea");
  });

  stateSelect.addEventListener("change", function () {
    syncTariff();
    clearField("tariff");
  });

  categorySelect.addEventListener("change", function () {
    syncTariff();
    clearField("tariff");
  });

  Object.keys(fields).forEach(function (key) {
    var input = fields[key].input;
    input.addEventListener("input", function () {
      clearField(key);
      if (formError && !formError.hidden) {
        var anyInvalid = Object.keys(fields).some(function (k) {
          return !fields[k].input.disabled && fields[k].input.getAttribute("aria-invalid") === "true";
        });
        if (!anyInvalid) {
          formError.hidden = true;
          formError.textContent = "";
        }
      }
    });
    input.addEventListener("blur", function () {
      if (!input.disabled && input.value !== "") validateField(key);
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validate()) return;
    calculate();
  });

  resetButton.addEventListener("click", function () {
    form.reset();
    syncMethod();
    syncTariff();
    empty.hidden = false;
    result.hidden = true;
    if (announce) announce.textContent = "";
    var first = fields[METHOD_INPUTS[selectedMethod()].input];
    if (first) first.input.focus();
  });

  syncMethod();
  syncTariff();
})();
