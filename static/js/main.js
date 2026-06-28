/* ==========================================================================
   main.js
   Loaded on every page. Handles:
     1. Mobile navigation toggle (hamburger menu).
     2. Tracking which rules' quizzes have been completed, using
        localStorage, so the "✓ Completed" badge can show up on the rule
        listing page across visits.
   ========================================================================== */

(function () {
    "use strict";

    var STORAGE_KEY = "footballRules.completedQuizzes";

    /* ---------------------------------------------------------------
       1. Mobile nav toggle
       --------------------------------------------------------------- */
    var navToggle = document.getElementById("navToggle");
    var mainNav = document.getElementById("mainNav");

    if (navToggle && mainNav) {
        navToggle.addEventListener("click", function () {
            mainNav.classList.toggle("is-open");
        });
    }

    /* ---------------------------------------------------------------
       2. Progress tracking helpers (exposed on window so quiz.js /
          offside.js can call FootballRulesProgress.markCompleted(ruleId)
          when a user finishes a quiz)
       --------------------------------------------------------------- */
    function getCompletedRules() {
        try {
            var raw = window.localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (err) {
            // localStorage might be unavailable (e.g. private browsing) -
            // fail gracefully rather than breaking the page.
            return [];
        }
    }

    function markCompleted(ruleId) {
        if (!ruleId) return;
        var completed = getCompletedRules();
        if (completed.indexOf(ruleId) === -1) {
            completed.push(ruleId);
            try {
                window.localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
            } catch (err) {
                /* ignore storage errors */
            }
        }
    }

    function isCompleted(ruleId) {
        return getCompletedRules().indexOf(ruleId) !== -1;
    }

    // Expose a tiny public API other scripts can use.
    window.FootballRulesProgress = {
        markCompleted: markCompleted,
        isCompleted: isCompleted,
    };

    /* ---------------------------------------------------------------
       3. On the rule-listing page, decorate any already-completed
          rule cards with the "✓ Completed" badge.
       --------------------------------------------------------------- */
    document.addEventListener("DOMContentLoaded", function () {
        var cards = document.querySelectorAll(".rule-card[data-rule-id]");
        cards.forEach(function (card) {
            if (isCompleted(card.getAttribute("data-rule-id"))) {
                card.classList.add("is-completed");
            }
        });
    });
})();
