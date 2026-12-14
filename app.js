const videosList = document.querySelector("#videos-list");
const homePage = document.querySelector("#home");
const videosPage = document.querySelector("#videos-page");
const videoDetailPage = document.querySelector("#video-detail-page");
const seriesDetailPage = document.querySelector("#series-detail-page");
const seriesDetailPoster = document.querySelector("#series-detail-poster");
const seriesDetailTitle = document.querySelector("#series-detail-title");
const seriesDetailDescription = document.querySelector(
  "#series-detail-description",
);
const seriesDetailBack = document.querySelector("#series-detail-back");
const seriesEpisodesList = document.querySelector("#series-episodes-list");
const videoDetailPoster = document.querySelector("#video-detail-poster");
const videoDetailTitle = document.querySelector("#video-detail-title");
const videoDetailAuthor = document.querySelector("#video-detail-author");
const videoDetailAgeRating = document.querySelector(
  "#video-detail-age-rating",
);
const videoDetailDescription = document.querySelector(
  "#video-detail-description",
);
const videoDetailWatchButton = document.querySelector("#video-detail-watch");
const videoDetailWatchlistButton = document.querySelector(
  "#video-detail-watchlist",
);
const videoDetailBack = document.querySelector("#video-detail-back");
const videoDetailPlayer = document.querySelector("#video-detail-player");
const videoRelatedList = document.querySelector("#video-related-list");
const watchGate = document.querySelector("#watch-gate");
const heroActionButton = document.querySelector("#hero-action-button");
const gateLoginButton = document.querySelector("#gate-login-button");
const homeNavLink = document.querySelector(".primary-nav a[href='#home']");
const filmsNavLink = document.querySelector("#films-nav-link");
const seriesNavLink = document.querySelector("#series-nav-link");
const watchlistNavLink = document.querySelector("#watchlist-nav-link");
const watchlistPage = document.querySelector("#watchlist-page");
const watchlistList = document.querySelector("#watchlist-list");
const watchlistEmpty = document.querySelector("#watchlist-empty");
const searchInput = document.querySelector("#video-search-input");
const catalogHeading = document.querySelector("#catalog-heading");
const catalogKicker = document.querySelector(
  "#videos-page .section-heading .hero-kicker",
);
const clearSearchButton = document.querySelector("#clear-video-search");
const videosSearchEmpty = document.querySelector("#videos-search-empty");
const previousVideosButton = document.querySelector("#previous-videos");
const nextVideosButton = document.querySelector("#next-videos");
const addVideoButton = document.querySelector("#add-video-button");
const addVideoDialog = document.querySelector("#add-video-dialog");
const addVideoForm = document.querySelector("#add-video-form");
const newVideoTitle = document.querySelector("#new-video-title");
const newVideoTitleLabel = document.querySelector("#new-video-title-label");
const newVideoDescription = document.querySelector("#new-video-description");
const newVideoDescriptionLabel = document.querySelector(
  "#new-video-description-label",
);
const newVideoAgeRating = document.querySelector("#new-video-age-rating");
const newVideoUrl = document.querySelector("#new-video-url");
const newVideoPosterUrl = document.querySelector("#new-video-poster-url");
const newVideoBackdropUrl = document.querySelector("#new-video-backdrop-url");
const filmBackdropField = document.querySelector("#film-backdrop-field");
const newVideoPosterLabel = document.querySelector("#new-video-poster-label");
const newVideoPosterHelp = document.querySelector("#new-video-poster-help");
const newContentType = document.querySelector("#new-content-type");
const seriesUploadFields = document.querySelector("#series-upload-fields");
const newSeriesChoice = document.querySelector("#new-series-choice");
const newSeriesBackdropUrl = document.querySelector("#new-series-backdrop-url");
const newSeriesMetadata = document.querySelector("#new-series-metadata");
const newSeriesTitle = document.querySelector("#new-series-title");
const newSeriesDescription = document.querySelector("#new-series-description");
const episodeNumberFields = document.querySelector("#episode-number-fields");
const newSeasonNumber = document.querySelector("#new-season-number");
const newEpisodeNumber = document.querySelector("#new-episode-number");
const videoSaveStatus = document.querySelector("#video-save-status");
const submitAddVideoButton = document.querySelector("#submit-add-video");
const cancelAddVideoButton = document.querySelector("#cancel-add-video");
const accountSummary = document.querySelector("#account-summary");
const accountInfoBar = document.querySelector("#account-info-bar");
const accountInfoName = document.querySelector("#account-info-name");
const accountInfoEmail = document.querySelector("#account-info-email");
const accountStatus = document.querySelector("#account-status");
const accountFields = document.querySelector(".account-fields");
const signInButton = document.querySelector("#sign-in-button");
const signUpButton = document.querySelector("#sign-up-button");
const signOutButton = document.querySelector("#sign-out-button");
const newRecoveryCodeButton = document.querySelector(
  "#new-recovery-code-button",
);
const recoveryCodeResult = document.querySelector(
  "#recovery-code-result",
);
const recoveryCode = document.querySelector("#recovery-code");
const recoveryForm = document.querySelector("#password-recovery-form");
const accountPanel = document.querySelector(".account-panel");
const accountEmail = document.querySelector("#account-email");
const accountPassword = document.querySelector("#account-password");
const accountName = document.querySelector("#account-name");
const installAppButton = document.querySelector("#install-app-button");
const footerLicense = document.querySelector("#footer-license");
const translate = (text) => window.streamxI18n?.translate(text) ?? text;
const videoUploadAllowedEmail = "hendrikbrouns2@hotmail.com";
const allowedAgeRatings = ["AL", "6", "9", "12", "16", "18"];
const configuredUrl = window.STREAMX_SUPABASE_CONFIG?.url?.trim();
const configuredKey = window.STREAMX_SUPABASE_CONFIG?.anonKey?.trim();
const supabaseClient =
  configuredUrl && configuredKey && window.supabase?.createClient
    ? window.supabase.createClient(configuredUrl, configuredKey)
    : null;
let currentUser = null;
let currentDetailVideo = null;
let saveActivePlaybackPosition = () => {};
const videoCards = [];
const renderedUploadedVideoIds = new Set();
const watchlistVideoIds = new Set();
const videoSeriesById = new Map();
const catalogCards = [];
const availabilityCache = new Map();
const playbackSyncQueues = new Map();
let catalogMode = "films";
let catalogLoadPromise = null;
let catalogLoadedFor = null;
let catalogLoadedAt = 0;
let installPromptEvent = null;

try {
  const legacyTokenKeys = [];
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith("streamx.github-token.")) {
      legacyTokenKeys.push(key);
    }
  }
  for (const key of legacyTokenKeys) localStorage.removeItem(key);
} catch (error) {
  console.error("Oude GitHub-token uit browseropslag verwijderen is mislukt:", error);
}

function normalizeSearchText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("nl")
    .trim();
}

function formatPlaybackTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const totalSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = String(totalSeconds % 60).padStart(2, "0");
  if (minutes < 60) return `${minutes}:${remainingSeconds}`;
  const hours = Math.floor(minutes / 60);
  return `${hours}:${String(minutes % 60).padStart(2, "0")}:${remainingSeconds}`;
}

function formatAgeRating(ageRating) {
  return ageRating === "AL" ? "AL" : `${ageRating}+`;
}

function getPlaybackProgressKey(videoId) {
  if (!currentUser?.id || !videoId) return null;
  return `streamx-playback-v1:${currentUser.id}:${videoId}`;
}

function readPlaybackProgress(videoId) {
  const key = getPlaybackProgressKey(videoId);
  if (!key) return null;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (
      !saved ||
      !Number.isFinite(saved.currentTime) ||
      !Number.isFinite(saved.duration) ||
      saved.currentTime <= 0 ||
      saved.duration <= 0
    ) {
      return null;
    }
    return {
      currentTime: saved.currentTime,
      duration: saved.duration,
      updatedAt: Number.isFinite(saved.updatedAt) ? saved.updatedAt : 0,
    };
  } catch (error) {
    console.warn("Kijkvoortgang lezen is mislukt.", error);
    return null;
  }
}

function hasResumablePlaybackProgress(progress) {
  return Boolean(
    progress &&
      Number.isFinite(progress.currentTime) &&
      Number.isFinite(progress.duration) &&
      progress.currentTime > 0 &&
      progress.duration > progress.currentTime + 5,
  );
}

function storePlaybackProgress(videoId, progress) {
  const key = getPlaybackProgressKey(videoId);
  if (!key) return;
  try {
    localStorage.setItem(key, JSON.stringify(progress));
  } catch (error) {
    console.warn("Kijkvoortgang opslaan is mislukt.", error);
  }
}

function queuePlaybackSync(videoId, message, operation, onSuccess = () => {}) {
  if (!supabaseClient || !currentUser) return;
  const userId = currentUser.id;
  const queueKey = `${userId}:${videoId}`;
  const previous = playbackSyncQueues.get(queueKey) || Promise.resolve();
  let queued;
  queued = previous
    .catch(() => {})
    .then(async () => {
      if (currentUser?.id !== userId) return;
      const { data, error } = await operation(userId);
      if (error) throw new Error(error.message);
      onSuccess(data);
    })
    .catch((error) => {
      if (currentUser?.id === userId) {
        setAccountStatus(
          `${message} mislukt: ${error.message || "onbekende fout."}`,
          true,
        );
      }
    })
    .finally(() => {
      if (playbackSyncQueues.get(queueKey) === queued) {
        playbackSyncQueues.delete(queueKey);
      }
    });
  playbackSyncQueues.set(queueKey, queued);
}

function syncPlaybackProgress(videoId, progress) {
  const progressToSync = { ...progress };
  queuePlaybackSync(
    videoId,
    "Kijkvoortgang synchroniseren",
    (userId) =>
      supabaseClient
        .from("video_watch_progress")
        .upsert(
          {
            user_id: userId,
            video_id: videoId,
            position_seconds: progressToSync.currentTime,
            duration_seconds: progressToSync.duration,
          },
          { onConflict: "user_id,video_id" },
        )
        .select("updated_at")
        .single(),
    (data) => {
      const serverUpdatedAt = Date.parse(data?.updated_at);
      const current = readPlaybackProgress(videoId);
      if (
        Number.isFinite(serverUpdatedAt) &&
        current?.updatedAt <= progressToSync.updatedAt
      ) {
        storePlaybackProgress(videoId, {
          ...progressToSync,
          updatedAt: serverUpdatedAt,
        });
      }
    },
  );
}

function deleteRemotePlaybackProgress(videoId) {
  queuePlaybackSync(
    videoId,
    "Kijkvoortgang verwijderen",
    (userId) =>
      supabaseClient
        .from("video_watch_progress")
        .delete()
        .eq("user_id", userId)
        .eq("video_id", videoId),
  );
}

