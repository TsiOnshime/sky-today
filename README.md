# Sky Today (working repo)

SYNTHETIC data only. Keep this repository private.

## Run it
    cp .env.example .env            # fill in values; never commit .env
    docker compose up -d db

    cd backend
    python -m venv .venv && source .venv/bin/activate    # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    python manage.py makemigrations directory
    python manage.py migrate
    python manage.py seed_directory
    python manage.py runserver

    cd frontend                     # second terminal
    npm install
    npm run dev

Commit the generated migration and package-lock.json after the first run.

## Recipe photos
    python3 scripts/fetch_recipe_photos.py    # once, needs internet; commit the results

The public screen is a recipe page (`features/decoy/`, `data/recipes.json`).

## Layout
    frontend/src/app/        screen switching, in-memory session
    frontend/src/features/   one folder per feature, one owner each
    frontend/src/data/       directory, rules, regions, locales (bundled, works offline)
    frontend/src/lib/        shared helpers
    backend/directory/       public service data in Postgres
    backend/assist/          AI guide endpoint: danger check, Gemini, validation
    scripts/                 repo checks, issue creation
    docs/                    contracts, issues

## Team workflow
- Branch per issue: `feat/<issue-number>-short-name`. Open a PR, one teammate reviews.
- Edit your own feature folder. Announce changes to `app/`, `data/` or `lib/`.
