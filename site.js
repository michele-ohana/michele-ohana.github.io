const film = document.querySelector("#film");
const video = document.querySelector("#video");
const openFilm = document.querySelector("#open-film");
const closeFilm = document.querySelector("#close-film");
const share = document.querySelector("#share");
const shareDialog = document.querySelector("#share-dialog");
const shareUrl = document.querySelector("#share-url");
const statusMessage = document.querySelector("#status");
const pageUrl = document.querySelector('link[rel="canonical"]').href;
const works = document.querySelector("#oeuvres").track;
const activePiece = document.querySelector("#active-piece");
const fullPiece = document.querySelector("#full-piece");
works.mode = "hidden";
function displayPiece() {
  const cue = works.activeCues?.[0];
  if (!cue) return;
  const piece = JSON.parse(cue.text);
  activePiece.textContent = piece.title + " · " + piece.composer;
  fullPiece.href = "https://www.youtube.com/watch?v=" + encodeURIComponent(piece.video);
}
works.addEventListener("cuechange", displayPiece);
video.addEventListener("seeked", displayPiece);
document.querySelector("#oeuvres").addEventListener("load", displayPiece);

if (typeof film.showModal === "function") {
  openFilm.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    film.showModal();
    if (video.ended) video.currentTime = 0;
    video.play().catch(() => video.focus());
  });
  closeFilm.addEventListener("click", () => film.close());
  film.addEventListener("close", () => {
    video.pause();
    openFilm.focus();
  });
  film.addEventListener("click", (event) => {
    if (event.target !== film) return;
    const bounds = film.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) film.close();
  });
}

share.hidden = false;
let messageTimer;
share.addEventListener("click", async () => {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: "Bonne année 2027 · Michèle Ohana", url: pageUrl });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(pageUrl);
    clearTimeout(messageTimer);
    statusMessage.textContent = "Le lien a été copié.";
    messageTimer = setTimeout(() => { statusMessage.textContent = ""; }, 4000);
  } catch {
    if (typeof shareDialog.showModal !== "function") {
      window.prompt("Lien à copier", pageUrl);
      return;
    }
    shareUrl.value = pageUrl;
    shareDialog.showModal();
    shareUrl.focus();
    shareUrl.select();
  }
});