function removePlaybackProgress(videoId) {
  const key = getPlaybackProgressKey(videoId);
  if (!key) return;
  let hadSavedProgress = false;
  try {
    hadSavedProgress = localStorage.getItem(key) !== null;
    localStorage.removeItem(key);
  } catch (error) {
    console.warn("Kijkvoortgang wissen is mislukt.", error);
  }
  if (hadSavedProgress) deleteRemotePlaybackProgress(videoId);
}

function updateDetailWatchButton(currentTime, duration) {
  if (!currentDetailVideo) return;
  if (
    Number.isFinite(currentTime) &&
    Number.isFinite(duration) &&
    currentTime > 5 &&
    currentTime < duration - 5
  ) {
    videoDetailWatchButton.textContent = translate(
      `Kijk verder vanaf ${formatPlaybackTime(currentTime)}`,
    );
    return;
  }
  videoDetailWatchButton.textContent = translate("Afspelen");
}

function updateVideoCardResume(videoId, currentTime, duration) {
  const card = videoCards.find(({ video }) => video.id === videoId)?.card;
  const label = card?.querySelector(".video-card-resume");
  if (!label) return;
  if (
    Number.isFinite(currentTime) &&
    Number.isFinite(duration) &&
    currentTime > 5 &&
    currentTime < duration - 5
  ) {
    label.textContent = translate(
      `Verder kijken vanaf ${formatPlaybackTime(currentTime)}`,
    );
    label.hidden = false;
  } else {
    label.hidden = true;
  }
}

function refreshDetailWatchButton() {
  if (!currentUser) {
    videoDetailWatchButton.textContent = translate("Inloggen om te kijken");
    return;
  }
  const saved = currentDetailVideo
    ? readPlaybackProgress(currentDetailVideo.id)
    : null;
  if (saved && saved.currentTime < saved.duration - 5) {
    updateDetailWatchButton(saved.currentTime, saved.duration);
  } else {
    updateDetailWatchButton(0, 0);
  }
}

function updateDetailWatchlistButton() {
  if (!currentDetailVideo) return;
  const isSaved = watchlistVideoIds.has(currentDetailVideo.id);
  videoDetailWatchlistButton.textContent = translate(
    isSaved ? "✓ In mijn lijst" : "＋ Mijn lijst",
  );
  videoDetailWatchlistButton.setAttribute("aria-pressed", String(isSaved));
}

function updateWatchlistButtons(videoId) {
  const isSaved = watchlistVideoIds.has(videoId);
  for (const button of document.querySelectorAll(".video-watchlist-toggle")) {
    if (button.dataset.videoId !== videoId) continue;
    button.textContent = translate(
      isSaved ? "✓ In mijn lijst" : "＋ Mijn lijst",
    );
    button.setAttribute("aria-pressed", String(isSaved));
  }
  if (currentDetailVideo?.id === videoId) updateDetailWatchlistButton();
}

function renderWatchlist() {
  const savedVideos = videoCards.filter(({ video }) =>
    watchlistVideoIds.has(video.id)
  );
  watchlistList.replaceChildren();
  for (const { video } of savedVideos) {
    watchlistList.append(createVideoCard(video));
  }
  watchlistEmpty.hidden = savedVideos.length > 0;
}

async function toggleVideoWatchlist(videoId, button) {
  if (!supabaseClient || !currentUser) return;
  const userId = currentUser.id;
  const shouldSave = !watchlistVideoIds.has(videoId);
  button.disabled = true;
  try {
    const result = shouldSave
      ? await supabaseClient
        .from("video_watchlist")
        .upsert(
          { user_id: userId, video_id: videoId },
          { onConflict: "user_id,video_id" },
        )
      : await supabaseClient
        .from("video_watchlist")
        .delete()
        .eq("user_id", userId)
        .eq("video_id", videoId);
    if (result.error) throw new Error(result.error.message);
    if (currentUser?.id !== userId) return;
    if (shouldSave) {
      watchlistVideoIds.add(videoId);
    } else {
      watchlistVideoIds.delete(videoId);
    }
    updateWatchlistButtons(videoId);
    renderWatchlist();
    setAccountStatus(
      shouldSave ? "Video toegevoegd aan je lijst." : "Video verwijderd uit je lijst.",
    );
  } catch (error) {
    setAccountStatus(
      `Mijn lijst bijwerken mislukt: ${error.message || "onbekende fout."}`,
      true,
    );
  } finally {
    button.disabled = false;
  }
}

function filterVideos() {
  const query = normalizeSearchText(searchInput.value);
  clearSearchButton.hidden = !query;

  const visibleVideoCount = catalogCards.reduce((count, entry) => {
    const matches = normalizeSearchText(
      `${entry.item.title} ${entry.item.description || ""}`,
    ).includes(query);
    entry.card.hidden = !matches;
    return count + Number(matches);
  }, 0);
  videosSearchEmpty.hidden = visibleVideoCount > 0;
  if (query) {
    videosSearchEmpty.textContent = translate(
      catalogMode === "films"
        ? "Geen films gevonden."
        : "Geen series gevonden.",
    );
  } else {
    videosSearchEmpty.textContent = translate(
      catalogMode === "films"
        ? "Er zijn nog geen films beschikbaar."
        : "Er zijn nog geen series beschikbaar.",
    );
  }
  updateVideoCarouselControls();
}

function updateVideoCarouselControls() {
  const maxScroll = videosList.scrollWidth - videosList.clientWidth;
  const canScroll = maxScroll > 2;
  previousVideosButton.hidden = !canScroll || videosList.scrollLeft <= 2;
  nextVideosButton.hidden =
    !canScroll || videosList.scrollLeft >= maxScroll - 2;
}

function scrollVideoCarousel(direction) {
  videosList.scrollBy({
    left: direction * Math.max(videosList.clientWidth * 0.8, 240),
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
  });
}

previousVideosButton.addEventListener("click", () => scrollVideoCarousel(-1));
nextVideosButton.addEventListener("click", () => scrollVideoCarousel(1));
videosList.addEventListener("scroll", updateVideoCarouselControls, {
  passive: true,
});
window.addEventListener("resize", updateVideoCarouselControls);

