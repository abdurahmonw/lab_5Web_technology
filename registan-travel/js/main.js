document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("booking-form");
  if (!form) return;

  const nameInput = document.getElementById("full-name");
  const emailInput = document.getElementById("email");
  const tourSelect = document.getElementById("tour");
  const travellersInput = document.getElementById("travellers");
  const priceBox = document.getElementById("live-price");
  const messageBox = document.getElementById("form-message");

  const params = new URLSearchParams(window.location.search);
  const preselectedTour = params.get("tour");
  if (preselectedTour) {
    for (let i = 0; i < tourSelect.options.length; i++) {
      if (tourSelect.options[i].value === preselectedTour) {
        tourSelect.selectedIndex = i;
        break;
      }
    }
  }

  function calculatePricing() {
    const selectedOption = tourSelect.options[tourSelect.selectedIndex];
    const unitPrice = Number(selectedOption.dataset.price) || 0;

    let count = parseInt(travellersInput.value, 10);
    if (isNaN(count) || count < 1) {
      count = 1;
    } else if (count > 12) {
      count = 12;
    }

    const subtotal = count * unitPrice;
    const hasDiscount = count >= 5;
    const total = hasDiscount ? Number((subtotal * 0.9).toFixed(2)) : subtotal;

    return {
      tourName: selectedOption.value,
      unitPrice,
      count,
      subtotal,
      hasDiscount,
      total
    };
  }

  function updateLivePrice() {
    const info = calculatePricing();
    let text = `Total: ${info.count} \u00d7 $${info.unitPrice} USD = $${info.subtotal} USD`;
    if (info.hasDiscount) {
      text += ` (10% group discount applied: $${info.total} USD)`;
    }
    priceBox.textContent = text;
  }

  tourSelect.addEventListener("change", updateLivePrice);
  travellersInput.addEventListener("input", updateLivePrice);
  travellersInput.addEventListener("change", updateLivePrice);

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const nameValue = nameInput.value.trim();
    const emailValue = emailInput.value.trim();

    nameInput.classList.remove("field-error");
    emailInput.classList.remove("field-error");
    messageBox.className = "message-box";
    messageBox.textContent = "";

    const errors = [];
    if (!nameValue) {
      errors.push("Please enter your name.");
      nameInput.classList.add("field-error");
    }
    if (!emailValue || !emailValue.includes("@")) {
      errors.push("Please enter a valid email address containing '@'.");
      emailInput.classList.add("field-error");
    }

    if (errors.length > 0) {
      messageBox.classList.add("message-error");
      messageBox.textContent = errors.join(" ");
      return;
    }

    const info = calculatePricing();
    const finalAmountText = info.hasDiscount ? `$${info.total} USD (after 10% discount)` : `$${info.total} USD`;

    messageBox.classList.add("message-success");
    messageBox.textContent = `Booking confirmed for ${nameValue}! Tour: ${info.tourName} (${info.count} traveller(s)). Total: ${finalAmountText}.`;
  });

  updateLivePrice();
});