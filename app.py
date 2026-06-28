"""
app.py
======
Flask application entry point for the "Football Rules" extension.

Routes:
    /                       -> main landing page (this is "the main website"
                               mentioned in the brief). Has a big "Rules"
                               button that sends the user to /rules.
    /rules                  -> rule listing page, one card per rule.
    /rules/<rule_id>        -> a single rule's detail page, with explanation,
                               animated diagram (or interactive widget for
                               offside) and a quiz.
    /api/rules              -> JSON list of all rules (handy for future
                               features, e.g. a mobile app or another part
                               of the site reusing this content).
    /api/rules/<rule_id>    -> JSON for a single rule.

The app is intentionally lightweight: all content lives in rules_data.py so
the templates and routes stay generic. To add a new rule later, just add a
new dictionary to RULES in rules_data.py — no route or template changes are
required.
"""

from flask import Flask, render_template, jsonify, abort

from rules_data import get_all_rules, get_rule_by_id, get_adjacent_rule_ids

app = Flask(__name__)


@app.route("/")
def index():
    """Main landing page with the 'Rules' extension entry point."""
    # We only need a few rules here for the "preview" row on the home page.
    featured_rules = get_all_rules()[:4]
    return render_template("index.html", featured_rules=featured_rules)


@app.route("/rules")
def rules_list():
    """Page listing every rule as a clickable card."""
    rules = get_all_rules()
    return render_template("rules.html", rules=rules)


@app.route("/rules/<rule_id>")
def rule_detail(rule_id):
    """Detail page for a single rule: explanation + animation/diagram + quiz."""
    rule = get_rule_by_id(rule_id)
    if rule is None:
        abort(404)
    prev_id, next_id = get_adjacent_rule_ids(rule_id)
    prev_rule = get_rule_by_id(prev_id) if prev_id else None
    next_rule = get_rule_by_id(next_id) if next_id else None
    return render_template(
        "rule_detail.html",
        rule=rule,
        prev_rule=prev_rule,
        next_rule=next_rule,
    )


# ----------------------------------------------------------------------
# Small JSON API — not required by the brief, but keeps the project easy
# to extend (e.g. if the "Football Rules" extension is later consumed by
# another part of the website, or a future mobile app).
# ----------------------------------------------------------------------
@app.route("/api/rules")
def api_rules():
    return jsonify(get_all_rules())


@app.route("/api/rules/<rule_id>")
def api_rule_detail(rule_id):
    rule = get_rule_by_id(rule_id)
    if rule is None:
        return jsonify({"error": "Rule not found"}), 404
    return jsonify(rule)


@app.errorhandler(404)
def page_not_found(_error):
    return render_template("404.html"), 404


if __name__ == "__main__":
    # debug=True gives auto-reload + helpful error pages during development.
    # Turn this off before deploying to production.
    #app.run(debug=True)
    app.run(debug=True, use_reloader=False)
