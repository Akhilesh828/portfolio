/* Escape untrusted text before inserting it into HTML templates. */
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

if (window.emailjs && typeof window.emailjs.init === "function") {
  window.emailjs.init("X4Giq9uoOBYyiTnre");
}

document.addEventListener("DOMContentLoaded", () => {

  /* ================= MENU + OVERLAY ================= */
  const menu = document.getElementById("menu");
  const navbar = document.querySelector(".navbar");
  const overlay = document.getElementById("nav-overlay");

  function closeMenu() {
    menu?.classList.remove("fa-times");
    menu?.classList.add("fa-bars");
    menu?.setAttribute("aria-expanded", "false");
    menu?.setAttribute("aria-label", "Open navigation menu");
    navbar?.classList.remove("nav-toggle");
    overlay?.classList.remove("active");
    document.body.classList.remove("no-scroll");
  }

  menu?.addEventListener("click", () => {
    const isOpen = navbar?.classList.toggle("nav-toggle") ?? false;
    menu.classList.toggle("fa-times", isOpen);
    menu.classList.toggle("fa-bars", !isOpen);
    menu.setAttribute("aria-expanded", String(isOpen));
    menu.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    overlay?.classList.toggle("active", isOpen);
    document.body.classList.toggle("no-scroll", isOpen);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && navbar?.classList.contains("nav-toggle")) {
      closeMenu();
      menu?.focus();
    }
  });

  overlay?.addEventListener("click", closeMenu);

  document.querySelectorAll(".navbar a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });


  /* ================= SCROLL HANDLER ================= */
  const scrollTopBtn = document.querySelector("#scroll-top");
  const pageHeader = document.querySelector("header");
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".navbar a");
  let scrollFramePending = false;

  function handleScroll() {
    // Close the mobile menu only when it is actually open.
    if (navbar?.classList.contains("nav-toggle")) {
      closeMenu();
    }

    const scrollY = window.scrollY;
    scrollTopBtn?.classList.toggle("active", scrollY > 60);
    pageHeader?.classList.toggle("scrolled", scrollY > 50);

    // Scroll spy: reuse cached sections and navigation links.
    let activeSectionId = null;

    sections.forEach(section => {
      const top = section.offsetTop - 200;
      const bottom = top + section.offsetHeight;

      if (scrollY > top && scrollY < bottom) {
        activeSectionId = section.id;
      }
    });

    navLinks.forEach(link => {
      const isActive = activeSectionId !== null &&
        link.getAttribute("href") === `#${activeSectionId}`;
      link.classList.toggle("active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function scheduleScrollUpdate() {
    if (scrollFramePending) return;

    scrollFramePending = true;
    requestAnimationFrame(() => {
      handleScroll();
      scrollFramePending = false;
    });
  }

  window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
  window.addEventListener("load", handleScroll);
  handleScroll();

  /* ================= SMOOTH SCROLL ================= */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      if (!href || href === "#") return;
      e.preventDefault();

      const headerHeight = document.querySelector("header")?.offsetHeight || 0;

      const target = document.getElementById(href.slice(1));

      if (target) {
        window.scrollTo({
          top: target.offsetTop - headerHeight,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth"
        });
      }
    });
  });


  /* ================= TYPED JS ================= */
  if (window.Typed && document.querySelector(".typing-text") &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    new Typed(".typing-text", {
      strings: [
        "Data Engineer",
        "Snowflake Developer",
        "Databricks Data Engineer",
        "Databricks Developer",
        "Azure Data Engineer",
        "Cloud Data Engineer",
        "ETL Pipeline Builder",
        "SQL Developer"
      ],
      loop: true,
      typeSpeed: 50,
      backSpeed: 25,
      backDelay: 500,
    });
  }


  /* ================= SHOW PROJECTS ================= */
