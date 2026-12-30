const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector("#nav-menu");
const navLinks = document.querySelectorAll(".nav-links a");
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");
const yearEl = document.querySelector("#year");

if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
}

function setMenu(open) {
    menuToggle.classList.toggle("is-open", open);
    navMenu.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
        setMenu(!navMenu.classList.contains("is-open"));
    });

    navLinks.forEach((link) => {
        link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            setMenu(false);
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 768) {
            setMenu(false);
        }
    });
}

if (contactForm && formStatus) {
    const submitBtn = contactForm.querySelector("button[type='submit']");
    const recipient = "kumarmanjit9473@gmail.com";

    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        formStatus.classList.remove("is-error", "is-success");

        if (!contactForm.checkValidity()) {
            formStatus.classList.add("is-error");
            formStatus.textContent = "Please fill in your name, email, and message.";
            contactForm.reportValidity();
            return;
        }

        const name = document.querySelector("#Name").value.trim();
        const email = document.querySelector("#Email").value.trim();
        const message = document.querySelector("#Message").value.trim();
        const honey = contactForm.querySelector("[name='_honey']");

        if (honey && honey.value) {
            return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
        formStatus.textContent = "Sending your message...";

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 60000);

        try {
            const response = await fetch(`https://formsubmit.co/ajax/${recipient}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },
                body: JSON.stringify({
                    Name: name,
                    Email: email,
                    Message: message,
                    _subject: `Portfolio message from ${name}`,
                    _template: "table",
                    _captcha: "false",
                    _replyto: email
                }),
                signal: controller.signal
            });

            const data = await response.json();
            const sent = data.success === true || data.success === "true";
            const serviceMessage = String(data.message || "");

            if (!response.ok || !sent) {
                throw new Error(serviceMessage || "Unable to send message");
            }

            formStatus.classList.add("is-success");
            formStatus.textContent = `Thanks, ${name}. Your message was sent to my email.`;
            contactForm.reset();
        } catch (error) {
            const needsActivation = /activat/i.test(error.message || "");
            formStatus.classList.add(needsActivation ? "is-success" : "is-error");

            if (needsActivation) {
                formStatus.textContent = `Check ${recipient} (including spam) for the FormSubmit activation email, then click Activate Form. After that, messages from this form will arrive in that inbox.`;
            } else if (error.name === "AbortError") {
                formStatus.textContent = `The send timed out. Please try again, or email ${recipient} directly.`;
            } else {
                formStatus.textContent = error.message && error.message !== "Failed to fetch"
                    ? error.message
                    : `Could not send the message. Please email ${recipient} directly.`;
            }
        } finally {
            clearTimeout(timeoutId);
            submitBtn.disabled = false;
            submitBtn.textContent = "Send Message";
        }
    });
}
