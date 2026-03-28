// ============================================
// SIMILARITY ENGINE — FIXED
// ============================================

var SimilarityEngine = (function () {

  var STOP_WORDS_LIST = [
    "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
    "of", "with", "by", "from", "is", "was", "were", "are", "been", "be",
    "have", "has", "had", "do", "does", "did", "will", "would", "could",
    "should", "may", "might", "shall", "can", "it", "its", "i", "me",
    "my", "we", "our", "you", "your", "he", "she", "they", "them",
    "this", "that", "these", "those", "not", "no", "so", "if", "then",
    "than", "very", "just", "about", "up", "out", "all", "also", "as",
    "into", "what", "which", "who", "whom", "there", "when", "where",
    "how", "each", "every", "both", "few", "more", "most", "other",
    "some", "such", "only", "own", "same", "like", "felt", "feeling"
  ];

  var STOP_WORDS = {};
  STOP_WORDS_LIST.forEach(function (w) {
    STOP_WORDS[w] = true;
  });

  function tokenize(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter(function (word) {
        return word.length > 2 && !STOP_WORDS[word];
      });
  }

  function termFrequency(tokens) {
    var tf = {};
    var maxCount = 0;

    tokens.forEach(function (token) {
      tf[token] = (tf[token] || 0) + 1;
      if (tf[token] > maxCount) {
        maxCount = tf[token];
      }
    });

    if (maxCount === 0) return tf;

    var keys = Object.keys(tf);
    for (var i = 0; i < keys.length; i++) {
      tf[keys[i]] = tf[keys[i]] / maxCount;
    }
    return tf;
  }

  function inverseDocumentFrequency(documents) {
    var idf = {};
    var N = documents.length;

    documents.forEach(function (doc) {
      var seen = {};
      doc.forEach(function (term) {
        if (!seen[term]) {
          seen[term] = true;
          idf[term] = (idf[term] || 0) + 1;
        }
      });
    });

    var keys = Object.keys(idf);
    for (var i = 0; i < keys.length; i++) {
      idf[keys[i]] = Math.log(N / idf[keys[i]]);
    }
    return idf;
  }

  function tfidfVector(tf, idf) {
    var vector = {};
    var keys = Object.keys(tf);
    for (var i = 0; i < keys.length; i++) {
      var term = keys[i];
      if (idf[term]) {
        vector[term] = tf[term] * idf[term];
      }
    }
    return vector;
  }

  function cosineSimilarity(vecA, vecB) {
    var allTerms = {};
    var keysA = Object.keys(vecA);
    var keysB = Object.keys(vecB);
    var i;

    for (i = 0; i < keysA.length; i++) allTerms[keysA[i]] = true;
    for (i = 0; i < keysB.length; i++) allTerms[keysB[i]] = true;

    var terms = Object.keys(allTerms);
    var dotProduct = 0;
    var magA = 0;
    var magB = 0;

    for (i = 0; i < terms.length; i++) {
      var a = vecA[terms[i]] || 0;
      var b = vecB[terms[i]] || 0;
      dotProduct += a * b;
      magA += a * a;
      magB += b * b;
    }

    magA = Math.sqrt(magA);
    magB = Math.sqrt(magB);

    if (magA === 0 || magB === 0) return 0;
    return dotProduct / (magA * magB);
  }

  function tagSimilarity(tagsA, tagsB) {
    var setA = {};
    var setB = {};
    var i;

    for (i = 0; i < tagsA.length; i++) setA[tagsA[i]] = true;
    for (i = 0; i < tagsB.length; i++) setB[tagsB[i]] = true;

    var unionKeys = Object.assign({}, setA, setB);
    var unionCount = Object.keys(unionKeys).length;

    if (unionCount === 0) return 0;

    var intersectionCount = 0;
    var aKeys = Object.keys(setA);
    for (i = 0; i < aKeys.length; i++) {
      if (setB[aKeys[i]]) intersectionCount++;
    }

    return intersectionCount / unionCount;
  }

  function findSimilar(experienceId, topN) {
    topN = topN || 5;

    return DataService.search("", { limit: 1000 }).then(function (allExperiences) {
      var target = null;
      var others = [];

      for (var i = 0; i < allExperiences.length; i++) {
        if (allExperiences[i].id === experienceId) {
          target = allExperiences[i];
        } else {
          others.push(allExperiences[i]);
        }
      }

      if (!target || others.length === 0) return [];

      var targetText = (target.fullText || target.excerpt) + " " + target.tags.join(" ");
      var targetTokens = tokenize(targetText);

      var allTokenized = others.map(function (exp) {
        var text = (exp.fullText || exp.excerpt) + " " + exp.tags.join(" ");
        return tokenize(text);
      });

      var allDocuments = [targetTokens].concat(allTokenized);
      var idf = inverseDocumentFrequency(allDocuments);

      var targetTF = termFrequency(targetTokens);
      var targetVector = tfidfVector(targetTF, idf);

      var scored = others.map(function (exp, idx) {
        var tf = termFrequency(allTokenized[idx]);
        var vector = tfidfVector(tf, idf);

        var textSim = cosineSimilarity(targetVector, vector);
        var tagSim = tagSimilarity(target.tags, exp.tags);
        var combinedScore = 0.6 * textSim + 0.4 * tagSim;

        return Object.assign({}, exp, { similarityScore: combinedScore });
      });

      scored.sort(function (a, b) {
        return b.similarityScore - a.similarityScore;
      });

      return scored.slice(0, topN);
    });
  }

  return {
    findSimilar: findSimilar
  };
})();