function showProjects(projects) {
  const projectsContainer = document.querySelector("#work .box-container");
  if (!projectsContainer || !Array.isArray(projects)) return;

  const visibleProjects = projects
    .filter(project => project && typeof project === "object" && !Array.isArray(project))
    .slice(0, 5)
    .filter(project => !Array.isArray(project.category) || !project.category.includes("android"));

  const projectHTML = visibleProjects
    .map((project, index) => {

      const title = escapeHTML(project.title || "Project");
      const highlights = Array.isArray(project.highlights)
        ? project.highlights.filter(item => typeof item === "string").slice(0, 4)
        : [];
      const tech = Array.isArray(project.tech)
        ? project.tech.filter(item => typeof item === "string")
        : [];
      const categories = Array.isArray(project.category)
        ? project.category.filter(item => typeof item === "string")
        : [];

      return `
        <div class="box tilt"
             data-category="${escapeHTML(categories.join(" ") || 'all')}">

          <img src="./assets/images/projects/${/^[a-zA-Z0-9_-]+$/.test(project.image || "") ? project.image : ""}.png" alt="${title}" loading="lazy" decoding="async" draggable="false" />

          <div class="content">

            <div class="project-card-copy">
              <h3>${title}</h3>
              <ul class="highlights project-card-points" aria-label="Project highlights">
                ${(Array.isArray(project.cardPoints) ? project.cardPoints : highlights).slice(0, 4).map(point => `<li>${escapeHTML(point)}</li>`).join("")}
              </ul>
            </div>

            <div class="project-card-actions">
              <div class="tech">
                ${(Array.isArray(project.cardTech) ? project.cardTech : tech).map(t => `<span>${escapeHTML(t)}</span>`).join("")}
              </div>

              <button class="view-btn" data-index="${index}">
                View Details →
              </button>
            </div>

          </div>
        </div>
      `;
    })
    .join("");

  projectsContainer.innerHTML = projectHTML;

  // ✅ FIX: inside function (projects available)
  document.querySelectorAll(".view-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const index = btn.getAttribute("data-index");
      openProjectModal(visibleProjects[index]);
    });
  });

document.querySelectorAll(".work .box").forEach((box, index) => {
  box.addEventListener("click", () => {

    if (window.innerWidth <= 768) {
      box.classList.toggle("active"); // 🔥 expand card
    } else {
      openProjectModal(visibleProjects[index]);
    }

  });
});



  initTilt();
  revealProjects();
}



