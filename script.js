const EMAIL = "zainilyas2851@gmail.com";

// Edit your service and team details here
const services = {
  web: {icon:"🌐", name:"Web Development", short:"Custom websites and web applications with responsive design.",
    work:["Business websites","Online stores","Web applications"],
    team:["Frontend developer","Backend developer","UI/UX designer"]},
  mobile: {icon:"📱", name:"Mobile Apps", short:"Apps for iOS and Android devices.",
    work:["Android apps","iOS apps","Cross-platform apps"],
    team:["Mobile developer","API developer","App designer"]},
  cloud: {icon:"☁️", name:"Cloud Solutions", short:"Scalable cloud setup and deployment.",
    work:["Cloud setup","Migration","Backups and monitoring"],
    team:["Cloud engineer","DevOps engineer"]},
  marketing: {icon:"🚀", name:"Digital Marketing", short:"SEO, social media and online advertising.",
    work:["SEO","Social media","Online ads"],
    team:["SEO specialist","Content writer","Social media manager"]},
  analytics: {icon:"📊", name:"Analytics", short:"Data insights for better business decisions.",
    work:["Dashboards","Reports","Traffic analysis"],
    team:["Data analyst"]}
};

const find = id => document.getElementById(id);

// Cards on the home page
if (find("cards")) {
  find("cards").innerHTML = Object.entries(services).map(([key, s]) => `
    <a class="service-card fade-in" href="service.html?s=${key}">
      <span>${s.icon}</span><h3>${s.name}</h3>${s.short}
    </a>`).join("") + `
    <button class="service-card fade-in" data-form="problem">
      <span>🔧</span><h3>Maintenance</h3>Something broken? Report a problem.
    </button>`;
}

// Separate service page
if (find("servicePage")) {
  const key = new URLSearchParams(location.search).get("s");
  const s = services[key] || services.web;
  document.title = s.name + " - NexTech Solutions";
  find("servicePage").innerHTML = `
    <section class="hero small gradient">
      <div>
        <h1>${s.icon} ${s.name}</h1>
        <p>${s.short}</p>
        <button class="pill" data-form="meeting" data-service="${s.name}">Book Appointment</button>
        <button class="pill" data-form="order" data-service="${s.name}">Place Order</button>
      </div>
    </section>
    <section class="light">
      <h2>What We Do</h2>
      <div class="grid">${s.work.map(w => `<div class="box"><b>${w}</b></div>`).join("")}</div>
    </section>
    <section>
      <h2>Our Team</h2>
      <div class="grid">${s.team.map(t => `<div class="service-card"><span>👤</span><h3>${t}</h3></div>`).join("")}</div>
    </section>`;
}

// Popup form
document.body.insertAdjacentHTML("beforeend", `
  <dialog id="popup">
    <form id="popupForm">
      <h3 id="popupTitle"></h3>
      <input name="name" placeholder="Your name" required>
      <input name="email" type="email" placeholder="Your email" required>
      <input name="phone" type="tel" placeholder="Phone number" required>
      <div id="extra"></div>
      <input class="trap" name="_honey" tabindex="-1" autocomplete="off">
      <button class="pill solid">Send</button>
      <button class="pill solid" type="button" id="closePopup">Close</button>
      <p class="status" role="status"></p>
    </form>
  </dialog>`);

const fields = {
  meeting: ["Book an Appointment", `<label>Date <input type="date" name="date" required></label>
    <label>Time <input type="time" name="time" required></label>`],
  order: ["Place an Order", `<textarea name="order_details" rows="4" placeholder="What do you need?" required></textarea>
    <input name="budget" placeholder="Budget (optional)">`],
  problem: ["Report a Problem", `<input name="product" placeholder="Website or app name" required>
    <select name="urgency"><option>Normal</option><option>Urgent</option></select>
    <textarea name="problem" rows="4" placeholder="Describe the problem" required></textarea>`]
};

let subject = "";
document.addEventListener("click", e => {
  const button = e.target.closest("[data-form]");
  if (!button) return;
  const [title, html] = fields[button.dataset.form];
  subject = `${title} ${button.dataset.service || ""}`.trim();
  const form = find("popupForm");
  form.reset();
  form.querySelector(".status").textContent = "";
  find("popupTitle").textContent = subject;
  find("extra").innerHTML = html;
  const date = find("extra").querySelector("[type=date]");
  if (date) date.min = new Date().toLocaleDateString("en-CA");
  find("popup").showModal();
});
find("closePopup").onclick = () => find("popup").close();

// Success popup
document.head.insertAdjacentHTML("beforeend", `<style>
  #done{width:min(420px,90vw);padding:2.2rem;text-align:center;border-radius:16px;box-shadow:0 15px 40px #0002;color:#333;background:#fff}
  #done::backdrop{background:linear-gradient(135deg,#f5f7fa,#c3cfe2);opacity:.95}
  #doneTick{width:85px;height:85px;margin:0 auto 1.2rem;border-radius:50%;color:#fff;font-size:3rem;display:flex;align-items:center;justify-content:center}
  #done p{color:#666;margin-bottom:1.5rem;overflow-wrap:anywhere}
  #doneBtn{color:#fff;border:0;border-radius:8px;padding:12px 28px;font:600 1rem 'Segoe UI',sans-serif;cursor:pointer}
</style>`);

document.body.insertAdjacentHTML("beforeend", `
  <dialog id="done">
    <div id="doneTick"></div>
    <h3 id="doneTitle"></h3>
    <p id="doneText"></p>
    <button type="button" id="doneBtn"></button>
  </dialog>`);

function showResult(ok, text, onClick) {
  const color = ok ? "#4caf50" : "#e53935";
  find("doneTick").textContent = ok ? "✓" : "✕";
  find("doneTick").style.background = color;
  find("doneBtn").style.background = color;
  find("doneTitle").textContent = ok ? "Submission Successful!" : "Submission Failed";
  find("doneText").textContent = text;
  find("doneBtn").textContent = ok ? "Back to Home" : "Try Again";
  find("doneBtn").onclick = onClick;
  find("done").showModal();
}

// Sending forms
async function send(event) {
  event.preventDefault();
  const form = event.target;
  const button = form.querySelector("button");
  const status = form.querySelector(".status");
  const inPopup = form.id === "popupForm";

  button.disabled = true;
  status.textContent = "Sending...";
  try {
    if (location.protocol === "file:") throw new Error("Open the hosted website, not the file on your computer.");
    const data = Object.fromEntries(new FormData(form));
    if (inPopup) data._subject = subject;
    const res = await fetch("https://formsubmit.co/ajax/" + EMAIL, {
      method: "POST",
      headers: {"Content-Type":"application/json", Accept:"application/json"},
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (!res.ok || String(result.success) !== "true") {
      throw new Error(result.message || "Please try again.");
    }
    form.reset();
    if (inPopup) find("popup").close();
    showResult(true, "Thank you. Your submission has been received and we will contact you shortly.",
      () => location.href = "index.html");
  } catch (error) {
    if (inPopup) find("popup").close();
    showResult(false, error.message + " You can also email " + EMAIL, () => {
      find("done").close();
      if (inPopup) find("popup").showModal();
    });
  }
  status.textContent = "";
  button.disabled = false;
}
find("popupForm").addEventListener("submit", send);
if (find("contactForm")) find("contactForm").addEventListener("submit", send);

// Scroll animation
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) entry.target.classList.add("visible");
}), {threshold: 0.1});
document.querySelectorAll(".fade-in").forEach(el => observer.observe(el));