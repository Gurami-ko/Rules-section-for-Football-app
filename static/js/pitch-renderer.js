/* ==========================================================================
   pitch-renderer.js
   Shared helpers for drawing a football pitch (as SVG) and the player/ball
   markers on top of it. Both animation-engine.js (generic rule animations)
   and offside.js (interactive widget) use these functions, so the pitch
   always looks consistent and we only maintain one drawing implementation.

   Coordinate system: every pitch uses a 100 (width) x 64 (height) viewBox,
   matching the roughly 105m x 68m proportions of a real football pitch.
   ========================================================================== */

var PitchRenderer = (function () {
    "use strict";

    var SVG_NS = "http://www.w3.org/2000/svg";

    function el(tag, attrs) {
        var node = document.createElementNS(SVG_NS, tag);
        if (attrs) {
            Object.keys(attrs).forEach(function (key) {
                node.setAttribute(key, attrs[key]);
            });
        }
        return node;
    }

    /**
     * Draw the static white pitch markings (outline, halfway line, centre
     * circle, penalty boxes, goals) into the given <svg> element.
     * Safe to call multiple times - it clears the SVG first.
     */
    function drawPitchBackground(svgElement) {
        svgElement.innerHTML = ""; // reset

        var lineColor = "rgba(255,255,255,0.85)";
        var lineWidth = "0.4";

        var group = el("g", { class: "pitch-markings", fill: "none", stroke: lineColor, "stroke-width": lineWidth });

        // Outer boundary
        group.appendChild(el("rect", { x: 1, y: 1, width: 98, height: 62 }));
        // Halfway line
        group.appendChild(el("line", { x1: 50, y1: 1, x2: 50, y2: 63 }));
        // Centre circle + spot
        group.appendChild(el("circle", { cx: 50, cy: 32, r: 8 }));
        group.appendChild(el("circle", { cx: 50, cy: 32, r: 0.5, fill: lineColor, stroke: "none" }));

        // Left penalty area + goal area + arc
        group.appendChild(el("rect", { x: 1, y: 12, width: 16, height: 40 }));
        group.appendChild(el("rect", { x: 1, y: 22, width: 6, height: 20 }));
        group.appendChild(el("path", { d: "M 17 22 A 8 8 0 0 1 17 42" }));
        group.appendChild(el("circle", { cx: 12, cy: 32, r: 0.5, fill: lineColor, stroke: "none" }));
        group.appendChild(el("rect", { x: -1, y: 27, width: 2, height: 10, fill: lineColor, stroke: "none" })); // left goal

        // Right penalty area + goal area + arc
        group.appendChild(el("rect", { x: 83, y: 12, width: 16, height: 40 }));
        group.appendChild(el("rect", { x: 93, y: 22, width: 6, height: 20 }));
        group.appendChild(el("path", { d: "M 83 22 A 8 8 0 0 0 83 42" }));
        group.appendChild(el("circle", { cx: 88, cy: 32, r: 0.5, fill: lineColor, stroke: "none" }));
        group.appendChild(el("rect", { x: 99, y: 27, width: 2, height: 10, fill: lineColor, stroke: "none" })); // right goal

        // Corner arcs
        group.appendChild(el("path", { d: "M 1 4 A 3 3 0 0 1 4 1" }));
        group.appendChild(el("path", { d: "M 96 1 A 3 3 0 0 1 99 4" }));
        group.appendChild(el("path", { d: "M 99 60 A 3 3 0 0 1 96 63" }));
        group.appendChild(el("path", { d: "M 4 63 A 3 3 0 0 1 1 60" }));

        svgElement.appendChild(group);

        // A dedicated layer for dynamic elements (players/ball) drawn on
        // top of the markings, so callers can clear it without re-drawing
        // the pitch lines.
        var dynamicLayer = el("g", { class: "dynamic-layer" });
        svgElement.appendChild(dynamicLayer);

        return dynamicLayer;
    }

    /**
     * Create an SVG <g> representing one player marker (a colored disc +
     * a text label) at position (x, y) in viewBox units.
     */
    function createPlayerMarker(player) {
        var group = el("g", {
            class: "pitch-player team-" + player.team,
            "data-id": player.id,
            transform: "translate(" + player.x + "," + player.y + ")",
        });
        group.appendChild(el("circle", { class: "player-disc", r: 3 }));
        if (player.label) {
            var labelNode = el("text", { class: "player-label", y: 0.2 });
            labelNode.textContent = player.label;
            group.appendChild(labelNode);
        }
        return group;
    }

    /**
     * Create an SVG <g> representing the ball at position (x, y).
     */
    function createBallMarker(x, y) {
        var group = el("g", { class: "pitch-ball", "data-id": "ball" });
        group.appendChild(el("circle", { cx: x, cy: y, r: 1.3 }));
        return group;
    }

    /** Move an existing player/ball <g> element to a new (x, y) smoothly. */
    function moveMarker(markerGroup, x, y) {
        if (markerGroup.classList.contains("pitch-ball")) {
            var circle = markerGroup.querySelector("circle");
            circle.setAttribute("cx", x);
            circle.setAttribute("cy", y);
        } else {
            markerGroup.setAttribute("transform", "translate(" + x + "," + y + ")");
        }
    }

    return {
        SVG_NS: SVG_NS,
        el: el,
        drawPitchBackground: drawPitchBackground,
        createPlayerMarker: createPlayerMarker,
        createBallMarker: createBallMarker,
        moveMarker: moveMarker,
    };
})();
