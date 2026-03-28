// ============================================
// CONTENT SCRIPT — FIXED
// ============================================

(function () {
  var NDE_TERMS = [
    "near-death experience", "near death experience", "nde",
    "shared death experience", "shared-death experience", "sde",
    "out-of-body experience", "out of body experience", "obe",
    "life review", "tunnel of light", "clinical death",
    "cardiac arrest consciousness", "deathbed vision",
    "after-death communication", "greyson scale"
  ];

  try {
    var bodyText = (document.body && document.body.innerText) || "";
    var pageText = bodyText.toLowerCase();

    var detected = NDE_TERMS.filter(function (term) {
      return pageText.indexOf(term) !== -1;
    });

    if (detected.length > 0) {
      chrome.runtime.sendMessage({
        action: "ndeTermsDetected",
        terms: detected,
        url: window.location.href
      }, function () {
        // Ignore errors silently if background isn't ready
        if (chrome.runtime.lastError) {
          // no-op
        }
      });
    }
  } catch (e) {
    // Silent fail — content script should never break the page
  }
})();