function createVideoPlayer(video, sourceUrl) {
  const player = document.createElement("div");
  player.className = "video-player";

  const media = document.createElement("video");
  media.className = "video-frame";
  media.playsInline = true;
  media.preload = "none";
  media.src = sourceUrl;
  if (typeof video.poster_url === "string" && video.poster_url) {
    media.poster = video.poster_url;
  }
  media.setAttribute("aria-label", video.title);

  const controls = document.createElement("div");
  controls.className = "video-controls";

  const playButton = document.createElement("button");
  playButton.className = "video-control-button video-play-button";
  playButton.type = "button";
  playButton.textContent = "▶";
  playButton.setAttribute("aria-label", translate("Afspelen"));

  const rewindButton = document.createElement("button");
  rewindButton.className =
    "video-control-button video-skip-button video-rewind-button";
  rewindButton.type = "button";
  rewindButton.textContent = "−10s";
  rewindButton.setAttribute("aria-label", translate("10 seconden terug"));
  rewindButton.title = translate("10 seconden terug");

  const progress = document.createElement("input");
  progress.className = "video-progress";
  progress.type = "range";
  progress.min = "0";
  progress.max = "1000";
  progress.value = "0";
  progress.setAttribute("aria-label", translate("Voortgang video"));

  const forwardButton = document.createElement("button");
  forwardButton.className =
    "video-control-button video-skip-button video-forward-button";
  forwardButton.type = "button";
  forwardButton.textContent = "+10s";
  forwardButton.setAttribute("aria-label", translate("10 seconden verder"));
  forwardButton.title = translate("10 seconden verder");

  const timeLabel = document.createElement("span");
  timeLabel.className = "video-time";
  timeLabel.textContent = "0:00 / 0:00";

  const fullscreenButton = document.createElement("button");
  fullscreenButton.className =
    "video-control-button video-fullscreen-button";
  fullscreenButton.type = "button";
  fullscreenButton.textContent = "⛶";
  fullscreenButton.setAttribute("aria-label", translate("Volledig scherm"));
  fullscreenButton.title = translate("Volledig scherm");

  const status = document.createElement("p");
  status.className = "video-player-status";
  status.setAttribute("role", "status");
  status.hidden = true;
  const loadingIndicator = document.createElement("div");
  loadingIndicator.className = "video-loading";
  loadingIndicator.setAttribute("role", "status");
  loadingIndicator.textContent = translate("Video laden...");
  loadingIndicator.hidden = true;
  let videoFullscreen = false;
  let controlsHideTimer = 0;
  let lastPointerType = "";
  let progressAnimationFrame = 0;
  let lastProgressSaveAt = 0;
  let lastRemoteProgressSaveAt = 0;

  function updateControls() {
    const hasDuration =
      Number.isFinite(media.duration) && media.duration > 0;
    playButton.textContent = media.paused ? "▶" : "Ⅱ";
    playButton.setAttribute(
      "aria-label",
      translate(media.paused ? "Afspelen" : "Pauzeren"),
    );
    rewindButton.disabled = !hasDuration;
    forwardButton.disabled = !hasDuration;
    progress.disabled = !hasDuration;
    if (hasDuration) {
      const progressValue = Math.round(
        (media.currentTime / media.duration) * 1000,
      );
      progress.value = String(progressValue);
      progress.style.setProperty("--progress", `${progressValue / 10}%`);
    } else {
      progress.style.setProperty("--progress", "0%");
    }
    timeLabel.textContent = `${formatPlaybackTime(media.currentTime)} / ${formatPlaybackTime(media.duration)}`;
  }

  function savePlaybackProgress(force = false) {
    const duration = media.duration;
    const currentTime = media.currentTime;
    if (!Number.isFinite(duration) || duration <= 0) return;

    updateDetailWatchButton(currentTime, duration);
    if (media.ended || currentTime <= 0 || duration - currentTime <= 5) {
      removePlaybackProgress(video.id);
      updateVideoCardResume(video.id, 0, 0);
      return;
    }
    updateVideoCardResume(video.id, currentTime, duration);
    const now = Date.now();
    if (!force && now - lastProgressSaveAt < 5000) return;
    if (!getPlaybackProgressKey(video.id)) return;
    lastProgressSaveAt = now;
    const savedProgress = { currentTime, duration, updatedAt: now };
    storePlaybackProgress(video.id, savedProgress);
    if (force || now - lastRemoteProgressSaveAt >= 15000) {
      lastRemoteProgressSaveAt = now;
      syncPlaybackProgress(video.id, savedProgress);
    }
  }

  function updatePlaybackProgress() {
    updateControls();
    if (!media.paused && !media.ended) {
      progressAnimationFrame = window.requestAnimationFrame(
        updatePlaybackProgress,
      );
    } else {
      progressAnimationFrame = 0;
    }
  }

  function stopPlaybackProgress() {
    if (progressAnimationFrame) {
      window.cancelAnimationFrame(progressAnimationFrame);
      progressAnimationFrame = 0;
    }
  }

  function seekBy(seconds) {
    if (!Number.isFinite(media.duration) || media.duration <= 0) return;
    media.currentTime = Math.min(
      media.duration,
      Math.max(0, media.currentTime + seconds),
    );
  }

  function isFullscreen() {
    return document.fullscreenElement === player || videoFullscreen;
  }

  function clearControlsHideTimer() {
    window.clearTimeout(controlsHideTimer);
    controlsHideTimer = 0;
  }

  function showControls(autoHide = false) {
    clearControlsHideTimer();
    player.classList.remove("is-controls-hidden");
    player.classList.add("is-controls-visible");
    if (autoHide && isFullscreen() && lastPointerType === "mouse") {
      controlsHideTimer = window.setTimeout(() => {
        player.classList.remove("is-controls-visible");
        player.classList.add("is-controls-hidden");
      }, 2400);
    }
  }

  function hideControls() {
    clearControlsHideTimer();
    player.classList.remove("is-controls-visible");
    player.classList.toggle("is-controls-hidden", isFullscreen());
  }

  function updateFullscreenButton() {
    const fullscreen = isFullscreen();
    const label = translate(
      fullscreen ? "Volledig scherm verlaten" : "Volledig scherm",
    );
    fullscreenButton.setAttribute("aria-label", label);
    fullscreenButton.title = label;
    if (fullscreen) {
      showControls(lastPointerType === "mouse");
    } else {
      clearControlsHideTimer();
      player.classList.remove("is-controls-visible", "is-controls-hidden");
    }
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === player) {
        await document.exitFullscreen();
      } else if (videoFullscreen && media.webkitExitFullscreen) {
        media.webkitExitFullscreen();
      } else if (player.requestFullscreen) {
        await player.requestFullscreen();
      } else if (media.webkitEnterFullscreen) {
        media.webkitEnterFullscreen();
      } else {
        throw new Error(translate("Fullscreen is niet beschikbaar."));
      }
    } catch {
      status.textContent = translate("Volledig scherm openen is niet gelukt.");
      status.hidden = false;
    }
  }

  playButton.addEventListener("click", () => {
    if (media.paused) {
      media.play().catch(() => {
        loadingIndicator.hidden = true;
        status.textContent = translate("Deze video kan niet worden afgespeeld.");
        status.hidden = false;
      });
    } else {
      media.pause();
    }
  });
  rewindButton.addEventListener("click", () => seekBy(-10));
  forwardButton.addEventListener("click", () => seekBy(10));
  fullscreenButton.addEventListener("click", toggleFullscreen);
  player.addEventListener("fullscreenchange", updateFullscreenButton);
  player.addEventListener("pointerdown", (event) => {
    lastPointerType = event.pointerType;
  });
  player.addEventListener("pointerenter", (event) => {
    lastPointerType = event.pointerType;
    if (event.pointerType === "mouse") showControls();
  });
  player.addEventListener("pointermove", (event) => {
    lastPointerType = event.pointerType;
    if (event.pointerType === "mouse") showControls(true);
  });
  player.addEventListener("pointerleave", (event) => {
    lastPointerType = event.pointerType;
    if (event.pointerType === "mouse") {
      const focusedElement = document.activeElement;
      if (
        player.contains(focusedElement) &&
        typeof focusedElement.blur === "function"
      ) {
        focusedElement.blur();
      }
      hideControls();
    }
  });
  player.addEventListener("focusin", () => {
    showControls(isFullscreen());
  });
  player.addEventListener("keydown", () => {
    showControls(isFullscreen());
  });
  media.addEventListener("webkitbeginfullscreen", () => {
    videoFullscreen = true;
    updateFullscreenButton();
  });
  media.addEventListener("webkitendfullscreen", () => {
    videoFullscreen = false;
    updateFullscreenButton();
  });
  progress.addEventListener("input", () => {
    if (!Number.isFinite(media.duration) || media.duration <= 0) return;
    media.currentTime =
      (Number(progress.value) / 1000) * media.duration;
    progress.style.setProperty(
      "--progress",
      `${Number(progress.value) / 10}%`,
    );
  });
  for (const eventName of [
    "durationchange",
    "loadedmetadata",
    "timeupdate",
    "play",
    "pause",
    "ended",
  ]) {
    media.addEventListener(eventName, updateControls);
  }
  media.addEventListener("play", () => {
    if (!progressAnimationFrame) {
      progressAnimationFrame = window.requestAnimationFrame(
        updatePlaybackProgress,
      );
    }
  });
  media.addEventListener("pause", stopPlaybackProgress);
  media.addEventListener("ended", stopPlaybackProgress);
  media.addEventListener("timeupdate", () => savePlaybackProgress());
  media.addEventListener("pause", () => savePlaybackProgress(true));
  media.addEventListener("ended", () => {
    removePlaybackProgress(video.id);
    updateDetailWatchButton(0, 0);
    updateVideoCardResume(video.id, 0, 0);
  });
  media.addEventListener("waiting", () => {
    loadingIndicator.hidden = false;
  });
  media.addEventListener("playing", () => {
    loadingIndicator.hidden = true;
  });
  media.addEventListener("pause", () => {
    loadingIndicator.hidden = true;
  });
  media.addEventListener("error", () => {
    loadingIndicator.hidden = true;
    status.textContent = translate("Deze video kan niet worden geladen.");
    status.hidden = false;
  });

  controls.append(
    playButton,
    rewindButton,
    progress,
    forwardButton,
    timeLabel,
    fullscreenButton,
  );
  player.append(media, loadingIndicator, controls, status);
  saveActivePlaybackPosition = () => savePlaybackProgress(true);
  updateControls();
  return player;
}

function setAccountStatus(message, isError = false) {
  accountStatus.dataset.i18nMessage = message;
  accountStatus.textContent = translate(message);
  accountStatus.dataset.error = String(isError);
}

function renderAccount(user) {
  const userChanged = currentUser?.id !== user?.id;
  if (userChanged && currentUser?.id) stopDetailPlayback();
  currentUser = user;
  watchGate.hidden = Boolean(user);
  watchlistNavLink.hidden = !user;
  videosPage.hidden = false;
  homePage.hidden = Boolean(user);
  if (userChanged) {
    catalogLoadedFor = null;
    catalogLoadedAt = 0;
    videoDetailPage.hidden = true;
    seriesDetailPage.hidden = true;
    watchlistPage.hidden = true;
    homePage.hidden = Boolean(user);

    currentDetailVideo = null;
    watchlistVideoIds.clear();
    watchlistList.replaceChildren();
    videosList.replaceChildren();
    videoCards.length = 0;
    catalogCards.length = 0;
    videoSeriesById.clear();
    renderedUploadedVideoIds.clear();
  }
  addVideoButton.hidden =
    !user ||
    user.email?.trim().toLowerCase() !== videoUploadAllowedEmail;
  if (user) {
    const displayName =
      user.user_metadata?.display_name ||
      user.email?.split("@")[0] ||
      "Gebruiker";
    accountSummary.textContent = translate("Account · ") + displayName;
    accountInfoName.textContent = displayName;
    accountInfoEmail.textContent = user.email || "";
    accountInfoBar.hidden = false;
    accountFields.hidden = true;
    signInButton.hidden = true;
    signUpButton.hidden = true;
    newRecoveryCodeButton.hidden = false;
    signOutButton.hidden = false;
    accountPanel.open = false;
    heroActionButton.textContent = translate("Naar mijn aanbod");
    setAccountStatus("Je bent ingelogd. Veel kijkplezier!");
  } else {
    if (addVideoDialog.open) addVideoDialog.close();
    currentDetailVideo = null;
    videoDetailPlayer.replaceChildren();
    videoDetailPlayer.hidden = true;
    videoRelatedList.replaceChildren();
    accountSummary.textContent = translate("Inloggen");
    accountInfoBar.hidden = true;
    accountFields.hidden = false;
    signInButton.hidden = false;
    signUpButton.hidden = false;
    newRecoveryCodeButton.hidden = true;
    signOutButton.hidden = true;
    accountPanel.open = false;
    heroActionButton.textContent = translate("Films ontdekken");
    videosList.replaceChildren();
    videoCards.length = 0;
    catalogCards.length = 0;
    videoSeriesById.clear();
    renderedUploadedVideoIds.clear();
    watchlistVideoIds.clear();
    watchlistList.replaceChildren();
  }
  refreshSeriesChoiceOptions();
}

function openAccountPanel() {
  accountPanel.open = true;
  accountPanel.scrollIntoView({ behavior: "smooth", block: "center" });
  accountEmail.focus({ preventScroll: true });
}

function setVideoSaveStatus(message, isError = false) {
  videoSaveStatus.dataset.i18nMessage = message;
  videoSaveStatus.textContent = translate(message);
  videoSaveStatus.dataset.error = String(isError);
}

function isPublicGitHubReleaseAssetUrl(value, extensionPattern) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      url.hostname === "github.com" &&
      !url.port &&
      !url.username &&
      !url.password &&
      !url.hash &&
      new RegExp(
        `^/[^/]+/[^/]+/releases/download/[^/]+/[^/?]+\\.${extensionPattern}$`,
        "i",
      ).test(url.pathname);
  } catch {
    return false;
  }
}

function refreshSeriesChoiceOptions() {
  const selectedSeriesId = newSeriesChoice.value;
  const options = [
    new Option(translate("Kies een serie"), ""),
    ...[...videoSeriesById.values()]
      .sort((left, right) => left.title.localeCompare(right.title, "nl"))
      .map((series) => new Option(series.title, series.id)),
    new Option(translate("＋ Nieuwe serie"), "__new__"),
  ];
  newSeriesChoice.replaceChildren(...options);
  if ([...newSeriesChoice.options].some((option) => option.value === selectedSeriesId)) {
    newSeriesChoice.value = selectedSeriesId;
  }
}

