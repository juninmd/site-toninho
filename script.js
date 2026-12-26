// Hoje no relógio de quem visita; toISOString usaria UTC e pularia um dia à noite no Brasil.
function todayISO(now = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// Celular com 9 dígitos ou fixo com 8. Número colado com +55 perde só o código do país.
function formatPhone(text) {
  let digits = text.replace(/\D/g, "");
  if (digits.length > 11 && digits.startsWith("55")) digits = digits.slice(2);
  digits = digits.slice(0, 11);
  if (digits.length <= 2) return digits;
  const split = digits.length === 11 ? 7 : 6;
  const tail = digits.length > 6 ? `-${digits.slice(split)}` : "";
  return `(${digits.slice(0, 2)}) ${digits.slice(2, split)}${tail}`;
}

// --- Configurações do Site ---
const CONFIG = {
  // Número de WhatsApp principal para receber os contatos.
  // Formato: DDI + DDD + Número (ex: 5516999999999)
  whatsappNumber: "5516999999999",
};

window.selectPackage = function (pacoteName) {
  const select = document.getElementById("pacote-select");
  if (select) {
    select.value = pacoteName;
    const contactSection = document.getElementById("contato");
    if (contactSection) {
      contactSection.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    }
  }
};

document.addEventListener("DOMContentLoaded", () => {
  // --- Portfolio Filtering ---
  const filterBtns = document.querySelectorAll(".filter-btn");
  const portfolioItems = document.querySelectorAll(".portfolio-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Remove active from all
      filterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");

      const filter = btn.getAttribute("data-filter");

      portfolioItems.forEach((item) => {
        const category = item.getAttribute("data-category");
        if (filter === "all" || category === filter) {
          item.style.display = "block";
        } else {
          item.style.display = "none";
        }
      });
    });
  });

  // Com uma janela aberta, o resto da página sai do Tab e do leitor de tela
  const setModal = (dialog, open) => {
    for (const el of document.body.children) {
      if (el !== dialog && !["SCRIPT", "STYLE"].includes(el.tagName)) el.inert = open;
    }
  };

  // --- Lightbox Implementation ---
  const lightbox = document.createElement("div");
  lightbox.id = "lightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.setAttribute("aria-label", "Foto do portfólio");

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.classList.add("close-lightbox");
  closeBtn.innerHTML = "&times;";
  closeBtn.setAttribute("aria-label", "Fechar Galeria");
  lightbox.appendChild(closeBtn);

  const ctaBtn = document.createElement("a");
  ctaBtn.classList.add("lightbox-cta");
  const ctaIcon = document.createElement("i");
  ctaIcon.classList.add("fab", "fa-whatsapp");
  ctaBtn.append(ctaIcon, " Garantir minha data no WhatsApp");
  ctaBtn.target = "_blank";
  ctaBtn.rel = "noopener noreferrer";
  lightbox.appendChild(ctaBtn);

  document.body.appendChild(lightbox);

  // Use .portfolio-card click to handle overlay issues
  const cards = document.querySelectorAll(".portfolio-card");
  let opener = null;
  const closeLightbox = () => {
    lightbox.classList.remove("active");
    setModal(lightbox, false);
    // Back to the card that opened it, so keyboard users keep their place
    opener?.focus();
    opener = null;
  };
  cards.forEach((card) => {
    // Cards are <article>: without this they can only be opened with a mouse
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.click();
      }
    });
    card.addEventListener("click", () => {
      const img = card.querySelector("img");
      const title = card.querySelector("h3")
        ? card.querySelector("h3").innerText
        : "esta foto";
      if (img) {
        lightbox.classList.add("active");
        const newImg = document.createElement("img");
        newImg.src = img.src;
        newImg.alt = img.alt || title;

        // Clear previous image
        const oldImg = lightbox.querySelector("img");
        if (oldImg) {
          lightbox.removeChild(oldImg);
        }

        lightbox.appendChild(newImg);

        // Update CTA link specifically for this photo
        const msg = encodeURIComponent(
          `Olá, estava olhando o portfólio no site e amei a foto "${title}". Gostaria de um orçamento!`,
        );
        ctaBtn.href = `https://wa.me/${CONFIG.whatsappNumber}?text=${msg}`;
        opener = card;
        setModal(lightbox, true);
        closeBtn.focus();
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("active")) closeLightbox();
  });

  // Close lightbox on click outside image or close button
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox || e.target === closeBtn) {
      closeLightbox();
    }
  });

  // --- Multi-step Form Logic ---
  const form = document.querySelector('form[name="contato"]');
  if (form) {
    const steps = form.querySelectorAll(".form-step");
    const indicators = form.querySelectorAll(".step-indicator");
    const nextBtns = form.querySelectorAll(".btn-next");
    const prevBtns = form.querySelectorAll(".btn-prev");
    let currentStep = 0;

    function showStep(stepIndex) {
      steps.forEach((step, index) => {
        step.classList.toggle("active", index === stepIndex);
      });
      indicators.forEach((indicator, index) => {
        indicator.classList.toggle("active", index === stepIndex);
        indicator.classList.toggle("completed", index < stepIndex);
      });
    }

    function validateStep(stepIndex) {
      const currentStepEl = steps[stepIndex];
      const inputs = currentStepEl.querySelectorAll(
        "input[required], select[required], textarea[required]",
      );
      // Só o primeiro: avisar todos de uma vez leva o foco e o balão para o último campo
      const firstInvalid = [...inputs].find((input) => !input.checkValidity());
      firstInvalid?.reportValidity();
      return !firstInvalid;
    }

    nextBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (validateStep(currentStep)) {
          currentStep++;
          if (currentStep >= steps.length) currentStep = steps.length - 1;
          showStep(currentStep);
        }
      });
    });

    prevBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        currentStep--;
        if (currentStep < 0) currentStep = 0;
        showStep(currentStep);
      });
    });

    const dateInput = form.querySelector('input[name="data"]');
    if (dateInput) dateInput.min = todayISO();

    // WhatsApp Input Formatting Mask
    const whatsappInput = form.querySelector('input[name="whatsapp"]');
    if (whatsappInput) {
      whatsappInput.addEventListener("input", (e) => {
        e.target.value = formatPhone(e.target.value);
      });
    }

    // Form Dual Capture Logic
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      if (currentStep < steps.length - 1) {
        const nextBtn = steps[currentStep].querySelector(".btn-next");
        if (nextBtn) nextBtn.click();
        return;
      }

      // O form usa novalidate para permitir avançar com Enter entre etapas,
      // então a última etapa precisa validar aqui antes de enviar.
      if (!validateStep(currentStep)) return;

      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
      submitBtn.disabled = true;

      const formData = new FormData(form);

      // Submit to Netlify first (hidden)
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(formData).toString(),
      })
        .then(() => {
          // Construct WhatsApp Message
          const nome = formData.get("nome");
          const data = formData.get("data") || "Data a definir";
          const local = formData.get("local") || "Local a definir";
          const tipo = formData.get("evento");
          const orcamento = formData.get("orcamento");
          const pacote = formData.get("pacote");
          const sonho = formData.get("sonho");
          const origem = formData.get("origem");
          const msgUser = formData.get("mensagem");

          let message = `Olá, sou *${nome}*. Gostaria de uma proposta VIP para *${tipo}*.\n\n📅 Data: *${data}*\n📍 Local: *${local}*`;

          if (orcamento) {
            message += `\n💰 Investimento: *${orcamento}*`;
          }

          if (pacote && pacote !== "Ainda não decidi") {
            message += `\n📦 Coleção de interesse: *${pacote}*`;
          }

          if (sonho) {
            message += `\n\n✨ *Meu Sonho:* ${sonho}`;
          }

          if (origem && origem !== "Selecione") {
            message += `\n\n📢 *Conheceu por:* ${origem}`;
          }

          if (msgUser) {
            message += `\n\n💬 *Obs:* ${msgUser}`;
          }

          const whatsappUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;

          // Conversion Tracking Placeholders
          const orcamentoValue = orcamento
            ? parseFloat(orcamento.split("-")[0].replace(/\D/g, "")) || 0
            : 0;

          if (typeof gtag === "function") {
            gtag("event", "generate_lead", {
              event_category: "engagement",
              event_label: pacote || "Contato Geral",
              value: orcamentoValue,
            });
          }
          if (typeof fbq === "function") {
            fbq("track", "Lead", {
              content_name: pacote || "Contato Geral",
              value: orcamentoValue,
              currency: "BRL",
            });
          }

          // Open WhatsApp
          window.open(whatsappUrl, "_blank");

          // Update UI
          form.innerHTML = `
          <div class="success-message" style="text-align: center; padding: 20px;">
            <h3 style="color: var(--gold-strong);">Solicitação Recebida!</h3>
            <p>Se o WhatsApp não abriu automaticamente, <a href="${whatsappUrl}" target="_blank" style="text-decoration: underline;">clique aqui</a>.</p>
          </div>
        `;
        })
        .catch((error) => {
          console.error("Submission error (Netlify):", error);
          // Fallback: Construct message and open WhatsApp anyway
          const nome = formData.get("nome");
          const whatsappUrl = `https://wa.me/${CONFIG.whatsappNumber}?text=Ol%C3%A1%2C%20sou%20${encodeURIComponent(nome)}.%20Tive%20um%20problema%20no%20envio%20do%20form%2C%20mas%20gostaria%20de%20um%20or%C3%A7amento.`;
          window.open(whatsappUrl, "_blank");

          form.innerHTML = `
          <div class="success-message" style="text-align: center; padding: 20px;">
            <h3 style="color: var(--gold-strong);">Redirecionando...</h3>
            <p>Houve um erro no nosso servidor, mas estamos te levando para o WhatsApp!</p>
            <p><a href="${whatsappUrl}" target="_blank" style="text-decoration: underline;">Clique aqui se não abrir.</a></p>
          </div>
        `;
        });
    });
  }

  // --- Exit Intent Popup Logic ---
  let exitPopupShown = false;
  let focusBefore = null;
  const exitPopup = document.getElementById("exit-popup");
  const closeExitPopupBtn = document.getElementById("close-exit-popup");
  const exitPopupFormLink = document.getElementById("exit-popup-form-link");

  if (exitPopup && closeExitPopupBtn) {
    // Show popup when mouse leaves the viewport at the top
    document.addEventListener("mouseleave", (e) => {
      if (e.clientY <= 0 && !exitPopupShown && !lightbox.classList.contains("active")) {
        focusBefore = document.activeElement;
        exitPopup.classList.add("show");
        exitPopupShown = true;
        setModal(exitPopup, true);
        closeExitPopupBtn.focus();
      }
    });

    // Close popup logic
    const closePopup = () => {
      if (!exitPopup.classList.contains("show")) return;
      exitPopup.classList.remove("show");
      setModal(exitPopup, false);
      focusBefore?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closePopup();
    });

    closeExitPopupBtn.addEventListener("click", closePopup);

    if (exitPopupFormLink) {
        exitPopupFormLink.addEventListener("click", closePopup);
    }

    // Close when clicking outside the content
    exitPopup.addEventListener("click", (e) => {
      if (e.target === exitPopup) {
        closePopup();
      }
    });
  }

  // --- Countdown Timer Logic ---
  const timerElement = document.getElementById("countdown-timer");
  if (timerElement) {
    const DEADLINE_KEY = "toninho_countdown_deadline";
    const storedDeadline = Number(sessionStorage.getItem(DEADLINE_KEY));
    const deadline =
      Number.isFinite(storedDeadline) && storedDeadline > 0
        ? storedDeadline
        : Date.now() + 30 * 60 * 1000;
    sessionStorage.setItem(DEADLINE_KEY, String(deadline));

    const remainingSeconds = () =>
      Math.max(0, Math.ceil((deadline - Date.now()) / 1000));

    let timerInterval = null;
    const updateTimer = () => {
      const remaining = remainingSeconds();
      if (remaining === 0) {
        timerElement.textContent = "Expirado";
        if (timerInterval !== null) clearInterval(timerInterval);
        return;
      }
      const minutes = Math.floor(remaining / 60);
      const seconds = String(remaining % 60).padStart(2, "0");
      timerElement.textContent = `${minutes}:${seconds}`;
    };

    updateTimer();
    if (remainingSeconds() > 0) {
      timerInterval = setInterval(updateTimer, 1000);
    }
  }

});
