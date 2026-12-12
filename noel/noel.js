"use strict";

const byId = id => document.getElementById(id);
const stars = byId("stars");
const motion = byId("motion");
const film = byId("film");
const video = byId("video");
const gallery = byId("gallery");
const share = byId("share");
const link = document.querySelector('link[rel="canonical"]').href;
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
let animate = !reduced.matches && !navigator.connection?.saveData;
let timer;

function updateSky() {
  motion.setAttribute("aria-label", animate ? "Suspendre l’animation du sapin" : "Animer le sapin");
  motion.querySelector("path").setAttribute("d", animate ? "M9 6v12M15 6v12" : "M8 5l10 7-10 7Z");
  if (!animate || document.hidden || document.querySelector("dialog[open]")) {
    stars.pause();
    return;
  }
  if (!stars.hasAttribute("src")) stars.src = "lumieres.mp4";
  stars.muted = true;
  stars.play().catch(error => {
    if (error.name === "AbortError") return;
    animate = false;
    updateSky();
  });
}

function popup(dialog) {
  dialog.showModal();
  updateSky();
}

function start(event) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const at = Number(event.currentTarget.dataset.at || 0);
  if (gallery.open) gallery.close();
  popup(film);
  if (video.readyState >= 1) video.currentTime = at;
  else video.onloadedmetadata = () => {
    video.onloadedmetadata = null;
    if (film.open && at > 0) video.currentTime = at;
  };
  video.play().catch(() => {
    // Les commandes natives restent accessibles si la lecture automatique est bloquée.
  });
}

for (const dialog of document.querySelectorAll("dialog")) {
  dialog.querySelector(".close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (dialog === film && !film.open) {
      video.pause();
      video.onloadedmetadata = null;
    }
    updateSky();
  });
}

if (typeof film.showModal === "function") {
  byId("open-film").addEventListener("click", start);
  byId("open-gallery").hidden = false;
  byId("open-gallery").addEventListener("click", () => popup(gallery));
  gallery.querySelectorAll("a").forEach(art => art.addEventListener("click", start));
}
motion.hidden = false;
motion.addEventListener("click", () => {
  animate = !animate;
  updateSky();
});
reduced.addEventListener?.("change", () => {
  animate = !reduced.matches && !navigator.connection?.saveData;
  updateSky();
});
document.addEventListener("visibilitychange", updateSky);
updateSky();

share.hidden = false;
share.addEventListener("click", async () => {
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, url: link });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(link);
    byId("status").textContent = "Lien du film copié";
    clearTimeout(timer);
    timer = setTimeout(() => { byId("status").textContent = ""; }, 3200);
  } catch {
    if (typeof film.showModal !== "function") {
      window.prompt("Copiez le lien du film", link);
      return;
    }
    byId("address").value = link;
    popup(byId("link"));
    byId("address").select();
  }
});