function updateUploadTypeFields() {
  const isEpisode = newContentType.value === "episode";
  const isNewSeries = isEpisode && newSeriesChoice.value === "__new__";
  seriesUploadFields.hidden = !isEpisode;
  filmBackdropField.hidden = isEpisode;
  newSeriesMetadata.hidden = !isNewSeries;
  episodeNumberFields.hidden = !isEpisode;
  newSeriesChoice.required = isEpisode;
  newSeriesTitle.required = isNewSeries;
  newVideoPosterUrl.required = isNewSeries;
  newSeasonNumber.required = isEpisode;
  newEpisodeNumber.required = isEpisode;
  newVideoTitleLabel.textContent = translate(isEpisode
    ? "Afleveringstitel"
    : "Filmtitel");
  newVideoDescriptionLabel.textContent = translate(isEpisode
    ? "Beschrijving van de aflevering"
    : "Beschrijving van de film");
  newVideoPosterLabel.textContent = translate(isNewSeries
    ? "Serieafbeelding URL (verplicht)"
    : isEpisode
      ? "Poster-afbeelding URL (optioneel)"
      : "Poster-afbeelding URL (optioneel)");
  newVideoPosterHelp.textContent = translate(isNewSeries
    ? "Plak een directe publieke JPG-, PNG- of WebP-link voor de serie."
    : isEpisode
      ? "Optioneel. Zonder poster gebruikt de aflevering de serieafbeelding."
      : "Plak een directe publieke JPG-, PNG- of WebP-link (optioneel).");
}

function setVideoSaveBusy(isBusy) {
  submitAddVideoButton.disabled = isBusy;
  cancelAddVideoButton.disabled = isBusy;
  signOutButton.disabled = isBusy;
  newVideoTitle.disabled = isBusy;
  newVideoDescription.disabled = isBusy;
  newVideoAgeRating.disabled = isBusy;
  newVideoUrl.disabled = isBusy;
  newVideoPosterUrl.disabled = isBusy;
  newVideoBackdropUrl.disabled = isBusy;
  newContentType.disabled = isBusy;
  newSeriesChoice.disabled = isBusy;
  newSeriesBackdropUrl.disabled = isBusy;
  newSeriesTitle.disabled = isBusy;
  newSeriesDescription.disabled = isBusy;
  newSeasonNumber.disabled = isBusy;
  newEpisodeNumber.disabled = isBusy;
}

addVideoButton.addEventListener("click", () => {
  addVideoForm.reset();
  refreshSeriesChoiceOptions();
  updateUploadTypeFields();
  setVideoSaveStatus("");
  addVideoDialog.showModal();
  newVideoTitle.focus();
});

newContentType.addEventListener("change", updateUploadTypeFields);
newSeriesChoice.addEventListener("change", updateUploadTypeFields);

cancelAddVideoButton.addEventListener("click", () => {
  if (!submitAddVideoButton.disabled) addVideoDialog.close();
});

addVideoDialog.addEventListener("cancel", (event) => {
  if (submitAddVideoButton.disabled) event.preventDefault();
});

addVideoForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = newVideoTitle.value.trim();
  const description = newVideoDescription.value.trim();
  const ageRating = newVideoAgeRating.value;
  const videoUrl = newVideoUrl.value.trim();
  const posterUrl = newVideoPosterUrl.value.trim() || null;
  const backdropUrl = newVideoBackdropUrl.value.trim() || null;
  const seriesBackdropUrl = newSeriesBackdropUrl.value.trim() || null;
  const mediaType = newContentType.value;
  const seriesChoice = newSeriesChoice.value;
  const seriesTitle = newSeriesTitle.value.trim();
  const seriesDescription = newSeriesDescription.value.trim();
  const seasonNumber = Number(newSeasonNumber.value);
  const episodeNumber = Number(newEpisodeNumber.value);

  if (
    !currentUser ||
    currentUser.email?.trim().toLowerCase() !== videoUploadAllowedEmail
  ) {
    setVideoSaveStatus("Dit account heeft geen toegang om video's toe te voegen.", true);
    return;
  }
  if (!title || title.length > 120) {
    setVideoSaveStatus("Vul een titel van maximaal 120 tekens in.", true);
    return;
  }
  if (!description || description.length > 1000) {
    setVideoSaveStatus(
      "Vul een beschrijving van maximaal 1000 tekens in.",
      true,
    );
    return;
  }
  if (!allowedAgeRatings.includes(ageRating)) {
    setVideoSaveStatus("Kies een leeftijdscategorie voor deze video.", true);
    return;
  }
  if (
    mediaType === "episode" &&
    (seriesChoice === "" ||
      (seriesChoice !== "__new__" && !videoSeriesById.has(seriesChoice)))
  ) {
    setVideoSaveStatus("Kies een bestaande serie of maak een nieuwe.", true);
    return;
  }
  if (
    mediaType === "episode" &&
    (!Number.isInteger(seasonNumber) ||
      seasonNumber < 1 ||
      seasonNumber > 999 ||
      !Number.isInteger(episodeNumber) ||
      episodeNumber < 1 ||
      episodeNumber > 999)
  ) {
    setVideoSaveStatus(
      "Vul een geldig seizoen- en afleveringsnummer in (1 t/m 999).",
      true,
    );
    return;
  }
  if (
    mediaType === "episode" &&
    seriesChoice === "__new__" &&
    (!seriesTitle || seriesTitle.length > 120 || !posterUrl)
  ) {
    setVideoSaveStatus(
      "Vul de serienaam in en plak een serieafbeelding-URL.",
      true,
    );
    return;
  }
  if (!isPublicGitHubReleaseAssetUrl(videoUrl, "mp4")) {
    setVideoSaveStatus(
      "Plak een directe HTTPS-link naar een MP4 in een publieke GitHub Release.",
      true,
    );
    return;
  }
  if (posterUrl && !isPublicGitHubReleaseAssetUrl(posterUrl, "jpg|png|webp")) {
    setVideoSaveStatus(
      "De posterlink moet een directe HTTPS-link naar een JPG-, PNG- of WebP-bestand in een publieke GitHub Release zijn.",
      true,
    );
    return;
  }
  if (
    backdropUrl &&
    !isPublicGitHubReleaseAssetUrl(backdropUrl, "jpg|png|webp")
  ) {
    setVideoSaveStatus(
      "De brede afbeeldingslink moet een directe HTTPS-link naar een JPG-, PNG- of WebP-bestand in een publieke GitHub Release zijn.",
      true,
    );
    return;
  }
  if (
    seriesBackdropUrl &&
    !isPublicGitHubReleaseAssetUrl(seriesBackdropUrl, "jpg|png|webp")
  ) {
    setVideoSaveStatus(
      "De serieafbeeldingslink moet een directe HTTPS-link naar een JPG-, PNG- of WebP-bestand in een publieke GitHub Release zijn.",
      true,
    );
    return;
  }
  if (!supabaseClient) {
    setVideoSaveStatus("De Supabase-verbinding is niet ingesteld.", true);
    return;
  }

  setVideoSaveBusy(true);
  let newSeriesId = null;
  let videoStored = false;
  try {
    const displayName = (
      currentUser.user_metadata?.display_name ||
      currentUser.email?.split("@")[0] ||
      "Beheerder"
    ).slice(0, 40).trim() || "Beheerder";
    let seriesId = mediaType === "episode" && seriesChoice !== "__new__"
      ? seriesChoice
      : null;
    if (mediaType === "episode" && seriesChoice === "__new__") {
      const { data: series, error: seriesError } = await supabaseClient
        .from("video_series")
        .insert({
          title: seriesTitle,
          description: seriesDescription,
          poster_url: posterUrl,
          backdrop_url: seriesBackdropUrl,
          user_id: currentUser.id,
          author_name: displayName,
        })
        .select("id, title, description, poster_url, backdrop_url")
        .single();
      if (seriesError) {
        const error = new Error(
          `Seriegegevens opslaan is mislukt: ${seriesError.message}`,
        );
        error.status = seriesError.status || 0;
        throw error;
      }
      newSeriesId = series.id;
      seriesId = series.id;
      videoSeriesById.set(series.id, {
        id: series.id,
        title: series.title,
        description: series.description,
        poster_url: series.poster_url,
        backdrop_url: series.backdrop_url,
      });
    } else if (mediaType === "episode" && seriesBackdropUrl) {
      setVideoSaveStatus("Serieafbeelding opslaan...");
      const { data: series, error: seriesError } = await supabaseClient
        .from("video_series")
        .update({ backdrop_url: seriesBackdropUrl })
        .eq("id", seriesChoice)
        .eq("user_id", currentUser.id)
        .select("id, title, description, poster_url, backdrop_url")
        .single();
      if (seriesError) {
        const error = new Error(
          `Serieafbeelding opslaan is mislukt: ${seriesError.message}`,
        );
        error.status = seriesError.status || 0;
        throw error;
      }
      videoSeriesById.set(series.id, {
        id: series.id,
        title: series.title,
        description: series.description,
        poster_url: series.poster_url,
        backdrop_url: series.backdrop_url,
      });
    }

    setVideoSaveStatus("Videogegevens opslaan...");
    const { data: videoRecord, error: videoError } = await supabaseClient
      .from("videos")
      .insert({
        title,
        description,
        age_rating: ageRating,
        video_url: videoUrl,
        poster_url: posterUrl,
        backdrop_url: mediaType === "film" ? backdropUrl : null,
        type: "video",
        media_type: mediaType,
        series_id: seriesId,
        season_number: mediaType === "episode" ? seasonNumber : null,
        episode_number: mediaType === "episode" ? episodeNumber : null,
        user_id: currentUser.id,
        author_name: displayName,
      })
      .select(
        "id, title, description, age_rating, video_url, poster_url, backdrop_url, type, media_type, series_id, season_number, episode_number, author_name, user_id",
      )
      .single();
    if (videoError) {
      const error = new Error(
        `Videogegevens opslaan is mislukt: ${videoError.message}`,
      );
      error.status = videoError.status || 0;
      throw error;
    }
    videoStored = true;
    renderUploadedVideo(videoRecord);
    refreshSeriesChoiceOptions();
    renderCatalog();
    addVideoForm.reset();
    updateUploadTypeFields();
    addVideoDialog.close();
    setAccountStatus(
      mediaType === "episode"
        ? "Aflevering toegevoegd aan je serie."
        : "Film toegevoegd aan je aanbod.",
    );
  } catch (error) {
    console.error(
      `Video metadata save failed (HTTP status ${Number.isInteger(error.status) ? error.status : 0}):`,
      error,
    );
    if (!videoStored) {
      const cleanupErrors = [];
      if (newSeriesId) {
        const { error: seriesCleanupError } = await supabaseClient
          .from("video_series")
          .delete()
          .eq("id", newSeriesId)
          .eq("user_id", currentUser.id);
        if (seriesCleanupError) {
          console.error(
            `Nieuwe seriegegevens opruimen mislukt (HTTP status ${seriesCleanupError.status || 0}):`,
            seriesCleanupError,
          );
          cleanupErrors.push(seriesCleanupError.message);
        }
        videoSeriesById.delete(newSeriesId);
      }
      const cleanupMessage = cleanupErrors.length
        ? ` Opruimen is ook mislukt: ${cleanupErrors.join("; ")}`
        : "";
      setVideoSaveStatus(
        `${error.message || "De video kon niet worden toegevoegd."}${cleanupMessage}`,
        true,
      );
    } else {
      setVideoSaveStatus(
        error.message || "De video kon niet worden toegevoegd.",
        true,
      );
    }
  } finally {
    setVideoSaveBusy(false);
  }
});

