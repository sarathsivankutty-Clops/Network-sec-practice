"""Wrap fortigate_cli_dataset.json as data/reference-data.js (the file the app and tests load).

Run from the repo root after any change to the JSON: python build_wrapper.py
"""
import json

with open("fortigate_cli_dataset.json", encoding="utf-8") as f:
    text = json.dumps(json.load(f), indent=2, ensure_ascii=False)

WRAPPER = """// Auto-generated from fortigate_cli_dataset.json for offline file:// compatibility.
(function (root) {
  'use strict';
  const DATASET = %s;
  root.FGT_DATASET = DATASET;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = DATASET;
  }
})(typeof window !== 'undefined' ? window : globalThis);
"""

with open("data/reference-data.js", "w", encoding="utf-8") as f:
    f.write(WRAPPER % text)
print("wrote data/reference-data.js")
