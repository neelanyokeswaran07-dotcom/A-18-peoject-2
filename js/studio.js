/* CITRA & CO. — STUDIO PAGE */
(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const form = $("#studioBookingForm");
  const experience = $("#experience");
  const guestCount = $("#guestCount");
  const bookingDate = $("#bookingDate");
  const bookingTime = $("#bookingTime");
  const prices = { "Studio Visit": 0, "Pottery for Two": 90, "Styling Session": 35 };
  const readBookings = () => { try { return JSON.parse(localStorage.getItem("citraCoBookings") || "[]"); } catch { return []; } };

  function updateTotal() {
    const count = Number(guestCount?.value || 1);
    const amount = (prices[experience?.value] || 0) * (experience?.value === "Pottery for Two" ? Math.ceil(count / 2) : count);
    const target = $("#bookingTotal");
    if (target) target.textContent = amount ? `$${amount}` : "$0";
  }
  function renderBookings() {
    const bookings = readBookings();
    const list = $("#savedBookings");
    const count = $("#bookingCount");
    if (count) count.textContent = bookings.length;
    if (!list) return;
    list.innerHTML = bookings.length ? bookings.map((b, i) => `<article class="saved-booking"><strong>${b.experience}</strong><p>${b.date} · ${b.time} · ${b.guests} guest${b.guests === 1 ? "" : "s"}</p><button type="button" data-cancel-booking="${i}">CANCEL</button></article>`).join("") : '<p class="muted-text">Your confirmed bookings will appear here.</p>';
  }
  function clearErrors() { $$(".field-error").forEach(el => el.textContent = ""); }
  function showError(id, message) { const el = $(`#${id}`); if (el) el.textContent = message; }

  if (bookingDate) {
    const today = new Date();
    bookingDate.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  experience?.addEventListener("change", updateTotal);
  guestCount?.addEventListener("change", updateTotal);
  $$("[data-experience]").forEach(card => card.addEventListener("click", () => {
    if (experience) experience.value = card.dataset.experience;
    updateTotal();
    $("#booking")?.scrollIntoView({ behavior: "smooth" });
  }));
  $("#bookingMessage")?.addEventListener("input", event => { const counter = $("#messageCount"); if (counter) counter.textContent = `${event.target.value.length} / 300`; });

  form?.addEventListener("submit", event => {
    event.preventDefault();
    clearErrors();
    const name = $("#customerName").value.trim();
    const email = $("#customerEmail").value.trim();
    const exp = experience.value;
    const dateValue = bookingDate.value;
    const time = bookingTime.value;
    let valid = true;
    if (!name) { showError("nameError", "Please enter your name."); valid = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError("emailError", "Enter a valid email address."); valid = false; }
    if (!exp) { showError("experienceError", "Choose an experience."); valid = false; }
    if (!dateValue) { showError("dateError", "Choose a date."); valid = false; }
    else { const day = new Date(`${dateValue}T12:00:00`).getDay(); if (![0,4,5,6].includes(day)) { showError("dateError", "The studio is open Thursday to Sunday."); valid = false; } }
    if (!time) { showError("timeError", "Choose a time."); valid = false; }
    if (!valid) return;
    const bookings = readBookings();
    bookings.push({ name, email, experience: exp, date: dateValue, time, guests: Number(guestCount.value), message: $("#bookingMessage").value.trim() });
    localStorage.setItem("citraCoBookings", JSON.stringify(bookings));
    $("#bookingFeedback").textContent = "Your visit is confirmed. We look forward to seeing you!";
    form.reset();
    updateTotal();
    renderBookings();
  });
  $("#savedBookings")?.addEventListener("click", event => {
    const button = event.target.closest("[data-cancel-booking]");
    if (!button) return;
    const bookings = readBookings();
    bookings.splice(Number(button.dataset.cancelBooking), 1);
    localStorage.setItem("citraCoBookings", JSON.stringify(bookings));
    renderBookings();
  });
  $$(".faq-question").forEach(button => button.addEventListener("click", () => {
    const item = button.closest(".faq-item");
    item?.classList.toggle("open");
    const marker = button.querySelector("span");
    if (marker) marker.textContent = item?.classList.contains("open") ? "−" : "+";
  }));
  $("#toggleAllFaq")?.addEventListener("click", event => {
    const opening = event.currentTarget.textContent.includes("OPEN");
    $$(".faq-item").forEach(item => { item.classList.toggle("open", opening); const marker = item.querySelector(".faq-question span"); if (marker) marker.textContent = opening ? "−" : "+"; });
    event.currentTarget.textContent = opening ? "CLOSE ALL" : "OPEN ALL";
  });

  const status = $("#studioStatus");
  if (status) {
    const now = new Date();
    const day = now.getDay();
    const hour = now.getHours();
    const openDay = [0,4,5,6].includes(day);
    const isOpen = openDay && hour >= 10 && hour < 18;
    status.textContent = isOpen ? "OPEN NOW" : "CLOSED";
    status.classList.toggle("is-open", isOpen);
    const todayRow = $(`.hours-row[data-day="${day}"]`);
    todayRow?.classList.add("today");
    const next = $("#nextOpening");
    if (next) next.textContent = isOpen ? "We're open today until 6pm." : "Open Thursday to Sunday, 10am–6pm.";
  }
  updateTotal();
  renderBookings();
})();