async function createRecoveryCode() {
  if (!supabaseClient || !currentUser) {
    setAccountStatus("Log in om een herstelcode te maken.", true);
    return;
  }

  newRecoveryCodeButton.disabled = true;
  recoveryCodeResult.hidden = true;
  setAccountStatus("Herstelcode wordt gemaakt...");
  try {
    const { data, error } = await supabaseClient.functions.invoke(
      "create-recovery-code",
    );
    if (error || !data?.code) {
      setAccountStatus(
        `Herstelcode maken mislukt: ${error?.message || "onverwacht antwoord van de server."}`,
        true,
      );
      return;
    }

    recoveryCode.textContent = data.code;
    recoveryCodeResult.hidden = false;
    setAccountStatus(
      "Bewaar de herstelcode nu. Om een nieuwe te maken, wordt deze code ongeldig.",
    );
  } catch (error) {
    setAccountStatus(`Herstelcode maken mislukt: ${error.message}`, true);
  } finally {
    newRecoveryCodeButton.disabled = false;
  }
}

function renderUploadedVideo(record) {
  const series = record.series_id
    ? videoSeriesById.get(record.series_id)
    : null;
  const item = {
    id: record.id,
    title: record.title,
    description:
      typeof record.description === "string" ? record.description : "",
    age_rating: allowedAgeRatings.includes(record.age_rating)
      ? record.age_rating
      : "AL",
    type: record.type,
    media_type: record.media_type === "episode" ? "episode" : "film",
    series_id: record.series_id || null,
    series_title: record.series_title || series?.title || "",
    series_description: record.series_description ||
      series?.description ||
      "",
    series_poster_url: record.series_poster_url ||
      series?.poster_url ||
      null,
    series_backdrop_url: record.series_backdrop_url ||
      series?.backdrop_url ||
      null,
    season_number: record.season_number || null,
    episode_number: record.episode_number || null,
    backdrop_url: record.backdrop_url || null,
    video_url:
      currentUser && typeof record.video_url === "string"
        ? record.video_url
        : null,
    poster_url: record.poster_url,
    author_name: record.author_name,
    user_id: record.user_id,
  };
  if (
    renderedUploadedVideoIds.has(item.id) ||
    !item.id ||
    !item.title ||
    (currentUser && !item.video_url) ||
    item.type !== "video"
  ) {
    return;
  }
  renderedUploadedVideoIds.add(item.id);
  availabilityCache.set(item.id, {
    available: true,
    expiresAt: Date.now() + 60_000,
  });

  if (
    item.media_type === "episode" &&
    item.series_id &&
    item.series_title
  ) {
    videoSeriesById.set(item.series_id, {
      id: item.series_id,
      title: item.series_title,
      description: item.series_description,
      poster_url: item.series_poster_url,
      backdrop_url: item.series_backdrop_url,
      age_rating: item.age_rating,
    });
  }
  videoCards.push({ video: item, card: null });
}

function createVideoCard(item) {
  const card = document.createElement("article");
  card.dataset.title = item.title;
  card.className = `video-card uploaded-video-card ${
    item.media_type === "episode" ? "episode-card" : "film-card"
  }`;

  const openButton = document.createElement("button");
  openButton.className = "video-card-open";
  openButton.type = "button";
  openButton.setAttribute(
    "aria-label",
    translate(`Details bekijken: ${item.title}`),
  );
  openButton.addEventListener("click", () => navigateToVideo(item.id));

  const posterUrl = item.poster_url || item.series_poster_url;
  if (posterUrl) {
    const poster = document.createElement("img");
    poster.className = "video-card-poster";
    poster.src = posterUrl;
    poster.alt = "";
    poster.loading = "lazy";
    openButton.append(poster);
  } else {
    openButton.classList.add("video-card-no-poster");
  }
  const playIcon = document.createElement("span");
  playIcon.className = "video-card-play-icon";
  playIcon.setAttribute("aria-hidden", "true");
  playIcon.textContent = "▶";
  openButton.append(playIcon);

  const title = document.createElement("button");
  title.className = "video-card-title";
  title.type = "button";
  title.textContent = item.title;
  title.addEventListener("click", () => navigateToVideo(item.id));
  const heading = document.createElement("h2");
  const ageRating = document.createElement("span");
  ageRating.className = "video-age-rating";
  ageRating.textContent = formatAgeRating(item.age_rating);
  heading.append(title, ageRating);
  const description = document.createElement("p");
  description.className = "video-card-description";
  description.textContent = item.description ||
    translate("Bekijk de details van deze video.");
  const resumeLabel = document.createElement("p");
  resumeLabel.className = "video-card-resume";
  resumeLabel.hidden = true;
  const watchlistButton = document.createElement("button");
  watchlistButton.className = "secondary-button video-watchlist-toggle";
  watchlistButton.type = "button";
  watchlistButton.dataset.videoId = item.id;
  const isSaved = watchlistVideoIds.has(item.id);
  watchlistButton.textContent = translate(
    isSaved ? "✓ In mijn lijst" : "＋ In mijn lijst",
  );
  watchlistButton.setAttribute("aria-pressed", String(isSaved));
  watchlistButton.hidden = !currentUser;
  watchlistButton.addEventListener("click", () =>
    toggleVideoWatchlist(item.id, watchlistButton)
  );
  card.append(openButton, heading, description, resumeLabel, watchlistButton);
  updateWatchlistButtons(item.id);

  const savedProgress = readPlaybackProgress(item.id);
  if (
    savedProgress &&
    savedProgress.currentTime < savedProgress.duration - 5
  ) {
    resumeLabel.textContent = translate(
      `Verder kijken vanaf ${formatPlaybackTime(savedProgress.currentTime)}`,
    );
    resumeLabel.hidden = false;
  }
  return card;
}

function getSeriesCatalog() {
  const series = new Map();
  for (const { video } of videoCards) {
    if (video.media_type !== "episode" || !video.series_id) continue;
    const savedSeries = videoSeriesById.get(video.series_id);
    let entry = series.get(video.series_id);
    if (!entry) {
      entry = {
        id: video.series_id,
        title: savedSeries?.title || video.series_title,
        description: savedSeries?.description || video.series_description,
        poster_url: savedSeries?.poster_url || video.series_poster_url,
        backdrop_url: savedSeries?.backdrop_url ||
          video.series_backdrop_url,
        age_rating: video.age_rating,
        episodes: [],
      };
      series.set(video.series_id, entry);
    }
    entry.episodes.push(video);
  }
  for (const entry of series.values()) {
    entry.episodes.sort((left, right) =>
      left.season_number - right.season_number ||
      left.episode_number - right.episode_number
    );
  }
  return [...series.values()].sort((left, right) =>
    left.title.localeCompare(right.title, "nl")
  );
}

function createSeriesCard(series) {
  const card = document.createElement("article");
  card.className = "video-card series-card";
  card.dataset.title = series.title;

  const openButton = document.createElement("button");
  openButton.className = "video-card-open";
  openButton.type = "button";
  openButton.setAttribute(
    "aria-label",
    translate(`Serie bekijken: ${series.title}`),
  );
  openButton.addEventListener("click", () => navigateToSeries(series.id));
  if (series.poster_url) {
    const poster = document.createElement("img");
    poster.className = "video-card-poster";
    poster.src = series.poster_url;
    poster.alt = "";
    poster.loading = "lazy";
    openButton.append(poster);
  } else {
    openButton.classList.add("video-card-no-poster");
  }
  const icon = document.createElement("span");
  icon.className = "video-card-play-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "▶";
  openButton.append(icon);

  const heading = document.createElement("h2");
  const title = document.createElement("button");
  title.className = "video-card-title";
  title.type = "button";
  title.textContent = series.title;
  title.addEventListener("click", () => navigateToSeries(series.id));
  const ageRating = document.createElement("span");
  ageRating.className = "video-age-rating";
  ageRating.textContent = formatAgeRating(series.age_rating);
  heading.append(title, ageRating);

  const description = document.createElement("p");
  description.className = "video-card-description";
  description.textContent =
    series.description ||
    `${series.episodes.length} ${translate("Afleveringen").toLowerCase()}`;
  card.append(openButton, heading, description);
  return card;
}

