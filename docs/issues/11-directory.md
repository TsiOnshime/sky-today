# [directory] Directory data, validation and Django API

**Owner:** Tsion  
**Priority:** M (M must, S should)  
**Sprint block:** B  
**Requirements:** FR-DIR-01, 02, 05; FR-OPS-03, 04  
**Depends on:** None  
**Files:** `data/directory.json, backend/directory/, scripts/check_repo.py`

## Goal
One versioned directory file, validated, and mirrored in Postgres.

## Tasks
- [ ] Fill synthetic entries: four types, at least two regions, services, accessibility
- [ ] Keep every non-hotline labeled SYNTHETIC with phone 0900000000
- [ ] Extend check_repo.py to fail on a missing field or bad type
- [ ] Run makemigrations, migrate, seed_directory
- [ ] Check GET /api/services/ returns the entries
- [ ] Add a test for seeding

## Done when
- [ ] CI fails if a field is missing
- [ ] Seeding twice creates no duplicates

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.
