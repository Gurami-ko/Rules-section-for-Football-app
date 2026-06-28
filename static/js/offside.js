/* ==========================================================================
   offside.js
   The interactive offside widget. The attacking team is shown attacking
   towards the RIGHT-hand goal (x close to 99 on the 0-100 viewBox).

   Core rule implemented here (simplified for clarity, matching the
   explanation given on the page):
     The attacker is OFFSIDE if their x position is further forward
     (closer to the goal line, i.e. a LARGER x) than BOTH:
       a) the ball, and
       b) the "second-last opponent" - in our simplified scene this is
          the deepest outfield defender (the goalkeeper is assumed to
          always be the last/deepest opponent, which is true in almost
          every real match situation).
     Put another way: offside_line = max(ball.x, deepestDefender.x).
     The attacker is offside only if attacker.x > offside_line.
     Ties (equal position) count as ONSIDE, per the laws of the game.
   ========================================================================== */

(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {
        var dataScript = document.getElementById("rule-data");
        if (!dataScript) return;
        var ruleData = JSON.parse(dataScript.textContent);

        initOffsideWidget();
        initQuiz(ruleData);
    });

    function initQuiz(ruleData) {
        var quizContainer = document.getElementById("quiz-container");
        if (!quizContainer) return;
        var quiz = new window.Quiz(quizContainer, ruleData.quiz, ruleData.id);
        quiz.init();
    }

    function initOffsideWidget() {
        var svg = document.getElementById("offside-pitch");
        var verdictEl = document.getElementById("offsideVerdict");
        var newScenarioBtn = document.getElementById("newScenarioBtn");
        var resetBtn = document.getElementById("resetOffsideBtn");
        if (!svg) return;

        var dynamicLayer = PitchRenderer.drawPitchBackground(svg);

        // ---- Scene state ----
        // Attackers attack the RIGHT goal (x = 99). Defenders defend it.
        var state = {
            gk: { id: "gk", team: "away", label: "GK", x: 95, y: 32 },
            defender1: { id: "d1", team: "away", label: "4", x: 72, y: 22 },
            defender2: { id: "d2", team: "away", label: "5", x: 68, y: 44 },
            ball: { id: "ball", team: "ball", x: 55, y: 32 },
            passer: { id: "passer", team: "home", label: "8", x: 55, y: 40 },
            attacker: { id: "attacker", team: "home", label: "9", x: 60, y: 24 },
        };

        var markers = {};

        function buildScene() {
            dynamicLayer.innerHTML = "";
            markers = {};

            // Draw offside line first (so it sits beneath player markers).
            var lineEl = PitchRenderer.el("line", { class: "offside-line", id: "offsideLine", y1: 1, y2: 63 });
            dynamicLayer.appendChild(lineEl);
            markers.offsideLine = lineEl;

            [state.gk, state.defender1, state.defender2, state.passer].forEach(function (p) {
                var marker = PitchRenderer.createPlayerMarker(p);
                dynamicLayer.appendChild(marker);
                markers[p.id] = marker;
            });

            var ballMarker = PitchRenderer.createBallMarker(state.ball.x, state.ball.y);
            dynamicLayer.appendChild(ballMarker);
            markers.ball = ballMarker;

            var attackerMarker = PitchRenderer.createPlayerMarker(state.attacker);
            attackerMarker.classList.add("draggable");
            dynamicLayer.appendChild(attackerMarker);
            markers.attacker = attackerMarker;

            attachDragHandlers(attackerMarker);
            updateVerdict();
        }

        /** Convert a pointer event's page coordinates into SVG viewBox units. */
        function pointToSvgCoords(evt) {
            var pt = svg.createSVGPoint ? svg.createSVGPoint() : null;
            var ctm = svg.getScreenCTM();
            var clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
            var clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
            if (pt && ctm) {
                pt.x = clientX;
                pt.y = clientY;
                var transformed = pt.matrixTransform(ctm.inverse());
                return { x: transformed.x, y: transformed.y };
            }
            // Fallback (shouldn't normally be needed in modern browsers).
            var rect = svg.getBoundingClientRect();
            return {
                x: ((clientX - rect.left) / rect.width) * 100,
                y: ((clientY - rect.top) / rect.height) * 64,
            };
        }

        function clamp(value, min, max) {
            return Math.max(min, Math.min(max, value));
        }

        function attachDragHandlers(markerGroup) {
            var dragging = false;

            function onPointerDown(evt) {
                dragging = true;
                markerGroup.classList.add("dragging");
                evt.preventDefault();
            }

            function onPointerMove(evt) {
                if (!dragging) return;
                var coords = pointToSvgCoords(evt);
                state.attacker.x = clamp(coords.x, 30, 98);
                state.attacker.y = clamp(coords.y, 4, 60);
                PitchRenderer.moveMarker(markerGroup, state.attacker.x, state.attacker.y);
                updateVerdict();
                evt.preventDefault();
            }

            function onPointerUp() {
                dragging = false;
                markerGroup.classList.remove("dragging");
            }

            markerGroup.addEventListener("mousedown", onPointerDown);
            markerGroup.addEventListener("touchstart", onPointerDown, { passive: false });

            window.addEventListener("mousemove", onPointerMove);
            window.addEventListener("touchmove", onPointerMove, { passive: false });

            window.addEventListener("mouseup", onPointerUp);
            window.addEventListener("touchend", onPointerUp);
        }

        function updateVerdict() {
            // Offside line = the further forward of (the ball) and (the
            // deepest outfield defender). The goalkeeper is assumed last.
            var deepestDefenderX = Math.max(state.defender1.x, state.defender2.x);
            var offsideLineX = Math.max(state.ball.x, deepestDefenderX);

            // Move the visual offside-line marker.
            markers.offsideLine.setAttribute("x1", offsideLineX);
            markers.offsideLine.setAttribute("x2", offsideLineX);

            var isOffside = state.attacker.x > offsideLineX;

            verdictEl.classList.remove("is-onside", "is-offside");
            if (isOffside) {
                verdictEl.classList.add("is-offside");
                verdictEl.textContent = "🚩 OFFSIDE — the attacker is ahead of both the ball and the last defender.";
            } else {
                verdictEl.classList.add("is-onside");
                verdictEl.textContent = "✅ ONSIDE — the attacker is level with or behind the offside line.";
            }
        }

        function randomizeScenario() {
            state.defender1.x = randomBetween(62, 80);
            state.defender1.y = randomBetween(14, 30);
            state.defender2.x = randomBetween(58, 80);
            state.defender2.y = randomBetween(34, 52);
            state.ball.x = randomBetween(45, 65);
            state.ball.y = randomBetween(20, 44);
            state.passer.x = state.ball.x;
            state.passer.y = clamp(state.ball.y + 6, 4, 60);
            state.attacker.x = randomBetween(55, 75);
            state.attacker.y = randomBetween(10, 56);
            buildScene();
        }

        function resetAttackerPosition() {
            state.attacker.x = 60;
            state.attacker.y = 24;
            PitchRenderer.moveMarker(markers.attacker, state.attacker.x, state.attacker.y);
            updateVerdict();
        }

        function randomBetween(min, max) {
            return Math.round((Math.random() * (max - min) + min) * 10) / 10;
        }

        if (newScenarioBtn) newScenarioBtn.addEventListener("click", randomizeScenario);
        if (resetBtn) resetBtn.addEventListener("click", resetAttackerPosition);

        buildScene();
    }
})();