function renderCatalog() {
  videosList.replaceChildren();
  catalogCards.length = 0;
  for (const entry of videoCards) entry.card = null;

  const isFilmCatalog = catalogMode === "films";
  catalogHeading.textContent = translate(isFilmCatalog ? "Films" : "Series");
  catalogKicker.textContent = translate(
    isFilmCatalog ? "Films om te ontdekken" : "Series om te volgen",
  );
  searchInput.placeholder = translate(isFilmCatalog
    ? "Zoek films op titel..."
    : "Zoek series op titel...");
  searchInput.setAttribute(
    "aria-label",
    translate(isFilmCatalog ? "Zoek films op titel" : "Zoek series op titel"),
  );
  videosSearchEmpty.textContent = translate(isFilmCatalog
    ? "Geen films gevonden."
    : "Geen series gevonden.");

  if (isFilmCatalog) {
    for (const entry of videoCards) {
      if (entry.video.media_type !== "film") continue;
      const card = createVideoCard(entry.video);
      card.id = `video-${entry.video.id}`;
      entry.card = card;
      videosList.append(card);
      catalogCards.push({ item: entry.video, card });
    }
  } else {
    for (const series of getSeriesCatalog()) {
      const card = createSeriesCard(series);
      videosList.append(card);
      catalogCards.push({ item: series, card });
    }
  }
  filterVideos();
}
function updateHomeHero() {
function updateHomeHero() {
  const kicker = homePage.querySelector(".hero-kicker");
  const heading = homePage.querySelector("h1");
  const description = homePage.querySelector("p:not(.hero-kicker)");
  const rightCard = homePage.children[1];

  const films = videoCards.filter(({ video }) => video.media_type === "film");
  const newestFilm = films.at(-1)?.video;

  if (currentUser && newestFilm) {
    if (kicker) kicker.textContent = translate("Nieuw op StreamX");
    if (heading) heading.textContent = newestFilm.title;
    if (description) {
      description.textContent =
        newestFilm.description || translate("Bekijk nu de nieuwste toevoeging.");
    }
    heroActionButton.textContent = translate("▶ Nu bekijken");
    heroActionButton.dataset.featuredVideoId = newestFilm.id;
    if (rightCard) rightCard.hidden = true;

    const bgImage = newestFilm.backdrop_url || newestFilm.poster_url;
    if (bgImage) {
      homePage.style.backgroundImage = `linear-gradient(to top, #141414 10%, rgba(20, 20, 20, 0.55) 60%, rgba(20, 20, 20, 0.85) 100%), url("${bgImage}")`;
      homePage.style.backgroundSize = "cover";
      homePage.style.backgroundPosition = "center";
    }
  } else {
    if (kicker) kicker.textContent = translate("FILMS EN SERIES STREAMEN");
    if (heading) heading.textContent = translate("Jouw volgende favoriet begint hier.");
    if (description) {
      description.textContent = translate(
        "Ontdek het aanbod zonder account. Log in om films en series online af te spelen en verder te kijken."
      );
    }
    heroActionButton.textContent = translate(
      currentUser ? "Naar mijn aanbod" : "Films ontdekken"
    );
    delete heroActionButton.dataset.featuredVideoId;
    if (rightCard) rightCard.hidden = false;
    homePage.style.backgroundImage = "";
  }
}

function navigateToSeries(seriesId) {
  const nextHash = `#series/${encodeURIComponent(seriesId)}`;
  if (window.location.hash === nextHash) {
    renderPageRoute();
  } else {
    window.location.hash = nextHash;
  }
}

function navigateToVideo(videoId) {
  const nextHash = `#video/${encodeURIComponent(videoId)}`;
  if (window.location.hash === nextHash) {
    renderPageRoute();
  } else {
    window.location.hash = nextHash;
  }
}

function stopDetailPlayback() {
  const media = videoDetailPlayer.querySelector("video");
  if (media) {
    saveActivePlaybackPosition();
    media.pause();
  }
  saveActivePlaybackPosition = () => {};
  videoDetailPlayer.replaceChildren();
  videoDetailPlayer.hidden = true;
}

function renderVideoDetail(item) {
  if (currentDetailVideo?.id !== item.id) {
    stopDetailPlayback();
  }
  currentDetailVideo = item;
  updateActiveNavigation(item.media_type === "episode" ? "series" : "films");
  seriesDetailPage.hidden = true;
  homePage.hidden = true;
  watchGate.hidden = true;
  videosPage.hidden = true;
  videoDetailPage.hidden = false;
  videoDetailTitle.textContent = item.title;
  videoDetailAuthor.textContent =
    item.media_type === "episode"
      ? `${item.series_title} · ${translate("Seizoen")} ${item.season_number}, ${translate("Aflevering").toLowerCase()} ${item.episode_number}`
      : translate("Toegevoegd aan Streamx");
  videoDetailBack.href =
    item.media_type === "episode" && item.series_id
      ? `#series/${encodeURIComponent(item.series_id)}`
      : "#films";
  videoDetailAgeRating.textContent = formatAgeRating(item.age_rating);
  videoDetailDescription.textContent = item.description ||
    translate("Voor deze video is nog geen beschrijving toegevoegd.");
  videoDetailWatchlistButton.hidden = !currentUser;
  const backdropUrl = item.backdrop_url ||
    (item.media_type === "episode" ? item.series_backdrop_url : null) ||
    item.poster_url ||
    item.series_poster_url;
  if (backdropUrl) {
    videoDetailPoster.src = backdropUrl;
    videoDetailPoster.hidden = false;
  } else {
    videoDetailPoster.removeAttribute("src");
    videoDetailPoster.hidden = true;
  }
  refreshDetailWatchButton();
  updateDetailWatchlistButton();
    if (footerLicense) {
    const isBlender = item.description?.toLowerCase().includes("blender");
    footerLicense.innerHTML = isBlender
      ? 'Bron: Blender Foundation (<a href="https://creativecommons.org" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>)'
      : "";
  }


  const relatedVideos = videoCards
    .map(({ video }) => video)
    .filter((video) =>
      video.id !== item.id &&
      (item.media_type === "episode"
        ? video.series_id === item.series_id
        : video.media_type === "film")
    )
    .slice(0, 10);
  videoRelatedList.replaceChildren();
  for (const relatedVideo of relatedVideos) {
    const button = document.createElement("button");
    button.className = "video-related-card";
    button.type = "button";
    button.setAttribute(
      "aria-label",
      translate(`Details bekijken: ${relatedVideo.title}`),
    );
    button.addEventListener("click", () => navigateToVideo(relatedVideo.id));
    const preview = document.createElement("span");
    preview.className = "video-related-poster";
    const relatedPosterUrl =
      relatedVideo.poster_url || relatedVideo.series_poster_url;
    if (relatedPosterUrl) {
      const poster = document.createElement("img");
      poster.src = relatedPosterUrl;
      poster.alt = "";
      poster.loading = "lazy";
      preview.append(poster);
    }
    const title = document.createElement("span");
    title.className = "video-related-title";
    title.textContent = relatedVideo.title;
    button.append(preview, title);
    videoRelatedList.append(button);
  }
}

function renderSeriesDetail(series) {
  stopDetailPlayback();
  currentDetailVideo = null;
  updateActiveNavigation("series");
  homePage.hidden = true;
  watchGate.hidden = true;
  videosPage.hidden = true;
  videoDetailPage.hidden = true;
  watchlistPage.hidden = true;
  seriesDetailPage.hidden = false;
  seriesDetailTitle.textContent = series.title;
  seriesDetailBack.href = "#series";
  seriesDetailDescription.textContent = series.description ||
    translate("Bekijk alle seizoenen en afleveringen van deze serie.");
  const backdropUrl = series.backdrop_url || series.poster_url;
  if (backdropUrl) {
    seriesDetailPoster.src = backdropUrl;
    seriesDetailPoster.hidden = false;
  } else {
    seriesDetailPoster.removeAttribute("src");
    seriesDetailPoster.hidden = true;
  }
  seriesEpisodesList.replaceChildren();

  const seasons = new Map();
  for (const episode of series.episodes) {
    if (!seasons.has(episode.season_number)) {
      seasons.set(episode.season_number, []);
    }
    seasons.get(episode.season_number).push(episode);
  }
  for (const [seasonNumber, episodes] of [...seasons.entries()].sort(
    ([left], [right]) => left - right,
  )) {
    const season = document.createElement("section");
    season.className = "series-season";
    const heading = document.createElement("h2");
    heading.textContent = `${translate("Seizoen")} ${seasonNumber}`;
    const episodeList = document.createElement("div");
    episodeList.className = "series-episode-list";

    for (const episode of episodes) {
      const card = document.createElement("article");
      card.className = "series-episode-card";
      const button = document.createElement("button");
      button.className = "series-episode-open";
      button.type = "button";
      button.setAttribute(
        "aria-label",
        `${translate("Aflevering")} ${episode.episode_number}${translate(" bekijken: ")}${episode.title}`,
      );
      button.addEventListener("click", () => navigateToVideo(episode.id));
      const image = document.createElement("img");
      image.className = "series-episode-poster";
      image.alt = "";
      image.loading = "lazy";
      const episodePosterUrl = episode.poster_url || series.poster_url;
      if (episodePosterUrl) image.src = episodePosterUrl;
      else image.hidden = true;
      const content = document.createElement("span");
      content.className = "series-episode-content";
      const number = document.createElement("span");
      number.className = "series-episode-number";
      number.textContent =
        `${translate("Aflevering")} ${episode.episode_number}`;
      const title = document.createElement("strong");
      title.textContent = episode.title;
      const description = document.createElement("span");
      description.className = "series-episode-description";
      description.textContent = episode.description || "";
      content.append(number, title, description);
      const playLabel = document.createElement("span");
      playLabel.className = "series-episode-play";
      playLabel.setAttribute("aria-hidden", "true");
      playLabel.textContent = "▶";
      button.append(image, content, playLabel);
      card.append(button);
      episodeList.append(card);
    }
    season.append(heading, episodeList);
    seriesEpisodesList.append(season);
  }
}

function updateActiveNavigation(activeNav) {
  for (const [link, key] of [
    [homeNavLink, "home"],
    [filmsNavLink, "films"],
    [seriesNavLink, "series"],
    [watchlistNavLink, "watchlist"],
  ]) {
    const active = key === activeNav;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

function renderPageRoute() {
    if (footerLicense) footerLicense.innerHTML = "";
  if (window.location.hash === "#my-list" && !currentUser) {
    window.location.hash = "#films";
    return;
  }

  const seriesRoute = /^#series\/([0-9a-f-]{36})$/i.exec(
    window.location.hash,
  );
  const selectedSeries = seriesRoute
    ? getSeriesCatalog().find((series) => series.id === seriesRoute[1])
    : null;
  if (selectedSeries) {
    renderSeriesDetail(selectedSeries);
    return;
  }

  const videoRoute = /^#video\/([0-9a-f-]{36})$/i.exec(window.location.hash);
  const selectedVideo = videoRoute
    ? videoCards.find(({ video }) => video.id === videoRoute[1])?.video
    : null;
  if (selectedVideo) {
    watchlistPage.hidden = true;
    renderVideoDetail(selectedVideo);
    return;
  }

  if (currentDetailVideo || !videoDetailPage.hidden) {
    stopDetailPlayback();
    currentDetailVideo = null;
  }
  if (window.location.hash === "#my-list") {
    videoDetailPage.hidden = true;
    seriesDetailPage.hidden = true;
    homePage.hidden = true;
    videosPage.hidden = true;
    watchlistPage.hidden = false;
    watchGate.hidden = true;
    updateActiveNavigation("watchlist");
    renderWatchlist();
    return;
  }
  videoDetailPage.hidden = true;
  seriesDetailPage.hidden = true;
  watchlistPage.hidden = true;
  const isCatalogPage =
    window.location.hash === "#films" ||
    window.location.hash === "#series" ||
    window.location.hash === "#videos-page";
  const nextMode =
    window.location.hash === "#series" ? "series" : "films";
  if (catalogMode !== nextMode) searchInput.value = "";
  catalogMode = nextMode;
  renderCatalog();
  updateHomeHero();
  homePage.hidden = isCatalogPage;
  videosPage.hidden = false;
  watchGate.hidden = isCatalogPage || Boolean(currentUser);


  const activeNav = isCatalogPage
    ? catalogMode
    : window.location.hash === "#home" || !window.location.hash
      ? "home"
      : "";
  updateActiveNavigation(activeNav);
}

function playCurrentDetailVideo() {
  if (!currentDetailVideo) return;
  if (!currentUser) {
    openAccountPanel();
    return;
  }
  if (!currentDetailVideo.video_url) {
    setAccountStatus("Deze video kan niet worden afgespeeld.", true);
    return;
  }
  let player = videoDetailPlayer.querySelector(".video-player");
  if (!player) {
    const video = currentDetailVideo;
    player = createVideoPlayer(video, video.video_url);
    videoDetailPlayer.replaceChildren(player);
    const media = player.querySelector("video");
    const savedProgress = readPlaybackProgress(video.id);
    if (savedProgress) {
      const restorePosition = () => {
        if (savedProgress.currentTime < media.duration - 5) {
          media.currentTime = savedProgress.currentTime;
        } else {
          removePlaybackProgress(video.id);
        }
      };
      if (media.readyState >= HTMLMediaElement.HAVE_METADATA) {
        restorePosition();
      } else {
        media.addEventListener("loadedmetadata", restorePosition, {
          once: true,
        });
      }
    }
  }
  videoDetailPlayer.hidden = false;
  const media = player.querySelector("video");
  if (media.ended) media.currentTime = 0;
  media.play().catch(() => {
    const loadingIndicator = player.querySelector(".video-loading");
    loadingIndicator.hidden = true;
    const status = player.querySelector(".video-player-status");
    status.textContent = "Deze video kan niet worden afgespeeld.";
    status.hidden = false;
  });
  videoDetailPlayer.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
    block: "center",
  });
}

