// ============================================
// STORAGE MANAGER — FIXED
// All chrome.storage calls wrapped in Promises
// ============================================

var StorageManager = (function () {
  var KEYS = {
    bookmarks: "nde-sde-bookmarks",
    annotations: "nde-sde-annotations",
    experienceCache: "nde-sde-experience-cache"
  };

  // ---------- Generic Helpers ----------

  function getStorage(key) {
    return new Promise(function (resolve) {
      chrome.storage.local.get([key], function (result) {
        if (chrome.runtime.lastError) {
          console.warn("Storage get error:", chrome.runtime.lastError);
          resolve(null);
          return;
        }
        resolve(result[key] || null);
      });
    });
  }

  function setStorage(key, value) {
    return new Promise(function (resolve) {
      var data = {};
      data[key] = value;
      chrome.storage.local.set(data, function () {
        if (chrome.runtime.lastError) {
          console.warn("Storage set error:", chrome.runtime.lastError);
        }
        resolve();
      });
    });
  }

  // ---------- Bookmarks ----------

  function getBookmarks() {
    return getStorage(KEYS.bookmarks).then(function (val) {
      return val || [];
    });
  }

  function isBookmarked(experienceId) {
    return getBookmarks().then(function (bookmarks) {
      return bookmarks.indexOf(experienceId) !== -1;
    });
  }

  function toggleBookmark(experienceId) {
    return getBookmarks().then(function (bookmarks) {
      var idx = bookmarks.indexOf(experienceId);
      var nowBookmarked;

      if (idx === -1) {
        bookmarks.push(experienceId);
        nowBookmarked = true;
      } else {
        bookmarks.splice(idx, 1);
        nowBookmarked = false;
      }

      return setStorage(KEYS.bookmarks, bookmarks).then(function () {
        if (nowBookmarked && typeof DataService !== "undefined") {
          return DataService.getById(experienceId).then(function (exp) {
            if (exp) {
              return cacheExperience(exp);
            }
          });
        }
      }).then(function () {
        return nowBookmarked;
      });
    });
  }

  // ---------- Annotations ----------

  function getAnnotations() {
    return getStorage(KEYS.annotations).then(function (val) {
      return val || {};
    });
  }

  function getAnnotation(experienceId) {
    return getAnnotations().then(function (annotations) {
      return annotations[experienceId] || null;
    });
  }

  function saveAnnotation(experienceId, annotationData) {
    return getAnnotations().then(function (annotations) {
      annotations[experienceId] = {
        annotation: annotationData.annotation || "",
        customTags: annotationData.customTags || [],
        timestamp: annotationData.timestamp || Date.now(),
        updatedAt: Date.now()
      };
      return setStorage(KEYS.annotations, annotations);
    }).then(function () {
      // Also ensure it is bookmarked
      return getBookmarks().then(function (bookmarks) {
        if (bookmarks.indexOf(experienceId) === -1) {
          bookmarks.push(experienceId);
          return setStorage(KEYS.bookmarks, bookmarks).then(function () {
            if (typeof DataService !== "undefined") {
              return DataService.getById(experienceId).then(function (exp) {
                if (exp) return cacheExperience(exp);
              });
            }
          });
        }
      });
    });
  }

  // ---------- Experience Cache ----------

  function cacheExperience(experience) {
    return getExperienceCache().then(function (cache) {
      cache[experience.id] = experience;
      return setStorage(KEYS.experienceCache, cache);
    });
  }

  function getExperienceCache() {
    return getStorage(KEYS.experienceCache).then(function (val) {
      return val || {};
    });
  }

  // ---------- Collection ----------

  function getCollection() {
    var bookmarksP = getBookmarks();
    var annotationsP = getAnnotations();
    var cacheP = getExperienceCache();

    return Promise.all([bookmarksP, annotationsP, cacheP]).then(function (results) {
      var bookmarks = results[0];
      var annotations = results[1];
      var cache = results[2];
      var collection = [];
      var promises = [];

      bookmarks.forEach(function (id) {
        if (cache[id]) {
          var exp = Object.assign({}, cache[id]);
          if (annotations[id]) {
            exp.annotation = annotations[id].annotation || exp.annotation;
            exp.customTags = annotations[id].customTags || exp.customTags;
          }
          collection.push(exp);
        } else if (typeof DataService !== "undefined") {
          promises.push(
            DataService.getById(id).then(function (exp) {
              if (exp) {
                if (annotations[id]) {
                  exp.annotation = annotations[id].annotation || exp.annotation;
                  exp.customTags = annotations[id].customTags || exp.customTags;
                }
                collection.push(exp);
              }
            })
          );
        }
      });

      return Promise.all(promises).then(function () {
        return collection;
      });
    });
  }

  return {
    toggleBookmark: toggleBookmark,
    getBookmarks: getBookmarks,
    isBookmarked: isBookmarked,
    saveAnnotation: saveAnnotation,
    getAnnotation: getAnnotation,
    getAnnotations: getAnnotations,
    getCollection: getCollection,
    cacheExperience: cacheExperience
  };
})();