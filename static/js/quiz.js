/* ==========================================================================
   quiz.js
   A small, generic quiz engine. It is completely rule-agnostic: give it a
   container element and an array of question objects, and it renders an
   interactive one-question-at-a-time quiz with instant feedback, progress
   dots, and a final score screen.

   This is what makes the "Add a new rule" workflow easy: any rule's quiz
   data (see rules_data.py) automatically gets this same UI for free.
   ========================================================================== */

(function () {
    "use strict";

    function Quiz(container, questions, ruleId) {
        this.container = container;
        this.questions = questions || [];
        this.ruleId = ruleId;
        this.currentIndex = 0;
        this.score = 0;
        this.answered = false;
    }

    Quiz.prototype.init = function () {
        if (!this.questions.length) {
            this.container.innerHTML = "<p>No quiz available for this rule yet.</p>";
            return;
        }
        this.renderProgressDots();
        this.renderQuestion();
    };

    Quiz.prototype.renderProgressDots = function () {
        var wrap = document.createElement("div");
        wrap.className = "quiz-progress";
        this.questions.forEach(function (_q, i) {
            var dot = document.createElement("span");
            dot.className = "quiz-progress-dot";
            dot.setAttribute("data-dot-index", i);
            wrap.appendChild(dot);
        });
        this.container.appendChild(wrap);
        this.dotsWrap = wrap;
        this.updateDots();
    };

    Quiz.prototype.updateDots = function () {
        var self = this;
        var dots = this.dotsWrap.querySelectorAll(".quiz-progress-dot");
        dots.forEach(function (dot, i) {
            dot.classList.remove("is-active", "is-correct", "is-incorrect");
            if (i === self.currentIndex) {
                dot.classList.add("is-active");
            }
            if (self.results && self.results[i] !== undefined) {
                dot.classList.add(self.results[i] ? "is-correct" : "is-incorrect");
            }
        });
    };

    Quiz.prototype.renderQuestion = function () {
        var self = this;
        this.answered = false;
        this.results = this.results || [];

        // Remove any previous question block (but keep the progress dots).
        var existing = this.container.querySelector(".quiz-question-block");
        if (existing) existing.remove();
        var resultBlock = this.container.querySelector(".quiz-result");
        if (resultBlock) resultBlock.remove();

        var q = this.questions[this.currentIndex];

        var block = document.createElement("div");
        block.className = "quiz-question-block";

        var questionEl = document.createElement("p");
        questionEl.className = "quiz-question";
        questionEl.textContent = (this.currentIndex + 1) + ". " + q.question;
        block.appendChild(questionEl);

        var optionsWrap = document.createElement("div");
        optionsWrap.className = "quiz-options";

        q.options.forEach(function (optionText, i) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "quiz-option";
            btn.textContent = optionText;
            btn.addEventListener("click", function () {
                self.selectAnswer(i, btn, optionsWrap, q, feedbackEl);
            });
            optionsWrap.appendChild(btn);
        });
        block.appendChild(optionsWrap);

        var feedbackEl = document.createElement("div");
        feedbackEl.className = "quiz-feedback";
        block.appendChild(feedbackEl);

        var nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "btn btn-primary";
        nextBtn.textContent = (this.currentIndex === this.questions.length - 1) ? "See results" : "Next question →";
        nextBtn.style.display = "none";
        nextBtn.addEventListener("click", function () {
            self.goNext();
        });
        block.appendChild(nextBtn);
        this.nextBtn = nextBtn;

        this.container.appendChild(block);
        this.updateDots();
    };

    Quiz.prototype.selectAnswer = function (selectedIndex, button, optionsWrap, question, feedbackEl) {
        if (this.answered) return;
        this.answered = true;

        var isCorrect = selectedIndex === question.correct;
        this.results[this.currentIndex] = isCorrect;
        if (isCorrect) this.score++;

        // Disable all options and highlight correct/incorrect.
        var buttons = optionsWrap.querySelectorAll(".quiz-option");
        buttons.forEach(function (btn, i) {
            btn.disabled = true;
            if (i === question.correct) {
                btn.classList.add("is-correct");
            } else if (i === selectedIndex) {
                btn.classList.add("is-incorrect");
            }
        });

        feedbackEl.textContent = (isCorrect ? "✅ Correct! " : "❌ Not quite. ") + question.explanation;
        feedbackEl.classList.add("is-visible", isCorrect ? "correct" : "incorrect");

        this.nextBtn.style.display = "inline-block";
        this.updateDots();
    };

    Quiz.prototype.goNext = function () {
        if (this.currentIndex < this.questions.length - 1) {
            this.currentIndex++;
            this.renderQuestion();
        } else {
            this.renderResult();
        }
    };

    Quiz.prototype.renderResult = function () {
        var existing = this.container.querySelector(".quiz-question-block");
        if (existing) existing.remove();

        var block = document.createElement("div");
        block.className = "quiz-result";

        var scoreEl = document.createElement("div");
        scoreEl.className = "quiz-result-score";
        scoreEl.textContent = this.score + " / " + this.questions.length;
        block.appendChild(scoreEl);

        var message = document.createElement("p");
        if (this.score === this.questions.length) {
            message.textContent = "Excellent! You've fully nailed this rule. ⚽";
        } else if (this.score >= Math.ceil(this.questions.length / 2)) {
            message.textContent = "Good effort! Re-read the explanation above to lock it in completely.";
        } else {
            message.textContent = "Worth another look — scroll up and re-read the rule, then try again!";
        }
        block.appendChild(message);

        var retryBtn = document.createElement("button");
        retryBtn.type = "button";
        retryBtn.className = "btn btn-secondary";
        retryBtn.textContent = "↺ Retake quiz";
        var self = this;
        retryBtn.addEventListener("click", function () {
            self.currentIndex = 0;
            self.score = 0;
            self.results = [];
            self.renderQuestion();
        });
        block.appendChild(document.createElement("br"));
        block.appendChild(retryBtn);

        this.container.appendChild(block);

        // Mark this rule as completed for the progress-tracking badge on
        // the rule listing page (see main.js).
        if (window.FootballRulesProgress && this.ruleId) {
            window.FootballRulesProgress.markCompleted(this.ruleId);
        }
    };

    // Expose globally so rule_detail.html's inline bootstrap script can use it.
    window.Quiz = Quiz;
})();