function openProjectModal(project) {

  const modal = document.getElementById("projectModal");
  if (!modal || !project) return;

  const architecture = project.architecture?.flow?.join(" → ");
  const tech = project.tech || [];
  const highlights = project.highlights || [];

  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "project-modal-title");
  modal.setAttribute("aria-hidden", "false");

  modal.innerHTML = `
    <div class="modal-content">

      <!-- 🔥 STICKY HEADER -->
      <div class="modal-header">
        <h2 id="project-modal-title">${escapeHTML(project.title)}</h2>
        <button type="button" class="close-btn" aria-label="Close project details">&times;</button>
      </div>

      <div class="modal-body">

        <div class="modal-grid">

          <!-- ================= LEFT ================= -->
          <div class="modal-left">

            <p class="modal-desc">${escapeHTML(project.desc)}</p>

            ${highlights.length ? `
              <h4>✨ Highlights</h4>
              <ul>
                ${highlights.map(h => `<li>✔ ${escapeHTML(h)}</li>`).join("")}
              </ul>
            ` : ""}

            ${project.features ? `
              <h4>🚀 Features</h4>
              <ul>
                ${project.features.map(f => `<li>${escapeHTML(f)}</li>`).join("")}
              </ul>
            ` : ""}

          </div>

          <!-- ================= RIGHT ================= -->
          <div class="modal-right">

            ${project.impact ? `
              <h4>📊 Impact</h4>
              <p>
                ${escapeHTML(project.impact.scale || "")} |
                ${escapeHTML(project.impact.accuracy || "")} |
                ${escapeHTML(project.impact.volume || "")}
              </p>
            ` : ""}

            ${tech.length ? `
              <h4>🛠 Tech Stack</h4>
              <div class="tech">
                ${tech.map(t => `<span>${escapeHTML(t)}</span>`).join("")}
              </div>
            ` : ""}

            ${architecture ? `
              <h4>⚙️ Architecture</h4>
              <p>${escapeHTML(architecture)}</p>
            ` : ""}

            ${project.challenges ? `
              <h4>⚠️ Challenges</h4>
              <ul>
                ${project.challenges.map(c => `<li>${escapeHTML(c)}</li>`).join("")}
              </ul>
            ` : ""}

            ${project.solutions ? `
              <h4>✅ Solutions</h4>
              <ul>
                ${project.solutions.map(s => `<li>${escapeHTML(s)}</li>`).join("")}
              </ul>
            ` : ""}

          </div>

        </div>

      </div>
    </div>
  `;

  modal.classList.add("active");

  // Close controls support both pointer and keyboard interaction.
  const closeButton = modal.querySelector(".close-btn");
  const previousFocus = document.activeElement;
  const closeModal = () => {
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
  };
  closeButton?.focus();

  closeButton?.addEventListener("click", closeModal);

  modal.onkeydown = event => {
    if (event.key === "Escape") {
      closeModal();
      return;
    }

    if (event.key === "Tab") {
      const focusable = modal.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) {
        event.preventDefault();
        modal.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  // Clicking the backdrop closes the dialog.
  modal.onclick = event => {
    if (event.target === modal) closeModal();
  };
}
  /* ================= PROJECT FILTER ================= */

function initProjectFilter() {
  const filterButtons = document.querySelectorAll(".project-filter button");

  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {

      filterButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.getAttribute("data-filter");
      const projectBoxes = document.querySelectorAll(".work .box");

      projectBoxes.forEach(box => {
        const categories = (box.getAttribute("data-category") || "").split(" ");

        if (filter === "all" || categories.includes(filter)) {
          box.style.display = "block";
        } else {
          box.style.display = "none";
        }
      });

    });
  });
}



/* ================= INIT PROJECTS ================= */

fetch("./data/projects.json")
  .then(response => {
    if (!response.ok) throw new Error(`Projects request failed: ${response.status}`);
    return response.json();
  })
  .then(projects => {
    showProjects(projects);
    initProjectFilter();
  })
  .catch(err => console.error("Projects load error:", err));


  


  /* ================= TILT ================= */
  function initTilt() {
    const tiltElements = document.querySelectorAll(".tilt");

    if (tiltElements.length && window.VanillaTilt &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.VanillaTilt.init(tiltElements, { max: 15 });
    }
  }


  /* ================= SCROLL REVEAL ================= */
  function revealProjects() {
    if (!window.ScrollReveal ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const sr = window.ScrollReveal({
      origin: "top",
      distance: "80px",
      duration: 1000,
      reset: false,
    });

    sr.reveal(".work .box", { interval: 200 });
  }

});


/* ================= THEME TOGGLE ================= */
const toggleBtn = document.getElementById("theme-toggle");

if (toggleBtn) {
  toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch (error) {
      console.warn("Theme preference could not be saved:", error);
    }

    toggleBtn.classList.toggle("fa-sun");
    toggleBtn.classList.toggle("fa-moon");
    toggleBtn.setAttribute("aria-pressed", String(isDark));
    toggleBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");

    if (typeof window.initParticles === "function") {
      window.initParticles();
    }
  });
}


/* ================= LOAD SAVED THEME ================= */
window.addEventListener("DOMContentLoaded", () => {
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem("theme");
  } catch (error) {
    console.warn("Saved theme could not be read:", error);
  }

  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    toggleBtn?.classList.add("fa-sun");
    toggleBtn?.classList.remove("fa-moon");
    toggleBtn?.setAttribute("aria-pressed", "true");
    toggleBtn?.setAttribute("aria-label", "Switch to light mode");
  }
});


