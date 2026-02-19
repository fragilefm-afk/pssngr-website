// PSSNGR Record Label - Main Script
// https://pssngr.dance/

document.addEventListener("DOMContentLoaded", function () {
  // Smooth Scrolling for Anchor Links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("href").substring(1);
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        const start = window.scrollY;
        const end = targetElement.offsetTop;
        const duration = 1000;
        const startTime = performance.now();

        const easeOutQuad = (t) => t * (2 - t);

        const animateScroll = (currentTime) => {
          const elapsed = currentTime - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const easedProgress = easeOutQuad(progress);
          window.scrollTo(0, start + (end - start) * easedProgress);
          if (progress < 1) {
            requestAnimationFrame(animateScroll);
          }
        };

        requestAnimationFrame(animateScroll);
      }
    });
  });

  // Lazy Load Spotify Players
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const iframe = entry.target;
        iframe.src = iframe.dataset.src;
        observer.unobserve(iframe);
      }
    });
  });

  document.querySelectorAll(".w-embed.w-iframe iframe").forEach((iframe) => {
    iframe.dataset.src = iframe.src;
    iframe.src = "";
    observer.observe(iframe);
  });

  // Spotify Iframe API
  window.onSpotifyIframeApiReady = (IFrameAPI) => {
    console.log("Spotify Iframe API is ready!");
  };

  // Dropdown Toggle - Stop Spotify Playback
  document.querySelectorAll(".toggle.white").forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const dropdown = toggle.closest(".w-dropdown");
      const dropdownList = dropdown.querySelector(".w-dropdown-list");
      const iframe = dropdown.querySelector(".w-embed iframe");

      // Stop all other Spotify players
      document.querySelectorAll(".w-dropdown").forEach((otherDropdown) => {
        if (otherDropdown !== dropdown) {
          const otherIframe = otherDropdown.querySelector(".w-embed iframe");
          if (otherIframe) {
            otherIframe.contentWindow.postMessage({ command: "pause" }, "*");
          }
        }
      });

      const isOpen = dropdownList.style.display === "block";
      if (isOpen && iframe) {
        iframe.contentWindow.postMessage({ command: "pause" }, "*");
      }
    });
  });

  // Listen for Spotify Iframe messages
  window.addEventListener("message", (event) => {
    if (event.origin !== "https://open.spotify.com") return;
    const data = event.data;
    console.log("Spotify message received:", data);
  });
});
