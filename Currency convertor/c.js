// Each source returns every rate for one base: { date, usd: { eur: 0.92, ... } }
const RATE_SOURCES = [
  "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies",
  "https://allratestoday.com/api/compat/currency-api/latest/v1/currencies",
];

const dropdowns = document.querySelectorAll(".dropdown select");
const btn = document.querySelector("form button");
const fromCurr = document.querySelector(".from select");
const toCurr = document.querySelector(".to select");
const msg = document.querySelector(".msg");

for (let select of dropdowns) {
  for (currCode in countryList) {
    let newOption = document.createElement("option");
    newOption.innerText = currCode;
    newOption.value = currCode;
    if (select.name === "from" && currCode === "USD") {
      newOption.selected = "selected";
    } else if (select.name === "to" && currCode === "INR") {
      newOption.selected = "selected";
    }
    select.append(newOption);
  }

  select.addEventListener("change", (evt) => {
    updateFlag(evt.target);
  });
}

const fetchRate = async (from, to) => {
  for (const source of RATE_SOURCES) {
    try {
      const response = await fetch(`${source}/${from}.json`);
      if (!response.ok) continue;
      const data = await response.json();
      const rate = data[from]?.[to];
      if (rate) return rate;
    } catch (err) {
      console.warn(`${source} failed`, err);
    }
  }
  return null;
};

const updateExchangeRate = async () => {
  let amount = document.querySelector(".amount input");
  let amtVal = amount.value;
  if (amtVal === "" || amtVal < 1) {
    amtVal = 1;
    amount.value = "1";
  }
  let rate = await fetchRate(
    fromCurr.value.toLowerCase(),
    toCurr.value.toLowerCase()
  );
  if (rate === null) {
    msg.innerText = `No rate available for ${fromCurr.value} to ${toCurr.value}`;
    return;
  }

  let finalAmount = amtVal * rate;
  msg.innerText = `${amtVal} ${fromCurr.value} = ${finalAmount} ${toCurr.value}`;
};

const updateFlag = (element) => {
  let currCode = element.value;
  let countryCode = countryList[currCode];
  let newSrc = `https://flagsapi.com/${countryCode}/flat/64.png`;
  let img = element.parentElement.querySelector("img");
  img.src = newSrc;
};

btn.addEventListener("click", (evt) => {
  evt.preventDefault();
  updateExchangeRate();
});

window.addEventListener("load", () => {
  updateExchangeRate();
});