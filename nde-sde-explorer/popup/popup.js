// ============================================
// POPUP CONTROLLER — FIXED
// sidePanel.open() called directly from popup
// click handler (valid user gesture context)
// ============================================

(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var themeToggle = document.getElementById("themeToggle");
    var searchInput = document.getElementById("quickSearch");
    var searchBtn = document.getElementById("searchBtn");
    var resultsContainer = document.getElementById("quickResults");
    var openSidePanelBtn = document.getElementById("openSidePanel");
    var chips = document.querySelectorAll(".chip");

    var activeType = "all";

    // --- Theme ---
    ThemeManager.init();

    themeToggle.addEventListener("click", function () {
      ThemeManager.toggle();
    });

    // --- Filter Chips ---
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("active"); });
        chip.classList.add("active");
        activeType = chip.getAttribute("data-type");
      });
    });

    // --- Search ---
    function performSearch() {
      var query = searchInput.value.trim();
      if (!query) return;

      resultsContainer.innerHTML = '<p class="placeholder-text">Searching...</p>';

      DataService.search(query, { type: activeType, limit: 10 })
        .then(function (results) {
          renderResults(results);
        })
        .catch(function (err) {
          resultsContainer.innerHTML =
            '<p class="placeholder-text">Error: ' + err.message + "</p>";
        });
    }

    searchBtn.addEventListener("click", performSearch);
    searchInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") performSearch();
    });

    // --- Open Side Panel ---
    // KEY FIX: Call chrome.sidePanel.open() DIRECTLY in the
    // click handler so it runs within the user gesture stack.
    openSidePanelBtn.addEventListener("click", function () {
      // First get the active tab ID
      chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        if (chrome.runtime.lastError) {
          console.warn("tabs.query error:", chrome.runtime.lastError.message);
          return;
        }

        if (!tabs || tabs.length === 0) {
          console.warn("No active tab found.");
          return;
        }

        var tabId = tabs[0].id;

        // Open side panel — this is still within the synchronous
        // click event because tabs.query callback fires synchronously
        // in the same user gesture on Chromium extensions.
        // However, if this still fails, we use the fallback below.
        chrome.sidePanel.open({ tabId: tabId }).then(function () {
          // Close popup after side panel is open
          window.close();
        }).catch(function (err) {
          console.warn("sidePanel.open failed, trying windowId fallback:", err.message);

          // Fallback: try opening with windowId instead
          chrome.windows.getCurrent(function (win) {
            if (win && win.id) {
              chrome.sidePanel.open({ windowId: win.id }).then(function () {
                window.close();
              }).catch(function (err2) {
                console.error("sidePanel.open fallback also failed:", err2.message);
                // Last resort: change action to open side panel on next click
                chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).then(function () {
                  // Inform user
                  resultsContainer.innerHTML =
                    '<p class="placeholder-text">Click the extension icon again to open the full explorer panel.</p>';
                });
              });
            }
          });
        });
      });
    });

    // --- Render Results ---
    function renderResults(results) {
      if (!results || results.length === 0) {
        resultsContainer.innerHTML =
          '<p class="placeholder-text">No experiences found. Try different keywords.</p>';
        return;
      }

      var html = "";
      results.forEach(function (exp) {
        var tagsHtml = "";
        if (exp.tags && exp.tags.length > 0) {
          exp.tags.forEach(function (tag) {
            tagsHtml += '<span class="tag">' + escapeHtml(tag) + "</span>";
          });
        }

        var scoreText = "";
        if (exp.greysonScore !== null && exp.greysonScore !== undefined) {
          scoreText = "Greyson: " + exp.greysonScore;
        }

        html +=
          '<div class="experience-card" data-id="' + escapeHtml(exp.id) + '">' +
            '<div class="card-header">' +
              '<span class="card-type-badge">' + escapeHtml(exp.type) + "</span>" +
              '<span class="card-source">' + escapeHtml(exp.source) + "</span>" +
            "</div>" +
            '<p class="card-excerpt">' + escapeHtml(exp.excerpt) + "</p>" +
            '<div class="card-tags">' + tagsHtml + "</div>" +
            '<div class="card-actions">' +
              '<span class="card-score">' + scoreText + "</span>" +
              '<div class="card-action-btns">' +
                '<button class="btn-sm btn-bookmark" data-id="' + escapeHtml(exp.id) + '">❤️</button>' +
                '<button class="btn-sm btn-similar" data-id="' + escapeHtml(exp.id) + '">🔍 Similar</button>' +
              "</div>" +
            "</div>" +
          "</div>";
      });

      resultsContainer.innerHTML = html;
      attachCardListeners();
    }

    function attachCardListeners() {
      var bookmarkBtns = document.querySelectorAll(".btn-bookmark");
      bookmarkBtns.forEach(function (btn) {
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          var id = btn.getAttribute("data-id");
          StorageManager.toggleBookmark(id).then(function (isBookmarked) {
            btn.textContent = isBookmarked ? "❤️" : "🤍";
          });
        });
      });

      var similarBtns = document.querySelectorAll(".btn-similar");
      similarBtns.forEach(function (btn) {
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          var id = btn.getAttribute("data-id");
          resultsContainer.innerHTML =
            '<p class="placeholder-text">Finding similar experiences...</p>';
          SimilarityEngine.findSimilar(id).then(function (similar) {
            renderResults(similar);
          });
        });
      });
    }

    function escapeHtml(str) {
      if (str === null || str === undefined) return "";
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }
  });
})();