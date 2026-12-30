const WHATSAPP_NUMBER = "201520107142";

const menuToggle = document.querySelector("#menuToggle");
const siteNav = document.querySelector("#siteNav");

function closeMenu() {
  menuToggle?.classList.remove("is-open");
  siteNav?.classList.remove("is-open");
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "فتح القائمة");
  document.body.classList.remove("menu-open");
  bodyScrollLockUpgrade.enableBodyScroll(siteNav);
}

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.classList.toggle("is-open", !isOpen);
  siteNav?.classList.toggle("is-open", !isOpen);
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "فتح القائمة" : "إغلاق القائمة",
  );
  document.body.classList.toggle("menu-open", !isOpen);
  bodyScrollLockUpgrade.disableBodyScroll(siteNav);
  // isOpen
  //   ? bodyScrollLockUpgrade.enableBodyScroll(document.body)
  //   : bodyScrollLockUpgrade.disableBodyScroll(document.body);
});

siteNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

// Program tabs
const programTabs = [...document.querySelectorAll('[role="tab"]')];
const programPanels = [...document.querySelectorAll('[role="tabpanel"]')];

function activateTab(tab) {
  programTabs.forEach((item) => {
    const selected = item === tab;
    item.classList.toggle("is-active", selected);
    item.setAttribute("aria-selected", String(selected));
    item.tabIndex = selected ? 0 : -1;
  });

  programPanels.forEach((panel) => {
    panel.hidden = panel.id !== tab.getAttribute("aria-controls");
  });
}

programTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activateTab(tab));
  tab.addEventListener("keydown", (event) => {
    let nextIndex = index;
    if (event.key === "ArrowLeft") nextIndex = (index + 1) % programTabs.length;
    else if (event.key === "ArrowRight")
      nextIndex = (index - 1 + programTabs.length) % programTabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = programTabs.length - 1;
    else return;

    event.preventDefault();
    programTabs[nextIndex].focus();
    activateTab(programTabs[nextIndex]);
  });
});

document.querySelectorAll(".faq-question").forEach((button) => {
  button.addEventListener("click", () => {
    const expanded = button.getAttribute("aria-expanded") === "true";
    const panel = document.getElementById(button.getAttribute("aria-controls"));

    document.querySelectorAll(".faq-question").forEach((otherButton) => {
      otherButton.setAttribute("aria-expanded", "false");
      const otherPanel = document.getElementById(
        otherButton.getAttribute("aria-controls"),
      );
      if (otherPanel) otherPanel.hidden = true;
    });

    if (!expanded && panel) {
      button.setAttribute("aria-expanded", "true");
      panel.hidden = false;
    }
  });
});

// Contact form opens WhatsApp with the parent's details.
// This is a front-end form; it does not store or email submissions.
const contactForm = document.querySelector("#contactForm");
const formMessage = document.querySelector("#formMessage");

const fields = {
  parentName: document.querySelector("#parentName"),
  childAge: document.querySelector("#childAge"),
  program: document.querySelector("#program"),
  parentPhone: document.querySelector("#parentPhone"),
};

const errors = {
  parentName: document.querySelector("#nameError"),
  childAge: document.querySelector("#ageError"),
  program: document.querySelector("#programError"),
  parentPhone: document.querySelector("#phoneError"),
};

function setError(fieldName, message) {
  errors[fieldName].textContent = message;
  fields[fieldName].setAttribute("aria-invalid", message ? "true" : "false");
}

Object.entries(fields).forEach(([name, field]) => {
  field?.addEventListener("input", () => setError(name, ""));
  field?.addEventListener("change", () => setError(name, ""));
});

function buildWhatsAppUrl(message) {
  if (!/^\d{8,15}$/.test(WHATSAPP_NUMBER)) return null;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function updateWhatsAppLinks() {
  const url = buildWhatsAppUrl(
    "السلام عليكم، أرغب في الاستفسار عن أكاديمية بيان وحجز حصة تجريبية.",
  );
  ["#directWhatsapp", "#floatingWhatsapp"].forEach((selector) => {
    const link = document.querySelector(selector);
    if (link && url) link.href = url;
    else if (link) {
      link.href = "#contact";
      link.addEventListener("click", (event) => {
        if (WHATSAPP_NUMBER === "00201520107142") {
          event.preventDefault();
          document
            .querySelector("#contact")
            ?.scrollIntoView({ behavior: "smooth" });
          formMessage.textContent =
            "أضيفي رقم واتساب الأكاديمية في ملف script.js لتفعيل رابط التواصل.";
        }
      });
    }
  });
}
updateWhatsAppLinks();

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = fields.parentName.value.trim();
  const age = Number(fields.childAge.value);
  const program = fields.program.value;
  const phone = fields.parentPhone.value.trim();
  let valid = true;

  setError("parentName", name.length >= 2 ? "" : "يرجى كتابة اسم ولي الأمر.");
  setError(
    "childAge",
    Number.isInteger(age) && age >= 3 && age <= 18
      ? ""
      : "يرجى إدخال عمر بين 3 و18 سنة.",
  );
  setError("program", program ? "" : "يرجى اختيار البرنامج.");
  setError(
    "parentPhone",
    phone.length >= 7 ? "" : "يرجى كتابة رقم واتساب صحيح.",
  );

  Object.values(errors).forEach((error) => {
    if (error.textContent) valid = false;
  });
  if (!valid) {
    formMessage.textContent = "راجعي البيانات المطلوبة قبل الإرسال.";
    return;
  }

  const message = [
    "السلام عليكم، أرغب في حجز حصة تجريبية في أكاديمية بيان.",
    `اسم ولي الأمر: ${name}`,
    `عمر الطفل: ${age}`,
    `البرنامج: ${program}`,
    `رقم واتساب للتواصل: ${phone}`,
  ].join("\n");

  const url = buildWhatsAppUrl(message);
  // if (!url) {
  //   formMessage.textContent =
  //     "لتفعيل الإرسال، أضيفي رقم واتساب الأكاديمية في أعلى ملف script.js.";
  //   return;
  // }

  formMessage.textContent = "سيتم فتح واتساب لإرسال طلبك.";
  window.open(url, "_blank", "noopener,noreferrer");
});

document.querySelector("#year").textContent = new Date().getFullYear();
