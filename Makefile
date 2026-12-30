PYTHON ?= python3.13
REFERENCE ?= BVN3.3-reference/main.swf
HTML5 := play/html5

.PHONY: check build check-inventory check-reference test test-node test-python

check: check-inventory test

build:
	$(PYTHON) $(HTML5)/tools/rebuild-offline-inventory.py

check-inventory:
	$(PYTHON) $(HTML5)/tools/rebuild-offline-inventory.py --check

check-reference:
	$(PYTHON) $(HTML5)/tools/verify-reference.py "$(REFERENCE)"

test: test-node test-python

test-node:
	node --test $(HTML5)/tests/*.test.mjs

test-python:
	@set -e; for file in $(HTML5)/tests/*.test.py; do \
		echo "$$file"; $(PYTHON) "$$file"; \
	done

.PHONY: progress
progress:
	@$(PYTHON) $(HTML5)/tools/task-progress.py

.PHONY: test-didala
test-didala:
	@$(PYTHON) $(HTML5)/tools/test-didala.py
