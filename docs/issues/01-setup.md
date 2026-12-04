# [setup] Set up the private repo and everyone's local environment

**Owner:** Beamlak  
**Priority:** M (M must, S should)  
**Sprint block:** Before sprint  
**Requirements:** -  
**Depends on:** None  
**Files:** `README.md, .env.example, docker-compose.yml`

## Goal
All five can run frontend, backend and database before the sprint starts.

## Tasks
- [ ] Create a PRIVATE GitHub repo with a neutral name; add all five members
- [ ] Everyone turns on MFA for GitHub and email
- [ ] Protect `main`: changes through pull requests
- [ ] Each member follows the README and runs both servers
- [ ] Commit the first migration and `package-lock.json`
- [ ] Run `npm audit` and note any high findings
- [ ] Read docs/CONTRACTS.md together and agree or change it

## Done when
- [ ] All five see the placeholder screens locally
- [ ] CI is green on main
- [ ] `git status` never shows `.env`

## Safety rules
Synthetic data only. Nothing about her is stored or logged. No trackers or third-party assets.
