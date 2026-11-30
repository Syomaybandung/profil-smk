const navbar = document.querySelector(".navbar");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
const backToTop = document.querySelector(".back-to-top");

navbar.addEventListener("pointermove", (event) => {
  const bounds = navbar.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * 100;
  const y = ((event.clientY - bounds.top) / bounds.height) * 100;

  navbar.style.setProperty("--lens-x", `${Math.max(0, Math.min(100, x))}%`);
  navbar.style.setProperty("--lens-y", `${Math.max(0, Math.min(100, y))}%`);
});

navbar.addEventListener("pointerleave", () => {
  navbar.style.setProperty("--lens-x", "50%");
  navbar.style.setProperty("--lens-y", "35%");
});

const navigationItems = Array.from(navLinks.querySelectorAll('a[href^="#"]'));
const navigationLinksById = new Map(
  navigationItems.map((link) => [link.hash.slice(1), link]),
);

function setActiveNavigation(id) {
  navigationItems.forEach((link) => {
    const isActive = link.hash === `#${id}`;
    link.classList.toggle("is-active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function closeMobileNavigation() {
  navbar.classList.remove("is-menu-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Buka navigasi");
}

navToggle.addEventListener("click", () => {
  const isOpen = navbar.classList.toggle("is-menu-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute(
    "aria-label",
    isOpen ? "Tutup navigasi" : "Buka navigasi",
  );
});

navLinks.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;

  setActiveNavigation(link.hash.slice(1));
  closeMobileNavigation();
});

document.addEventListener("click", (event) => {
  if (!navbar.contains(event.target)) {
    closeMobileNavigation();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMobileNavigation();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 760) {
    closeMobileNavigation();
  }
});

const navigationSections = Array.from(navigationLinksById.keys())
  .map((id) => document.getElementById(id))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const navigationObserver = new IntersectionObserver(
    (entries) => {
      const visibleSections = entries.filter((entry) => entry.isIntersecting);
      if (visibleSections.length === 0) return;

      const viewportAnchor = window.innerHeight * 0.375;
      const activeSection = visibleSections.reduce(
        (closest, entry) => {
          const distance = Math.abs(
            entry.boundingClientRect.top - viewportAnchor,
          );
          return distance < closest.distance ? { entry, distance } : closest;
        },
        {
          entry: visibleSections[0],
          distance: Math.abs(
            visibleSections[0].boundingClientRect.top - viewportAnchor,
          ),
        },
      );

      setActiveNavigation(activeSection.entry.target.id);
    },
    {
      rootMargin: "-30% 0px -55% 0px",
      threshold: 0,
    },
  );

  navigationSections.forEach((section) => navigationObserver.observe(section));
}

function updateScrollControls() {
  const isScrolled = window.scrollY > 40;
  navbar.classList.toggle("is-scrolled", isScrolled);
  backToTop.hidden = window.scrollY < 320;
}

window.addEventListener("scroll", updateScrollControls, { passive: true });
updateScrollControls();

backToTop.addEventListener("click", () => {
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
  window.scrollTo({ top: 0, behavior });
});

const achievementGrid = document.querySelector("#achievement-grid");
const achievementToggle = document.querySelector(".achievement-toggle");
const achievementCards = Array.from(
  achievementGrid.querySelectorAll(".achievement-card"),
);
const initiallyVisibleAchievements = 3;

if (achievementCards.length > initiallyVisibleAchievements) {
  achievementCards.slice(initiallyVisibleAchievements).forEach((card) => {
    card.hidden = true;
  });
  achievementToggle.hidden = false;

  achievementToggle.addEventListener("click", () => {
    const isExpanded =
      achievementToggle.getAttribute("aria-expanded") === "true";
    achievementCards.slice(initiallyVisibleAchievements).forEach((card) => {
      card.hidden = isExpanded;
    });
    achievementToggle.setAttribute("aria-expanded", String(!isExpanded));
    achievementToggle.textContent = isExpanded
      ? "Lihat selengkapnya"
      : "Tampilkan lebih sedikit";
  });
}

const lightbox = document.querySelector(".lightbox");
const lightboxImage = lightbox.querySelector(".lightbox-image");
const lightboxCaption = lightbox.querySelector(".lightbox-caption");
const lightboxClose = lightbox.querySelector(".lightbox-close");
const achievementImages = Array.from(
  achievementGrid.querySelectorAll(".achievement-image"),
);

function openLightbox(image) {
  lightboxImage.src = image.currentSrc || image.src;
  lightboxImage.alt = image.alt;
  lightboxCaption.textContent = image.alt;
  lightbox.showModal();
}

achievementImages.forEach((image) => {
  image.tabIndex = 0;
  image.setAttribute("role", "button");
  image.setAttribute("aria-label", `Perbesar foto: ${image.alt}`);
});

achievementGrid.addEventListener("click", (event) => {
  const image = event.target.closest(".achievement-image");
  if (image && achievementGrid.contains(image)) {
    openLightbox(image);
  }
});

achievementGrid.addEventListener("keydown", (event) => {
  const image = event.target.closest(".achievement-image");
  if (!image || !["Enter", " "].includes(event.key)) return;

  event.preventDefault();
  openLightbox(image);
});

lightboxClose.addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    lightbox.close();
  }
});

document.querySelector("#current-year").textContent = new Date().getFullYear();

if (
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  "IntersectionObserver" in window
) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
    },
  );

  document.querySelectorAll(".card").forEach((card) => {
    card.classList.add("reveal");
    revealObserver.observe(card);
  });
}

const ppdbForm = document.querySelector("#ppdb-form");
const ppdbFormStatus = document.querySelector("#ppdb-form-status");

if (ppdbForm) {
  ppdbForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!ppdbForm.checkValidity()) {
      ppdbForm.reportValidity();
      return;
    }

    const data = new FormData(ppdbForm);
    const berkas = data.getAll("berkas");
    const subject = `Pendaftaran PPDB - ${data.get("nama")}`;
    const body = [
      "PENDAFTARAN PPDB SMK BRANTAS KARANGKATES",
      "",
      `Nama: ${data.get("nama")}`,
      `NISN: ${data.get("nisn")}`,
      `Tanggal lahir: ${data.get("lahir")}`,
      `Jenis kelamin: ${data.get("jenis_kelamin")}`,
      `Asal sekolah: ${data.get("asal_sekolah")}`,
      `Jurusan: ${data.get("jurusan")}`,
      `Jalur: ${data.get("jalur")}`,
      `Nomor telepon/WhatsApp: ${data.get("telepon")}`,
      `Alamat: ${data.get("alamat")}`,
      `Berkas: ${berkas.join(", ") || "Belum dicentang"}`,
      `Catatan: ${data.get("catatan") || "-"}`,
    ].join("\n");

    ppdbFormStatus.textContent = "Data siap dikirim melalui aplikasi email...";
    window.location.href = `mailto:smk.brantasmalang@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}