async function loadUploadedVideos() {
  return loadVideoCatalogForCurrentAccount();
}

async function loadVideoCatalogForCurrentAccount() {
  if (!supabaseClient) return;
  const userId = currentUser?.id || "public";
  if (
    catalogLoadPromise &&
    catalogLoadedFor !== userId
  ) {
    await catalogLoadPromise;
  }
  if (catalogLoadPromise) return catalogLoadPromise;
  if (
    catalogLoadedFor === userId &&
    Date.now() - catalogLoadedAt < 30_000
  ) {
    return;
  }

  const loadPromise = userId === "public"
    ? fetchPublicVideos()
    : fetchUploadedVideos(userId);
  catalogLoadPromise = loadPromise;
  catalogLoadedFor = userId;
  try {
    const loaded = await loadPromise;
    if (loaded && (currentUser?.id || "public") === userId) {
      catalogLoadedAt = Date.now();
    }
  } finally {
    if (catalogLoadPromise === loadPromise) {
      catalogLoadPromise = null;
    }
  }
}

async function fetchUploadedVideos(userId) {
  if (!supabaseClient || !currentUser || currentUser.id !== userId) return false;
  const [videosResult, seriesResult] = await Promise.all([
    supabaseClient
      .from("videos")
      .select(
        "id, title, description, age_rating, video_url, poster_url, backdrop_url, type, media_type, series_id, season_number, episode_number, author_name, user_id",
      )
      .order("created_at", { ascending: true }),
    supabaseClient
      .from("video_series")
      .select("id, title, description, poster_url, backdrop_url")
      .order("created_at", { ascending: true }),
  ]);
  if (videosResult.error) {
    setAccountStatus(`Video's laden mislukt: ${videosResult.error.message}`, true);
    return false;
  }
  if (seriesResult.error) {
    setAccountStatus(`Series laden mislukt: ${seriesResult.error.message}`, true);
    return false;
  }
  if (currentUser?.id !== userId) return false;
  videoSeriesById.clear();
  for (const series of seriesResult.data) {
    videoSeriesById.set(series.id, {
      id: series.id,
      title: series.title,
      description: series.description,
      poster_url: series.poster_url,
      backdrop_url: series.backdrop_url,
    });
  }
  if (currentUser?.id !== userId) return false;
  const availability = await filterVideosByAvailability(videosResult.data);
  if (currentUser?.id !== userId) return false;
  await loadPersonalVideoData(availability.videos);
  if (currentUser?.id !== userId) return false;
  for (const record of availability.videos) renderUploadedVideo(record);
  renderWatchlist();
  renderPageRoute();
  if (availability.availabilityCheckFailed) {
    setAccountStatus(
      "GitHub kon sommige video's niet controleren; die blijven voorlopig zichtbaar.",
      true,
    );
  }
  return true;
}

async function loadPublicVideos() {
  return loadVideoCatalogForCurrentAccount();
}

async function fetchPublicVideos() {
  if (!supabaseClient || currentUser) return false;
  const { data, error } = await supabaseClient
    .from("video_catalog")
    .select(
      "id, title, description, age_rating, poster_url, type, author_name, created_at, media_type, series_id, season_number, episode_number, series_title, series_description, series_poster_url, video_url, backdrop_url, series_backdrop_url",
    )
    .order("created_at", { ascending: true });
  if (error) {
    setAccountStatus(`Video's laden mislukt: ${error.message}`, true);
    return false;
  }
  if (currentUser) return false;
  const availability = await filterVideosByAvailability(data);
  if (currentUser) return false;
  for (const record of availability.videos) renderUploadedVideo(record);
  renderPageRoute();
  if (availability.availabilityCheckFailed) {
    setAccountStatus(
      "GitHub kon sommige video's niet controleren; die blijven voorlopig zichtbaar.",
      true,
    );
  }
  return true;
}

async function loadPersonalVideoData(videos) {
  const userId = currentUser?.id;
  if (!supabaseClient || !userId) return;
  const [watchlistResult, progressResult] = await Promise.all([
    supabaseClient
      .from("video_watchlist")
      .select("video_id")
      .eq("user_id", userId),
    supabaseClient
      .from("video_watch_progress")
      .select("video_id, position_seconds, duration_seconds, updated_at")
      .eq("user_id", userId),
  ]);
  if (currentUser?.id !== userId) return;

  const errors = [];
  watchlistVideoIds.clear();
  if (watchlistResult.error) {
    errors.push(`Mijn lijst synchroniseren mislukt: ${watchlistResult.error.message}`);
  } else {
    for (const entry of watchlistResult.data) {
      if (typeof entry.video_id === "string") {
        watchlistVideoIds.add(entry.video_id);
      }
    }
  }

  if (progressResult.error) {
    errors.push(
      `Kijkvoortgang synchroniseren mislukt: ${progressResult.error.message}`,
    );
  } else {
    const remoteProgress = new Map(
      progressResult.data.map((entry) => [
        entry.video_id,
        {
          currentTime: entry.position_seconds,
          duration: entry.duration_seconds,
          updatedAt: Date.parse(entry.updated_at) || 0,
        },
      ]),
    );
    for (const video of videos) {
      const local = readPlaybackProgress(video.id);
      const remote = remoteProgress.get(video.id);
      const localCanResume = hasResumablePlaybackProgress(local);
      const remoteCanResume = hasResumablePlaybackProgress(remote);
      if (remoteCanResume) {
        if (!localCanResume || remote.updatedAt >= local.updatedAt) {
          storePlaybackProgress(video.id, remote);
        } else {
          syncPlaybackProgress(video.id, local);
        }
      } else if (localCanResume) {
        syncPlaybackProgress(video.id, local);
      } else if (remote) {
        if (local) removePlaybackProgress(video.id);
        else deleteRemotePlaybackProgress(video.id);
      } else if (local) {
        removePlaybackProgress(video.id);
      }
    }
  }

  setAccountStatus(
    errors.length
      ? errors.join(" ")
      : "Mijn lijst en kijkvoortgang zijn gesynchroniseerd.",
    errors.length > 0,
  );
}

videoDetailWatchButton.addEventListener("click", playCurrentDetailVideo);
videoDetailWatchlistButton.addEventListener("click", () => {
  if (currentDetailVideo) {
    toggleVideoWatchlist(currentDetailVideo.id, videoDetailWatchlistButton);
  }
});
window.addEventListener("hashchange", renderPageRoute);
window.addEventListener("pagehide", () => saveActivePlaybackPosition());

function parseGitHubReleaseVideoUrl(videoUrl) {
  if (typeof videoUrl !== "string") return null;
  try {
    const url = new URL(videoUrl);
    if (
      url.protocol !== "https:" ||
      url.hostname !== "github.com" ||
      url.port ||
      url.username ||
      url.password ||
      url.hash
    ) {
      return null;
    }
    const segments = url.pathname.split("/").map((segment) => {
      try {
        return decodeURIComponent(segment);
      } catch {
        return "";
      }
    });
    if (
      segments.length !== 7 ||
      !segments[1] ||
      !segments[2] ||
      segments[3] !== "releases" ||
      segments[4] !== "download" ||
      !segments[5] ||
      !segments[6].toLowerCase().endsWith(".mp4") ||
      segments[6].includes("/")
    ) {
      return null;
    }
    return {
      repository: `${segments[1]}/${segments[2]}`,
      tag: segments[5],
      assetName: segments[6],
    };
  } catch {
    return null;
  }
}

function cacheVideoAvailability(video, available, checkFailed = false) {
  availabilityCache.set(video.id, {
    available,
    checkFailed,
    expiresAt: Date.now() + (checkFailed ? 30_000 : 60_000),
  });
}

