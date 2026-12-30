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

.PHONY: register-assets
register-assets:
	@test -n "$(ROWS)" || { echo "请指定 ROWS=经过独立审核的签名清单.json"; exit 2; }
	@$(PYTHON) $(HTML5)/tools/register-offline-assets.py $(if $(filter 1,$(APPLY)),--apply,) $(if $(filter 1,$(VERIFY)),--check,) $(if $(EXPECT_OLD),--expect-old "$(EXPECT_OLD)",) "$(ROWS)"

.PHONY: test-character
test-character:
	@$(PYTHON) $(HTML5)/tools/test-character.py

.PHONY: integrate-feature
integrate-feature:
	@test -n "$(FEATURE)" || { echo "请指定 FEATURE=经过审核的功能清单.json"; exit 2; }
	@$(PYTHON) $(HTML5)/tools/integrate-feature.py $(if $(filter 1,$(APPLY)),--apply,) $(if $(filter 1,$(RESUME)),--resume,) $(if $(filter 1,$(PUSH)),--push,) "$(FEATURE)"