/* ================= TAB VISIBILITY ================= */
document.addEventListener("visibilitychange", () => {
  const favicon = document.getElementById("favicon");

  if (document.visibilityState === "visible") {
    document.title = "Portfolio | Akhilesh Prajapati";
    favicon && (favicon.href = "assets/images/favicon.png");
  } else {
    document.title = "Come Back To Portfolio";
    favicon && (favicon.href = "assets/images/favhand.png");
  }
});


/* ================= PROFILE IMAGE EFFECT ================= */
const profileImg = document.querySelector(".home .image img");

profileImg?.addEventListener("click", () => {
  profileImg.classList.toggle("active-glow");
});








/* =========================================================
   SMOOTH MAGNETIC BUTTON (NO JITTER 🔥)
   ========================================================= */

const buttons = document.querySelectorAll(".btn");

buttons.forEach(btn => {
  // Avoid pointer-driven movement and ripple effects for reduced-motion users.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let currentX = 0;
  let currentY = 0;
  let targetX = 0;
  let targetY = 0;
  let animationFrame = null;

  const strength = 1.25;
  const ease = 0.18;
  const settleThreshold = 0.1;

  // Preserve the existing resting scale without running an idle animation loop.
  btn.style.transform = "translate(0px, 0px) scale(1.05)";

  function animate() {
    currentX += (targetX - currentX) * ease;
    currentY += (targetY - currentY) * ease;

    const settled =
      Math.abs(targetX - currentX) < settleThreshold &&
      Math.abs(targetY - currentY) < settleThreshold;

    if (settled) {
      currentX = targetX;
      currentY = targetY;
    }

    btn.style.transform = `
      translate(${currentX}px, ${currentY}px)
      scale(1.05)
    `;

    if (settled) {
      animationFrame = null;
    } else {
      animationFrame = requestAnimationFrame(animate);
    }
  }

  function scheduleAnimation() {
    if (animationFrame === null) {
      animationFrame = requestAnimationFrame(animate);
    }
  }

  btn.addEventListener("mousemove", (e) => {
    if (window.innerWidth < 768) return;

    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    /* 🎯 SPOTLIGHT */
    btn.style.setProperty("--x", `${e.clientX - rect.left}px`);
    btn.style.setProperty("--y", `${e.clientY - rect.top}px`);

    targetX = x * strength;
    targetY = y * strength;
    scheduleAnimation();
  });

  btn.addEventListener("mouseleave", () => {
    targetX = 0;
    targetY = 0;
    scheduleAnimation();
  });

  /* ================= RIPPLE ================= */
  btn.addEventListener("click", (e) => {
    const rect = btn.getBoundingClientRect();

    const ripple = document.createElement("span");
    ripple.classList.add("ripple");

    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;

    btn.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
  });

});







const form = document.getElementById("contact-form");
const submitButton = document.getElementById("submit-btn");
const formStatus = document.getElementById("form-status");
const pageLoadTime = Date.now();

