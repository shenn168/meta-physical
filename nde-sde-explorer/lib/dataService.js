// ============================================
// DATA SERVICE — FIXED
// ============================================

var DataService = (function () {

  var API_ENDPOINTS = {
    nderf: "https://api.nderf.org/v1",
    pubmed: "https://eutils.ncbi.nlm.nih.gov/entrez/eutils",
    semanticScholar: "https://api.semanticscholar.org/graph/v1"
  };

  var SAMPLE_DATA = [
    {
      id: "nde-001",
      type: "NDE",
      source: "NDERF",
      date: "2019-03-15",
      greysonScore: 22,
      excerpt: "I found myself floating above my body in the operating room. There was a brilliant golden light that seemed to emanate from everywhere and nowhere at once. I felt an overwhelming sense of peace and love that I had never experienced before.",
      fullText: "I found myself floating above my body in the operating room. There was a brilliant golden light that seemed to emanate from everywhere and nowhere at once. I felt an overwhelming sense of peace and love that I had never experienced before. I could see the surgeons working below me and heard one say we are losing him. I then moved through what felt like a tunnel toward an even brighter light. At the end, I encountered my grandmother who had passed years earlier. She communicated without words that it was not my time. I felt pulled back and woke up in recovery.",
      tags: ["light", "obe", "tunnel", "deceased-relatives", "peace"],
      annotation: null,
      customTags: []
    },
    {
      id: "nde-002",
      type: "NDE",
      source: "IANDS",
      date: "2021-08-22",
      greysonScore: 18,
      excerpt: "During my cardiac arrest, I experienced what I can only describe as a complete life review. Every moment of my life played out simultaneously, and I could feel the emotions of everyone I had ever interacted with.",
      fullText: "During my cardiac arrest, I experienced what I can only describe as a complete life review. Every moment of my life played out simultaneously, and I could feel the emotions of everyone I had ever interacted with. It was not judgmental but educational. I understood the ripple effect of every kindness and every cruelty. A being of pure light accompanied me through this review, radiating unconditional love. Time had no meaning there. What felt like hours was apparently only four minutes of clinical death.",
      tags: ["life-review", "beings", "time-distortion", "knowledge", "peace"],
      annotation: null,
      customTags: []
    },
    {
      id: "nde-003",
      type: "NDE",
      source: "UVA DOPS",
      date: "2017-11-03",
      greysonScore: 15,
      excerpt: "I was drowning and suddenly everything went dark. Then I was in a void, but it was not frightening. I heard the most beautiful music, it was like every instrument playing in perfect harmony, but no instrument I recognized.",
      fullText: "I was drowning and suddenly everything went dark. Then I was in a void, but it was not frightening. I heard the most beautiful music, it was like every instrument playing in perfect harmony, but no instrument I recognized. Colors I had never seen before swirled around me. I reached what felt like a boundary, a river or a garden fence. I knew if I crossed it, I could not return. I chose to come back for my children. The return was instantaneous and painful.",
      tags: ["music", "boundary", "peace", "light"],
      annotation: null,
      customTags: []
    },
    {
      id: "sde-001",
      type: "SDE",
      source: "Shared Crossing",
      date: "2020-06-10",
      greysonScore: null,
      excerpt: "As I sat holding my mothers hand in her final moments, the room suddenly filled with a warm golden light. I felt myself lifting out of my body alongside her. We were together in what I can only describe as a realm of pure love.",
      fullText: "As I sat holding my mothers hand in her final moments, the room suddenly filled with a warm golden light. I felt myself lifting out of my body alongside her. We were together in what I can only describe as a realm of pure love. I saw figures in the distance, my father and her parents, all who had passed before. They were welcoming her. She turned to me, radiant and young, and communicated that she was at peace and I should not grieve. Then I was back in my body, and she was gone. The hospice nurse confirmed she had passed at the exact moment of my experience.",
      tags: ["light", "obe", "deceased-relatives", "peace"],
      annotation: null,
      customTags: []
    },
    {
      id: "sde-002",
      type: "SDE",
      source: "Shared Crossing",
      date: "2022-01-18",
      greysonScore: null,
      excerpt: "Three of us were at my brothers bedside when he died. All three of us independently reported seeing a mist rise from his body and feeling a rush of wind, even though the windows were closed. We each felt profound peace.",
      fullText: "Three of us were at my brothers bedside when he died. All three of us independently reported seeing a mist rise from his body and feeling a rush of wind, even though the windows were closed. We each felt profound peace despite the sadness. My sister said she briefly saw our deceased father standing at the foot of the bed, smiling. I did not see that, but I did hear a faint sound like distant choral music. We compared notes afterward and were stunned by the overlap in our experiences.",
      tags: ["deceased-relatives", "music", "peace"],
      annotation: null,
      customTags: []
    },
    {
      id: "nde-004",
      type: "NDE",
      source: "NDERF",
      date: "2018-05-27",
      greysonScore: 26,
      excerpt: "I was shown the interconnectedness of all living things. It was as if I could see the threads of energy connecting every person, animal, plant, everything. I understood that separation is an illusion.",
      fullText: "I was shown the interconnectedness of all living things. It was as if I could see the threads of energy connecting every person, animal, plant, everything. I understood that separation is an illusion. Knowledge poured into me effortlessly, answers to questions humanity has asked for millennia. But as I returned to my body, most of that knowledge faded like a dream upon waking. What remained was the absolute certainty that consciousness survives physical death and that love is the fundamental fabric of reality.",
      tags: ["knowledge", "beings", "peace", "light"],
      annotation: null,
      customTags: []
    },
    {
      id: "nde-005",
      type: "NDE",
      source: "PubMed",
      date: "2023-02-14",
      greysonScore: 12,
      excerpt: "My experience was not pleasant. I found myself in a dark, oppressive void filled with anguish. I could hear distant wailing. It felt like being trapped between worlds with no direction.",
      fullText: "My experience was not pleasant. I found myself in a dark, oppressive void filled with anguish. I could hear distant wailing. It felt like being trapped between worlds with no direction. I called out and eventually a small point of light appeared in the distance. I moved toward it with great effort. As I got closer the darkness receded and I felt warmth return. I woke up in the ICU. The experience left me shaken but ultimately transformed my perspective on life. Even the darkness taught me something about the importance of the light.",
      tags: ["fear", "tunnel", "light"],
      annotation: null,
      customTags: []
    },
    {
      id: "nde-006",
      type: "NDE",
      source: "NDERF",
      date: "2020-09-05",
      greysonScore: 20,
      excerpt: "Time ceased to exist. I experienced what felt like centuries of existence in what was measured as two minutes of flatline. I visited what appeared to be other worlds or dimensions, each with their own quality of light.",
      fullText: "Time ceased to exist. I experienced what felt like centuries of existence in what was measured as two minutes of flatline. I visited what appeared to be other worlds or dimensions, each with their own quality of light. In one realm, beings communicated through color and music simultaneously. In another, I was shown events from what appeared to be my future, some of which have since come true. The boundary between these realms was porous, like walking through curtains of mist. Returning to the body felt like squeezing into a suit two sizes too small.",
      tags: ["time-distortion", "beings", "music", "light", "knowledge", "obe"],
      annotation: null,
      customTags: []
    }
  ];

  var dataCache = SAMPLE_DATA.slice();

  // ---------- Annotations Helper ----------

  function getAnnotationsMap() {
    return new Promise(function (resolve) {
      chrome.storage.local.get(["nde-sde-annotations"], function (result) {
        if (chrome.runtime.lastError) {
          resolve({});
          return;
        }
        resolve(result["nde-sde-annotations"] || {});
      });
    });
  }

  // ---------- Search ----------

  function search(query, filters) {
    filters = filters || {};
    return getAnnotationsMap().then(function (annotations) {
      var results = dataCache.slice();

      // Type filter
      if (filters.type && filters.type !== "all") {
        results = results.filter(function (exp) {
          return exp.type.toLowerCase() === filters.type.toLowerCase();
        });
      }

      // Source filter
      if (filters.source && filters.source !== "all") {
        results = results.filter(function (exp) {
          var normalizedSource = exp.source.toLowerCase().replace(/\s+/g, "-");
          return normalizedSource === filters.source.toLowerCase();
        });
      }

      // Greyson score range
      if (
        typeof filters.greysonMin === "number" &&
        typeof filters.greysonMax === "number"
      ) {
        results = results.filter(function (exp) {
          if (exp.greysonScore === null || exp.greysonScore === undefined) {
            return true;
          }
          return (
            exp.greysonScore >= filters.greysonMin &&
            exp.greysonScore <= filters.greysonMax
          );
        });
      }

      // Tag filters
      if (filters.tags && filters.tags.length > 0) {
        results = results.filter(function (exp) {
          return filters.tags.some(function (tag) {
            return exp.tags.indexOf(tag) !== -1;
          });
        });
      }

      // Text search
      if (query && query.trim() !== "") {
        var q = query.toLowerCase();
        results = results.filter(function (exp) {
          var inExcerpt = exp.excerpt.toLowerCase().indexOf(q) !== -1;
          var inFull =
            exp.fullText && exp.fullText.toLowerCase().indexOf(q) !== -1;
          var inTags = exp.tags.some(function (tag) {
            return tag.toLowerCase().indexOf(q) !== -1;
          });
          return inExcerpt || inFull || inTags;
        });
      }

      // Merge annotations
      results = results.map(function (exp) {
        var ann = annotations[exp.id];
        return Object.assign({}, exp, {
          annotation: (ann && ann.annotation) || exp.annotation,
          customTags: (ann && ann.customTags) || exp.customTags
        });
      });

      // Limit
      if (filters.limit && filters.limit > 0) {
        results = results.slice(0, filters.limit);
      }

      return results;
    });
  }

  // ---------- Get By ID ----------

  function getById(id) {
    return getAnnotationsMap().then(function (annotations) {
      var exp = null;
      for (var i = 0; i < dataCache.length; i++) {
        if (dataCache[i].id === id) {
          exp = Object.assign({}, dataCache[i]);
          break;
        }
      }
      if (!exp) return null;

      var ann = annotations[id];
      if (ann) {
        exp.annotation = ann.annotation || exp.annotation;
        exp.customTags = ann.customTags || exp.customTags;
      }
      return exp;
    });
  }

  // ---------- Stats ----------

  function getStats() {
    return Promise.resolve({
      total: dataCache.length,
      nde: dataCache.filter(function (e) {
        return e.type === "NDE";
      }).length,
      sde: dataCache.filter(function (e) {
        return e.type === "SDE";
      }).length,
      avgGreyson: (function () {
        var scored = dataCache.filter(function (e) {
          return e.greysonScore !== null && e.greysonScore !== undefined;
        });
        if (scored.length === 0) return 0;
        var sum = scored.reduce(function (s, e) {
          return s + e.greysonScore;
        }, 0);
        return sum / scored.length;
      })()
    });
  }

  // ---------- Daily Insight ----------

  function getDailyInsight() {
    var now = new Date();
    var start = new Date(now.getFullYear(), 0, 0);
    var diff = now - start;
    var oneDay = 1000 * 60 * 60 * 24;
    var dayOfYear = Math.floor(diff / oneDay);
    var idx = dayOfYear % dataCache.length;
    return Promise.resolve(dataCache[idx]);
  }

  // ---------- PubMed (scaffolded) ----------

  function searchPubMed(query, maxResults) {
    maxResults = maxResults || 10;
    var searchUrl =
      API_ENDPOINTS.pubmed +
      "/esearch.fcgi?db=pubmed&retmode=json&retmax=" +
      maxResults +
      "&term=" +
      encodeURIComponent(query + " near-death experience");

    return fetch(searchUrl)
      .then(function (resp) {
        return resp.json();
      })
      .then(function (searchData) {
        var ids =
          (searchData.esearchresult && searchData.esearchresult.idlist) || [];
        return ids.map(function (id) {
          return {
            id: "pubmed-" + id,
            type: "NDE",
            source: "PubMed",
            date: null,
            greysonScore: null,
            excerpt: "PubMed article " + id + " — full parsing available in future release",
            fullText: "",
            tags: [],
            annotation: null,
            customTags: []
          };
        });
      })
      .catch(function (err) {
        console.error("PubMed search failed:", err);
        return [];
      });
  }

  // ---------- Semantic Scholar (scaffolded) ----------

  function searchSemanticScholar(query, limit) {
    limit = limit || 10;
    var url =
      API_ENDPOINTS.semanticScholar +
      "/paper/search?query=" +
      encodeURIComponent(query + " near-death experience") +
      "&limit=" +
      limit +
      "&fields=title,abstract,year,authors";

    return fetch(url)
      .then(function (resp) {
        return resp.json();
      })
      .then(function (data) {
        var papers = data.data || [];
        return papers.map(function (paper) {
          return {
            id: "ss-" + paper.paperId,
            type: "NDE",
            source: "Semantic Scholar",
            date: paper.year ? String(paper.year) : null,
            greysonScore: null,
            excerpt: paper.abstract || paper.title,
            fullText: paper.abstract || "",
            tags: [],
            annotation: null,
            customTags: []
          };
        });
      })
      .catch(function (err) {
        console.error("Semantic Scholar search failed:", err);
        return [];
      });
  }

  return {
    search: search,
    getById: getById,
    getStats: getStats,
    getDailyInsight: getDailyInsight,
    searchPubMed: searchPubMed,
    searchSemanticScholar: searchSemanticScholar
  };
})();