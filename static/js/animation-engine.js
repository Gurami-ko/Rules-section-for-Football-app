/* ==========================================================================
   animation-engine.js
   Generic playback engine for the "sequence" animation type used by every
   rule EXCEPT offside (which has its own interactive widget in offside.js).

   How it works:
     - Reads the rule's JSON data (animation + quiz) embedded in the page
       by rule_detail.html.
     - Draws the pitch background + initial player/ball positions.
     - On "Play"/"Replay", steps through rule.animation.steps in order,
       moving players/ball to each step's new positions (CSS transitions
       handle the smooth movement) and updating the caption text.
     - Also boots the generic Quiz component for this rule.

   Adding a new rule with this generic animation only requires adding the
   "players" and "steps" data in rules_data.py - no JS changes needed.
   ========================================================================== */

(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {
        var dataScript = document.getElementById("rule-data");
        if (!dataScript) return;
        var ruleData = JSON.parse(dataScript.textContent);

        initAnimation(ruleData);
        initQuiz(ruleData);
    });

    function initAnimation(ruleData) {
        var svg = document.getElementById("rule-pitch");
        var captionEl = document.getElementById("animationCaption");
        var playBtn = document.getElementById("playAnimationBtn");
        var replayBtn = document.getElementById("replayAnimationBtn");
        if (!svg) return;

        var animation = ruleData.animation || {};
        var players = animation.players || [];
        var steps = animation.steps || [];

        var dynamicLayer = PitchRenderer.drawPitchBackground(svg);
        var markers = {}; // id -> SVG group element

        function drawInitialPositions() {
            dynamicLayer.innerHTML = "";
            markers = {};
            players.forEach(function (player) {
                if (player.team === "ball") {
                    var ballMarker = PitchRenderer.createBallMarker(player.x, player.y);
                    dynamicLayer.appendChild(ballMarker);
                    markers[player.id] = ballMarker;
                } else {
                    var marker = PitchRenderer.createPlayerMarker(player);
                    dynamicLayer.appendChild(marker);
                    markers[player.id] = marker;
                }
            });
        }

        drawInitialPositions();

        if (!steps.length) {
            // Some rules (e.g. match duration, cards) are more conceptual and
            // don't need player movement - just show a static caption.
            if (captionEl) {
                captionEl.textContent = "This rule is about timing and officiating rather than player movement - read the explanation alongside the quiz!";
            }
            if (playBtn) playBtn.style.display = "none";
            if (replayBtn) replayBtn.style.display = "none";
            return;
        }

        var isPlaying = false;
        var timeoutHandle = null;

        function playSequence() {
            if (isPlaying) return;
            isPlaying = true;
            drawInitialPositions();
            if (captionEl) captionEl.textContent = "▶ Watch closely...";
            runStep(0);
        }

        function runStep(index) {
            if (index >= steps.length) {
                isPlaying = false;
                return;
            }
            var step = steps[index];
            if (captionEl) captionEl.textContent = step.caption || "";

            var positions = step.positions || {};
            Object.keys(positions).forEach(function (id) {
                var marker = markers[id];
                if (!marker) return;
                var coords = positions[id];
                PitchRenderer.moveMarker(marker, coords[0], coords[1]);
            });

            timeoutHandle = setTimeout(function () {
                runStep(index + 1);
            }, step.duration || 1500);
        }

        if (playBtn) {
            playBtn.addEventListener("click", playSequence);
        }
        if (replayBtn) {
            replayBtn.addEventListener("click", function () {
                clearTimeout(timeoutHandle);
                isPlaying = false;
                playSequence();
            });
        }
    }

    function initQuiz(ruleData) {
        var quizContainer = document.getElementById("quiz-container");
        if (!quizContainer) return;
        var quiz = new window.Quiz(quizContainer, ruleData.quiz, ruleData.id);
        quiz.init();
    }
})();
