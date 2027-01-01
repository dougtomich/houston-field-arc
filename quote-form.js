/* Houston Field Arc: send quote requests to Forminit. */
(() => {
  "use strict";
  // Forminit form: inputs are named fi-{type}-{name}. Rules: https://forminit.com/setup.md
  const FORM_ID = "bacdeq22xdg";
  const FIELD_ERRORS = {
    "sender.fullName": "Please use only letters, spaces, hyphens, apostrophes and periods.",
    "sender.email": "Please enter a valid email address.",
    "service": "Please choose a type of work from the list.",
    "job_location": "Please enter a job location of 5,000 characters or fewer.",
    "details": "Please enter job details of 5,000 characters or fewer.",
    "phone": "Please enter your phone number.",
    "photo": "Please choose a photo and try again.",
  };

  function errorText(error) {
    const field = error?.fieldName ?? /['"]([^'"]+)['"]/.exec(error?.message ?? "")?.[1];
    if (field && Object.prototype.hasOwnProperty.call(FIELD_ERRORS, field)) return FIELD_ERRORS[field];
    if (error?.error === "TOO_MANY_REQUESTS") return "Please wait a few seconds and try again.";
    return "Something went wrong. Please try again or call us at (281) 940-6521.";
  }

  for (const form of document.querySelectorAll('form[name="quote"][data-forminit]')) {
    const buttons = form.querySelectorAll('button[type="submit"], button:not([type]), input[type="submit"]');
    let forminit;
    let sending = false;

    function showStatus(message) {
      let status = form.querySelector("[data-form-status]");
      if (!status) {
        if (!message) return;
        status = document.createElement("p");
        status.setAttribute("data-form-status", "");
        status.setAttribute("role", "status");
        status.className = "note";
        form.appendChild(status);
      }
      status.textContent = message;
      status.hidden = !message;
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (sending) return;
      const fd = new FormData(form);
      for (const k of ["fi-sender-fullName", "fi-sender-firstName", "fi-sender-lastName"]) {
        const v = fd.get(k);
        if (typeof v === "string") fd.set(k, v.replace(/[\u2018\u2019]/g, "'"));
      }
      let bytes = 0;
      for (const value of fd.values()) if (value instanceof File) bytes += value.size;
      if (bytes > 24 * 1024 * 1024) {
        showStatus("Files must total 24 MB or less.");
        return;
      }
      showStatus("");
      sending = true;
      let redirected = false;
      try {
        buttons.forEach((b) => (b.disabled = true));
        if (!forminit) forminit = new Forminit();
        const { data, error } = await forminit.submit(FORM_ID, fd);
        if (error || typeof data?.hashId !== "string") {
          console.error("Forminit:", error ?? data);
          showStatus(errorText(error));
          return;
        }
        window.location.assign("https://houstonfieldarc.com/thanks.html");
        redirected = true;
      } catch (err) {
        console.error("Forminit:", err);
        showStatus("Something went wrong. Please try again or call us at (281) 940-6521.");
      } finally {
        if (!redirected) {
          sending = false;
          buttons.forEach((b) => (b.disabled = false));
        }
      }
    });

    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        sending = false;
        buttons.forEach((b) => (b.disabled = false));
      }
    });
  }
})();
