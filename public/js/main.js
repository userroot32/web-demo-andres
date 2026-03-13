/**
 * main.js - Scripts de la web personal
 *
 * Vanilla JS (sin dependencias externas = más seguro y más rápido)
 */

"use strict";

// ── Marcar enlace activo en la navegación ──────────────────────────────────
(function markActiveNav() {
  const currentPath = window.location.pathname.replace(/\/$/, "") || "/";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const linkPath = new URL(link.href).pathname.replace(/\/$/, "") || "/";
    if (linkPath === currentPath) {
      link.setAttribute("aria-current", "page");
    }
  });
})();

// ── Animación de typing en el hero ────────────────────────────────────────
(function typingEffect() {
  const target = document.getElementById("typing-text");
  if (!target) return;

  const lines = [
    "nmap -sV --script vuln target.htb",
    "hashcat -m 0 hashes.txt rockyou.txt",
    "python3 exploit.py --target 10.0.0.1",
    "wireshark -i eth0 -k",
  ];

  let lineIdx = 0;
  let charIdx = 0;
  let deleting = false;
  let pause = 0;

  function type() {
    const current = lines[lineIdx];

    if (pause > 0) {
      pause--;
      setTimeout(type, 50);
      return;
    }

    if (!deleting) {
      target.textContent = current.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === current.length) {
        deleting = true;
        pause = 30; // pausa antes de borrar
      }
    } else {
      target.textContent = current.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting = false;
        lineIdx = (lineIdx + 1) % lines.length;
        pause = 10;
      }
    }

    setTimeout(type, deleting ? 40 : 75);
  }

  type();
})();

// ── Intersection Observer: animar cards al entrar en viewport ─────────────
(function animateCards() {
  if (!("IntersectionObserver" in window)) return;

  const cards = document.querySelectorAll(".card, .tip, .resource-list li");
  cards.forEach((el) => {
    el.style.opacity = "0";
    el.style.transform = "translateY(20px)";
    el.style.transition = "opacity .4s ease, transform .4s ease";
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0)";
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  cards.forEach((el) => observer.observe(el));
})();

// ── Copiar al portapapeles ─────────────────────────────────────────────────
function copyToClipboard(text, btn) {
  if (!navigator.clipboard) return;
  navigator.clipboard.writeText(text).then(() => {
    const original = btn.textContent;
    btn.textContent = "¡Copiado!";
    setTimeout(() => { btn.textContent = original; }, 1500);
  });
}

// Asignar a todos los botones con data-copy
document.querySelectorAll("[data-copy]").forEach((btn) => {
  btn.addEventListener("click", () => {
    copyToClipboard(btn.dataset.copy, btn);
  });
});