async function filterVideosByAvailability(videos) {
  const availableVideos = [];
  const pendingVideos = [];
  let availabilityCheckFailed = false;
  const now = Date.now();

  for (const video of videos) {
    const cached = availabilityCache.get(video.id);
    if (cached && cached.expiresAt > now) {
      if (cached.available) availableVideos.push(video);
      if (cached.checkFailed) availabilityCheckFailed = true;
      continue;
    }
    if (typeof video.video_url !== "string" || !video.video_url) {
      cacheVideoAvailability(video, true, true);
      availableVideos.push(video);
      availabilityCheckFailed = true;
      continue;
    }
    const reference = parseGitHubReleaseVideoUrl(video.video_url);
    if (!reference) {
      console.error("Video heeft geen geldige publieke GitHub Release-URL:", video.id);
      cacheVideoAvailability(video, false);
      continue;
    }
    pendingVideos.push({ video, reference });
  }

  const videosByRepository = new Map();
  for (const item of pendingVideos) {
    if (!videosByRepository.has(item.reference.repository)) {
      videosByRepository.set(item.reference.repository, new Map());
    }
    const videosByTag = videosByRepository.get(item.reference.repository);
    if (!videosByTag.has(item.reference.tag)) {
      videosByTag.set(item.reference.tag, []);
    }
    videosByTag.get(item.reference.tag).push(item);
  }

  for (const [repository, videosByTag] of videosByRepository) {
    const unresolvedTags = new Set(videosByTag.keys());
    for (let page = 1; page <= 10 && unresolvedTags.size > 0; page += 1) {
      let response;
      try {
        response = await fetch(
          `https://api.github.com/repos/${repository}/releases?per_page=100&page=${page}`,
          {
            headers: { Accept: "application/vnd.github+json" },
            cache: "default",
          },
        );
      } catch (error) {
        console.error("GitHub-releasecontrole mislukt (HTTP 0):", error);
        availabilityCheckFailed = true;
        break;
      }

      if (!response.ok) {
        const body = await response.text();
        console.error(
          `GitHub-releasecontrole mislukt (HTTP ${response.status}):`,
          body,
        );
        if (response.status === 404) {
          for (const entries of videosByTag.values()) {
            for (const { video } of entries) {
              cacheVideoAvailability(video, false);
            }
          }
          unresolvedTags.clear();
        } else {
          availabilityCheckFailed = true;
        }
        break;
      }

      let releases;
      try {
        releases = await response.json();
      } catch (error) {
        console.error(
          `GitHub-releasecontrole antwoord kon niet worden gelezen (HTTP ${response.status}):`,
          error,
        );
        availabilityCheckFailed = true;
        break;
      }
      if (!Array.isArray(releases)) {
        console.error(
          `GitHub-releasecontrole gaf een ongeldig antwoord (HTTP ${response.status}).`,
        );
        availabilityCheckFailed = true;
        break;
      }

      for (const release of releases) {
        const entries = videosByTag.get(release.tag_name);
        if (!entries) continue;
        for (const { video, reference } of entries) {
          const available = Array.isArray(release.assets) &&
            release.assets.some((asset) => asset.name === reference.assetName);
          cacheVideoAvailability(video, available);
        }
        unresolvedTags.delete(release.tag_name);
      }

      if (releases.length < 100) {
        for (const tag of unresolvedTags) {
          for (const { video } of videosByTag.get(tag)) {
            cacheVideoAvailability(video, false);
          }
        }
        unresolvedTags.clear();
      }
    }

    if (unresolvedTags.size > 0) {
      availabilityCheckFailed = true;
      for (const tag of unresolvedTags) {
        for (const { video } of videosByTag.get(tag)) {
          cacheVideoAvailability(video, true, true);
        }
      }
    }
  }

  for (const item of pendingVideos) {
    const cached = availabilityCache.get(item.video.id);
    if (cached?.available) availableVideos.push(item.video);
    if (cached?.checkFailed) availabilityCheckFailed = true;
  }
  return { videos: availableVideos, availabilityCheckFailed };
}

async function loadAuthSession() {
  if (!supabaseClient) {
    accountPanel.open = true;
    setAccountStatus(
      configuredUrl && configuredKey
        ? "De Supabase-client kon niet worden geladen. Controleer je internetverbinding en laad de pagina opnieuw."
        : "Supabase is nog niet ingesteld. Vul de project-URL en publishable/anon key in supabase-config.js in.",
      true,
    );
    return;
  }

  const { data, error } = await supabaseClient.auth.getSession();
  if (error) {
    setAccountStatus(
      `Inloggen controleren mislukt: ${error.message}`,
      true,
    );
    return;
  }
  renderAccount(data.session?.user ?? null);
  if (currentUser) {
    await loadUploadedVideos();
  } else {
    await loadPublicVideos();
  }
}

async function authenticate(action) {
  if (!supabaseClient) {
    setAccountStatus(
      "Supabase is nog niet ingesteld. Vul eerst supabase-config.js in.",
      true,
    );
    return;
  }

  const email = accountEmail.value.trim();
  const password = accountPassword.value;
  if (!email || !password) {
    setAccountStatus("Vul je e-mailadres en wachtwoord in.", true);
    return;
  }

  setAccountStatus("Even geduld...");
  let result;
  try {
    result =
      action === "sign-in"
        ? await supabaseClient.auth.signInWithPassword({
            email,
            password,
          })
        : await supabaseClient.auth.signUp({
            email,
            password,
            options: {
              data: {
                display_name: (
                  accountName.value.trim() || email.split("@")[0]
                )
                  .slice(0, 40)
                  .trim(),
              },
            },
          });
  } catch (error) {
    setAccountStatus(`Inloggen mislukt: ${error.message}`, true);
    return;
  }
  if (result.error) {
    setAccountStatus(`Inloggen mislukt: ${result.error.message}`, true);
    return;
  }

  if (action === "sign-up" && !result.data.session) {
    setAccountStatus(
      "Account aangemaakt. Bevestig je e-mailadres via de mail.",
    );
    return;
  }

  renderAccount(result.data.user);
  accountPanel.open = false;
  accountPassword.value = "";
  await loadUploadedVideos();
  if (action === "sign-up") {
    accountPanel.open = true;
    await createRecoveryCode();
  }
}

signInButton.addEventListener("click", () => authenticate("sign-in"));
signUpButton.addEventListener("click", () => authenticate("sign-up"));
newRecoveryCodeButton.addEventListener("click", createRecoveryCode);
document
  .querySelector("#copy-recovery-code")
  .addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(recoveryCode.textContent);
      setAccountStatus("Herstelcode gekopieerd. Bewaar hem veilig.");
    } catch {
      setAccountStatus(
        "Kopiëren lukte niet. Selecteer de code en kopieer hem handmatig.",
        true,
      );
    }
  });

recoveryForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient) {
    setAccountStatus(
      "Supabase is nog niet bereikbaar. Probeer het later opnieuw.",
      true,
    );
    return;
  }

  const email = document.querySelector("#recovery-email").value.trim();
  const code = document.querySelector("#recovery-token").value.trim();
  const password = document.querySelector("#recovery-new-password").value;
  if (password.length < 8) {
    setAccountStatus(
      "Je nieuwe wachtwoord moet minimaal 8 tekens hebben.",
      true,
    );
    return;
  }

  const submitButton = document.querySelector("#reset-password-button");
  submitButton.disabled = true;
  setAccountStatus("Wachtwoord wordt hersteld...");
  try {
    const { data, error } = await supabaseClient.functions.invoke(
      "reset-password",
      { body: { email, code, newPassword: password } },
    );
    if (data?.error) {
      setAccountStatus(
        `Wachtwoord herstellen mislukt: ${data.error}`,
        true,
      );
    } else if (error) {
      setAccountStatus(
        `Wachtwoord herstellen mislukt: ${error.message}`,
        true,
      );
    } else {
      recoveryForm.reset();
      recoveryCodeResult.hidden = true;
      setAccountStatus(
        "Wachtwoord gewijzigd. Je kunt nu inloggen met je nieuwe wachtwoord.",
      );
    }
  } catch (error) {
    setAccountStatus(
      `Wachtwoord herstellen mislukt: ${error.message}`,
      true,
    );
  } finally {
    submitButton.disabled = false;
  }
});

signOutButton.addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();
  if (error) {
    setAccountStatus(`Uitloggen mislukt: ${error.message}`, true);
    return;
  }
  renderAccount(null);
  setAccountStatus("Je bent uitgelogd.");
});

if (supabaseClient) {
  supabaseClient.auth.onAuthStateChange((_event, session) => {
    renderAccount(session?.user ?? null);
    window.setTimeout(() => {
      if (session?.user) {
        loadUploadedVideos();
      } else {
        loadPublicVideos();
      }
    }, 0);
  });
}

document.addEventListener("streamx:languagechange", () => {
  updateUploadTypeFields();
  heroActionButton.textContent = translate(
    currentUser ? "Naar mijn aanbod" : "Films ontdekken",
  );
  if (currentUser) {
    const displayName =
      currentUser.user_metadata?.display_name ||
      currentUser.email?.split("@")[0] ||
      "Gebruiker";
    accountSummary.textContent = translate("Account · ") + displayName;
  }
  if (accountStatus.dataset.i18nMessage) {
    accountStatus.textContent = translate(accountStatus.dataset.i18nMessage);
  }
  if (videoSaveStatus.dataset.i18nMessage) {
    videoSaveStatus.textContent = translate(videoSaveStatus.dataset.i18nMessage);
  }
  const player = videoDetailPlayer.querySelector(".video-player");
  if (player) {
    const media = player.querySelector("video");
    const playButton = player.querySelector(".video-play-button");
    playButton?.setAttribute(
      "aria-label",
      translate(media.paused ? "Afspelen" : "Pauzeren"),
    );
    player.querySelector(".video-rewind-button")?.setAttribute(
      "aria-label",
      translate("10 seconden terug"),
    );
    player.querySelector(".video-rewind-button")?.setAttribute(
      "title",
      translate("10 seconden terug"),
    );
    player.querySelector(".video-forward-button")?.setAttribute(
      "aria-label",
      translate("10 seconden verder"),
    );
    player.querySelector(".video-forward-button")?.setAttribute(
      "title",
      translate("10 seconden verder"),
    );
    const fullscreenLabel = document.fullscreenElement === player
      ? "Volledig scherm verlaten"
      : "Volledig scherm";
    player.querySelector(".video-fullscreen-button")?.setAttribute(
      "aria-label",
      translate(fullscreenLabel),
    );
    player.querySelector(".video-fullscreen-button")?.setAttribute(
      "title",
      translate(fullscreenLabel),
    );
    player.querySelector(".video-progress")?.setAttribute(
      "aria-label",
      translate("Voortgang video"),
    );
  }
  renderPageRoute();
});

loadAuthSession();

searchInput.addEventListener("input", filterVideos);
clearSearchButton.addEventListener("click", () => {
  searchInput.value = "";
  filterVideos();
  searchInput.focus();
});
document
  .querySelector("#video-search")
  .addEventListener("submit", (event) => {
    event.preventDefault();
    searchInput.focus();
  });

heroActionButton.addEventListener("click", () => {
  const featuredId = heroActionButton.dataset.featuredVideoId;
  if (featuredId) {
    navigateToVideo(featuredId);
    return;
  }
  if (window.location.hash === "#films") {
    videosPage.scrollIntoView({ behavior: "smooth" });
  } else {
    window.location.hash = "#films";
  }
});

gateLoginButton.addEventListener("click", openAccountPanel);
watchlistNavLink.addEventListener("click", (event) => {
  if (!currentUser) {
    event.preventDefault();
    openAccountPanel();
  }
});

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPromptEvent = event;
  installAppButton.hidden = false;
});
installAppButton.addEventListener("click", async () => {
  if (!installPromptEvent) return;
  await installPromptEvent.prompt();
  await installPromptEvent.userChoice;
  installPromptEvent = null;
  installAppButton.hidden = true;
});
window.addEventListener("appinstalled", () => {
  installPromptEvent = null;
  installAppButton.hidden = true;
});
if (
  "serviceWorker" in navigator &&
  (location.protocol === "https:" || location.hostname === "localhost")
) {
  navigator.serviceWorker.register("./sw.js").catch((error) => {
    console.error(
      "Webapp offline-ondersteuning registreren mislukt.",
      error,
    );
  });
}