if (form && submitButton) {
  let isSending = false;
  const buttonLabel = submitButton.firstChild;

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (isSending) return;

    const honeypot = form.querySelector('[name="company_website"]');
    if ((honeypot && honeypot.value.trim()) || Date.now() - pageLoadTime < 2500) {
      form.reset();
      return;
    }

    if (!window.emailjs || typeof window.emailjs.sendForm !== "function") {
      if (formStatus) {
        formStatus.textContent = "Message service is temporarily unavailable. Please try again later.";
        formStatus.style.color = "#f44336";
        formStatus.style.display = "block";
      }
      return;
    }

    isSending = true;
    submitButton.disabled = true;
    if (buttonLabel && buttonLabel.nodeType === Node.TEXT_NODE) {
      buttonLabel.nodeValue = " Sending...";
    } else {
      submitButton.textContent = "Sending...";
    }
    if (formStatus) formStatus.style.display = "none";

    try {
      await window.emailjs.sendForm("service_vmo93wh", "template_tgycpmv", this);

      if (formStatus) {
        formStatus.textContent = "Message sent successfully 🚀";
        formStatus.style.color = "#4CAF50";
        formStatus.style.display = "block";
      }
      if (buttonLabel && buttonLabel.nodeType === Node.TEXT_NODE) {
        buttonLabel.nodeValue = " Sent ✅ ";
      } else {
        submitButton.textContent = "Sent ✅";
      }
      this.reset();
      submitButton.disabled = false;
    } catch (error) {
      console.error("Contact form submission failed:", error);
      if (buttonLabel && buttonLabel.nodeType === Node.TEXT_NODE) {
        buttonLabel.nodeValue = " Send Message ";
      } else {
        submitButton.textContent = "Send Message";
      }
      submitButton.disabled = false;
      if (formStatus) {
        formStatus.textContent = "Message could not be sent. Please try again.";
        formStatus.style.color = "#f44336";
        formStatus.style.display = "block";
      }
    } finally {
      isSending = false;
    }
  });
}


  /* ================= Skills ================= */
fetch("./data/skills.json")
  .then(response => {
    if (!response.ok) throw new Error(`Skills request failed: ${response.status}`);
    return response.json();
  })
  .then(data => {
    const container = document.getElementById("skills-container");
    if (!container || !Array.isArray(data)) {
      throw new Error("Skills container is missing or skills data is invalid.");
    }

    const cards = data.map(skill => {
      if (!skill || !Array.isArray(skill.tags)) return "";
      const card = document.createElement("div");
      card.classList.add("stack-card");
      card.innerHTML = `
        <h3>${escapeHTML(skill.title || "Skills")}</h3>
        <div class="tags">
          ${skill.tags.map(tag => `<span>${escapeHTML(tag)}</span>`).join("")}
        </div>
      `;
      return card;
    });

    container.replaceChildren(...cards.filter(Boolean));
  })
  .catch(error => console.error("Error loading skills:", error));


  fetch("./data/experiences.json")
  .then(res => {
    if (!res.ok) throw new Error(`Experience request failed: ${res.status}`);
    return res.json();
  })
  .then(data => {
    const container = document.getElementById("experience-container");
    if (!container || !Array.isArray(data)) {
      throw new Error("Experience container is missing or experience data is invalid.");
    }

    const experienceHTML = data
      .filter(exp => exp && typeof exp === "object" && !Array.isArray(exp))
      .map(exp => {
      const sideClass = exp.side === "right" ? "right" : "left";
      const tech = Array.isArray(exp.tech)
        ? exp.tech.filter(item => typeof item === "string")
        : [];
      const points = Array.isArray(exp.points)
        ? exp.points.filter(point => point && typeof point === "object" && !Array.isArray(point))
        : [];

      return `
        <div class="container ${sideClass}">
          <div class="content">
            <div class="tag"><h2>${escapeHTML(exp.company || "")}</h2></div>
            <div class="desc">
              <h3>${escapeHTML(exp.role || "")}</h3>
              <div class="tech-stack" aria-label="Technologies used">
                ${tech.map(item => `<span class="experience-tech">${escapeHTML(item)}</span>`).join("")}
              </div>
              <p class="experience-duration"><i class="far fa-calendar-alt" aria-hidden="true"></i> <span>${escapeHTML(exp.duration || "")}</span></p>
              <div class="exp-content">
                ${points.map(point => `
                  <div class="exp-block">
                    <h4>${escapeHTML(point.title || "")}</h4>
                    <p>${escapeHTML(point.desc || "")}</p>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    container.innerHTML = experienceHTML;
  })
  .catch(err => console.error("Error loading experience:", err));
