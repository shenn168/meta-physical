(function () {
  document.addEventListener("DOMContentLoaded", function () {

    var themeToggle = document.getElementById("themeToggle");
    var tabs = document.querySelectorAll(".tab");
    var tabContents = document.querySelectorAll(".tab-content");
    var filtersToggle = document.getElementById("filtersToggle");
    var filtersBody = document.getElementById("filtersBody");
    var chipFilters = document.querySelectorAll(".chip-filter");
    var mainSearch = document.getElementById("mainSearch");
    var mainSearchBtn = document.getElementById("mainSearchBtn");
    var searchResults = document.getElementById("searchResults");
    var applyFiltersBtn = document.getElementById("applyFilters");
    var greysonMin = document.getElementById("greysonMin");
    var greysonMax = document.getElementById("greysonMax");
    var greysonLabel = document.getElementById("greysonLabel");
    var themeGrid = document.getElementById("themeGrid");
    var exportCSVBtn = document.getElementById("exportCSV");
    var exportJSONBtn = document.getElementById("exportJSON");
    var exportMDBtn = document.getElementById("exportMD");
    var annotationModal = document.getElementById("annotationModal");
    var detailModal = document.getElementById("detailModal");
    var closeAnnotationBtn = document.getElementById("closeAnnotation");
    var closeDetailBtn = document.getElementById("closeDetail");
    var saveAnnotationBtn = document.getElementById("saveAnnotation");
    var cancelAnnotationBtn = document.getElementById("cancelAnnotation");
    var annotationBackdrop = document.getElementById("annotationBackdrop");
    var detailBackdrop = document.getElementById("detailBackdrop");
    var detailSimilarBtn = document.getElementById("detailSimilar");
    var detailAnnotateBtn = document.getElementById("detailAnnotate");
    var detailBookmarkBtn = document.getElementById("detailBookmark");

    var selectedTags = {};
    var currentExperience = null;

    ThemeManager.init();
    themeToggle.addEventListener("click", function () {
      ThemeManager.toggle();
    });

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) { t.classList.remove("active"); });
        tabContents.forEach(function (tc) { tc.classList.remove("active"); });
        tab.classList.add("active");
        var targetId = "tab-" + tab.getAttribute("data-tab");
        var targetEl = document.getElementById(targetId);
        if (targetEl) targetEl.classList.add("active");

        var tabName = tab.getAttribute("data-tab");
        if (tabName === "collection") loadCollection();
        if (tabName === "explore") loadExploreData();
      });
    });

    filtersToggle.addEventListener("click", function () {
      var isCollapsed = filtersBody.classList.contains("collapsed");
      filtersBody.classList.toggle("collapsed");
      filtersToggle.textContent = isCollapsed ? "▾ Advanced Filters" : "▸ Advanced Filters";
    });

    chipFilters.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var tag = chip.getAttribute("data-tag");
        chip.classList.toggle("selected");
        if (selectedTags[tag]) {
          delete selectedTags[tag];
        } else {
          selectedTags[tag] = true;
        }
      });
    });

    function updateGreysonLabel() {
      var minVal = parseInt(greysonMin.value, 10);
      var maxVal = parseInt(greysonMax.value, 10);
      greysonLabel.textContent = minVal + " – " + maxVal;
    }
    greysonMin.addEventListener("input", updateGreysonLabel);
    greysonMax.addEventListener("input", updateGreysonLabel);

    function getFilters() {
      return {
        type: document.getElementById("filterType").value,
        source: document.getElementById("filterSource").value,
        greysonMin: parseInt(greysonMin.value, 10),
        greysonMax: parseInt(greysonMax.value, 10),
        tags: Object.keys(selectedTags),
        limit: 50
      };
    }

    function performSearch() {
      var query = mainSearch.value.trim();
      var filters = getFilters();
      searchResults.innerHTML = '<p class="placeholder-text">Searching...</p>';

      DataService.search(query, filters)
        .then(function (results) {
          renderResults(results, searchResults);
        })
        .catch(function (err) {
          searchResults.innerHTML = '<p class="placeholder-text">Error: ' + err.message + "</p>";
        });
    }

    mainSearchBtn.addEventListener("click", performSearch);
    mainSearch.addEventListener("keydown", function (e) {
      if (e.key === "Enter") performSearch();
    });
    applyFiltersBtn.addEventListener("click", performSearch);

    themeGrid.addEventListener("click", function (e) {
      var tile = e.target.closest(".theme-tile");
      if (!tile) return;
      var tag = tile.getAttribute("data-tag");

      tabs.forEach(function (t) { t.classList.remove("active"); });
      tabContents.forEach(function (tc) { tc.classList.remove("active"); });
      var searchTab = document.querySelector('[data-tab="search"]');
      var searchContent = document.getElementById("tab-search");
      if (searchTab) searchTab.classList.add("active");
      if (searchContent) searchContent.classList.add("active");

      selectedTags = {};
      selectedTags[tag] = true;
      chipFilters.forEach(function (c) {
        if (c.getAttribute("data-tag") === tag) {
          c.classList.add("selected");
        } else {
          c.classList.remove("selected");
        }
      });

      filtersBody.classList.remove("collapsed");
      filtersToggle.textContent = "▾ Advanced Filters";
      mainSearch.value = "";
      performSearch();
    });

    function renderResults(results, container) {
      if (!results || results.length === 0) {
        container.innerHTML = '<p class="placeholder-text">No experiences found.</p>';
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
                '<button class="btn-sm btn-annotate" data-id="' + escapeHtml(exp.id) + '">📝</button>' +
              "</div>" +
            "</div>" +
          "</div>";
      });

      container.innerHTML = html;
      attachCardListeners(container);
    }

    function attachCardListeners(container) {
      container.querySelectorAll(".experience-card").forEach(function (card) {
        card.addEventListener("click", function (e) {
          if (e.target.closest(".btn-sm")) return;
          openDetailModal(card.getAttribute("data-id"));
        });
      });

      container.querySelectorAll(".btn-bookmark").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          StorageManager.toggleBookmark(btn.getAttribute("data-id")).then(function (isBM) {
            btn.textContent = isBM ? "❤️" : "🤍";
          });
        });
      });

      container.querySelectorAll(".btn-similar").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          searchResults.innerHTML = '<p class="placeholder-text">Finding similar experiences...</p>';
          SimilarityEngine.findSimilar(btn.getAttribute("data-id")).then(function (similar) {
            renderResults(similar, searchResults);
          });
        });
      });

      container.querySelectorAll(".btn-annotate").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          openAnnotationModal(btn.getAttribute("data-id"));
        });
      });
    }

    function openDetailModal(id) {
      DataService.getById(id).then(function (exp) {
        if (!exp) return;
        currentExperience = exp;

        document.getElementById("detailTitle").textContent = exp.type.toUpperCase() + " — " + exp.source;

        var tagsHtml = "";
        if (exp.tags) {
          exp.tags.forEach(function (t) { tagsHtml += '<span class="tag">' + escapeHtml(t) + "</span>"; });
        }

        var annotationHtml = "";
        if (exp.annotation) {
          annotationHtml =
            '<div style="margin-top:12px;">' +
              '<strong style="font-size:12px;color:var(--accent);">📝 Your Annotation:</strong>' +
              '<p style="font-size:13px;color:var(--text-secondary);margin-top:4px;">' + escapeHtml(exp.annotation) + "</p>" +
            "</div>";
        }

        document.getElementById("detailBody").innerHTML =
          '<div class="detail-meta">' +
            "<span>📊 Greyson Score: " + (exp.greysonScore !== null ? exp.greysonScore : "N/A") + "</span>" +
            "<span>🏷️ Source: " + escapeHtml(exp.source) + "</span>" +
            "<span>📅 " + escapeHtml(exp.date || "Unknown date") + "</span>" +
          "</div>" +
          '<div class="detail-themes">' + tagsHtml + "</div>" +
          '<div class="detail-full-text">' + escapeHtml(exp.fullText || exp.excerpt) + "</div>" +
          annotationHtml;

        detailModal.classList.remove("hidden");
      });
    }

    function closeDetailModal() { detailModal.classList.add("hidden"); currentExperience = null; }
    closeDetailBtn.addEventListener("click", closeDetailModal);
    detailBackdrop.addEventListener("click", closeDetailModal);

    detailSimilarBtn.addEventListener("click", function () {
      if (!currentExperience) return;
      var id = currentExperience.id;
      closeDetailModal();

      tabs.forEach(function (t) { t.classList.remove("active"); });
      tabContents.forEach(function (tc) { tc.classList.remove("active"); });
      var st = document.querySelector('[data-tab="search"]');
      var sc = document.getElementById("tab-search");
      if (st) st.classList.add("active");
      if (sc) sc.classList.add("active");

      searchResults.innerHTML = '<p class="placeholder-text">Finding similar experiences...</p>';
      SimilarityEngine.findSimilar(id).then(function (similar) {
        renderResults(similar, searchResults);
      });
    });

    detailAnnotateBtn.addEventListener("click", function () {
      if (!currentExperience) return;
      var id = currentExperience.id;
      closeDetailModal();
      openAnnotationModal(id);
    });

    detailBookmarkBtn.addEventListener("click", function () {
      if (!currentExperience) return;
      StorageManager.toggleBookmark(currentExperience.id).then(function (isBM) {
        detailBookmarkBtn.textContent = isBM ? "💔 Unbookmark" : "❤️ Bookmark";
      });
    });

    function openAnnotationModal(id) {
      DataService.getById(id).then(function (exp) {
        if (!exp) return;
        currentExperience = exp;
        document.getElementById("annotationExcerpt").textContent = exp.excerpt;
        document.getElementById("annotationText").value = exp.annotation || "";
        document.getElementById("annotationTags").value =
          (exp.customTags && exp.customTags.length > 0) ? exp.customTags.join(", ") : "";
        annotationModal.classList.remove("hidden");
      });
    }

    function closeAnnotationModal() { annotationModal.classList.add("hidden"); }
    closeAnnotationBtn.addEventListener("click", closeAnnotationModal);
    cancelAnnotationBtn.addEventListener("click", closeAnnotationModal);
    annotationBackdrop.addEventListener("click", closeAnnotationModal);

    saveAnnotationBtn.addEventListener("click", function () {
      if (!currentExperience) return;
      var text = document.getElementById("annotationText").value.trim();
      var tagsRaw = document.getElementById("annotationTags").value;
      var customTags = tagsRaw.split(",").map(function (t) { return t.trim(); }).filter(function (t) { return t.length > 0; });

      StorageManager.saveAnnotation(currentExperience.id, {
        annotation: text,
        customTags: customTags,
        timestamp: Date.now()
      }).then(function () {
        closeAnnotationModal();
      });
    });

    function loadCollection() {
      StorageManager.getCollection().then(function (collection) {
        document.getElementById("collectionCount").textContent = collection.length + " saved";
        renderResults(collection, document.getElementById("collectionList"));
      });
    }

    function loadExploreData() {
      DataService.getStats().then(function (stats) {
        document.getElementById("statTotal").textContent = stats.total ? stats.total.toLocaleString() : "—";
        document.getElementById("statNDE").textContent = stats.nde ? stats.nde.toLocaleString() : "—";
        document.getElementById("statSDE").textContent = stats.sde ? stats.sde.toLocaleString() : "—";
        document.getElementById("statAvgGreyson").textContent = stats.avgGreyson ? stats.avgGreyson.toFixed(1) : "—";
      }).catch(function (err) { console.error("Stats error:", err); });

      DataService.getDailyInsight().then(function (insight) {
        if (insight) {
          document.querySelector(".insight-text").textContent = insight.excerpt;
          document.querySelector(".insight-source").textContent = "— " + insight.source;
        }
      }).catch(function (err) { console.error("Insight error:", err); });
    }

    exportCSVBtn.addEventListener("click", function () {
      StorageManager.getCollection().then(function (c) { downloadFile(ExportUtils.toCSV(c), "nde-sde-export.csv", "text/csv"); });
    });

    exportJSONBtn.addEventListener("click", function () {
      StorageManager.getCollection().then(function (c) { downloadFile(JSON.stringify(c, null, 2), "nde-sde-export.json", "application/json"); });
    });

    exportMDBtn.addEventListener("click", function () {
      StorageManager.getCollection().then(function (c) { downloadFile(ExportUtils.toMarkdown(c), "nde-sde-export.md", "text/markdown"); });
    });

    function downloadFile(content, filename, mimeType) {
      var blob = new Blob([content], { type: mimeType });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    chrome.runtime.onMessage.addListener(function (msg) {
      if (msg.action === "navigateToAnnotate" && msg.experienceId) {
        openAnnotationModal(msg.experienceId);
      }
      if (msg.action === "searchFromContext" && msg.query) {
        mainSearch.value = msg.query;
        tabs.forEach(function (t) { t.classList.remove("active"); });
        tabContents.forEach(function (tc) { tc.classList.remove("active"); });
        var st = document.querySelector('[data-tab="search"]');
        var sc = document.getElementById("tab-search");
        if (st) st.classList.add("active");
        if (sc) sc.classList.add("active");
        performSearch();
      }
    });

    function escapeHtml(str) {
      if (str === null || str === undefined) return "";
      return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    loadExploreData();
  });

  var ExportUtils = {
    toCSV: function (data) {
      if (!data || data.length === 0) return "";
      var headers = ["id", "type", "source", "excerpt", "fullText", "tags", "greysonScore", "annotation", "customTags", "date"];
      var rows = data.map(function (exp) {
        return headers.map(function (h) {
          var val = exp[h];
          if (Array.isArray(val)) val = val.join("; ");
          if (typeof val === "string") val = '"' + val.replace(/"/g, '""') + '"';
          return (val !== null && val !== undefined) ? val : "";
        }).join(",");
      });
      return headers.join(",") + "\
" + rows.join("\
");
    },
    toMarkdown: function (data) {
      if (!data || data.length === 0) return "# NDE/SDE Export\
\
No experiences saved.";
      var md = "# NDE/SDE Explorer — Research Export\
\
";
      md += "**Exported:** " + new Date().toISOString() + "\
";
      md += "**Total Experiences:** " + data.length + "\
\
---\
\
";
      data.forEach(function (exp, i) {
        md += "## " + (i + 1) + ". " + exp.type.toUpperCase() + " — " + exp.source + "\n\n";
        md += "**Greyson Score:** " + (exp.greysonScore !== null ? exp.greysonScore : "N/A") + "\
";
        md += "**Tags:** " + (exp.tags ? exp.tags.join(", ") : "None") + "\
";
        md += "**Date:** " + (exp.date || "Unknown") + "\
\n";
        md += "> " + (exp.fullText || exp.excerpt) + "\n\
";
        if (exp.annotation) {
          md += "**Annotation:** " + exp.annotation + "\
";
          if (exp.customTags && exp.customTags.length > 0) md += "**Custom Tags:** " + exp.customTags.join(", ") + "\
";
        }
        md += "\
---\
\
";
      });
      return md;
    }
  };

  window.ExportUtils = ExportUtils;
})();