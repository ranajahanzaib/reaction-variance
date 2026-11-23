# ReactionVariance

A local scientific explorer for comparing published C–N coupling experiments with exactly the same identified substrates and intended product. Inspect how reported assay yields vary across reaction conditions, then examine the recorded factors side by side. Designed for transparent experimental comparison, with complete provenance and explicit limits on causal interpretation.

![ReactionVariance Explorer Overview](docs/screenshots/overview.png)
_Reaction group explorer: strictly matched chemical starting materials with 2D molecular structures, interactive condition filters, yield distribution histogram, and paginated experiment records._

## The Problem It Solves

High-throughput experimentation (HTE) datasets capture thousands of reaction variations, yet comparing them fairly is challenging:

- Reported assay yields often fluctuate drastically (from 0% to nearly 100%) even under ostensibly similar conditions.
- Substrate variations and unrecorded variables frequently confound comparisons.
- Aggregators often normalize away crucial provenance, such as assay calibration types, reaction times, and zero yields.

**ReactionVariance** establishes a strict, transparent baseline: it isolates reactions sharing **identical canonical reactant structures and intended product**, allowing chemists to inspect the exact recorded condition differences—such as catalysts, ligands, bases, and solvents—alongside raw analytical measurements and extraction flags.

## Key Features

- **Strict Isomeric Structure Matching**: Uses RDKit canonical isomeric SMILES to group reactions by identical reactant sets and desired products, discarding ordering artifacts and preserving stereochemistry, salts, and charges.
- **Side-by-Side Factor Comparison**: Select any two experiments to view an 11-factor difference matrix identifying matching, differing, and unrecorded parameters.
- **Single Recorded-Factor Contrasts**: Automated candidate discovery for pairs that differ by exactly one recorded variable (e.g., catalyst substitution) with large yield divergences.
- **Interactive Visualizations**: Server-side aggregated yield histograms and categorical condition distributions (minimum, median, interquartile range, maximum).
- **On-the-Fly Molecular Rendering**: 2D chemical structure diagrams rendered dynamically as clean SVGs via RDKit.
- **Complete Provenance & Quality Flags**: Every record links back to its source row, original ORD identifier, UPLC/LCMS analytical calibration details, and quality diagnostics.
- **Attributed Exports**: Download matched experiment sets or pairwise comparisons as fully attributed CSV files adhering to upstream CC-BY-SA-4.0 licensing.
- **Self-Contained & Offline**: Operates entirely locally with FastAPI and indexed SQLite—no cloud accounts, API keys, external databases, or GPUs required.

## Visual Tour

### Side-by-Side Experiment Comparison

Compare two experiments with identical substrates down to individual factors and analytical methods. Divergent parameters are highlighted to show exact differences in reported yield and recorded setup.

![Real experiment comparison](docs/screenshots/comparison.png)

### Categorical Condition Analysis

Analyze how yields distribute across different catalysts, ligands, bases, solvents, or temperatures, with median and range metrics.

![Categorical condition distributions](docs/screenshots/condition-analysis.png)

### Source Record Inspection

Audit full measurement provenance, instrument parameters, internal standard calibration details, and raw JSON payloads for any individual reaction.

![Source record inspection modal](docs/screenshots/source-record-modal.png)

### Data Audit & Methodology

Inspect complete dataset audit counts, field coverage statistics, and the formal extraction policy.

![Data audit and methodology](docs/screenshots/methodology.png)

### Mobile & Responsive Design

Fully responsive interface verified across desktop and mobile viewports with WCAG 2.1 AA accessibility standards.

![Mobile responsive view](docs/screenshots/mobile-view.png)

## The Actual Data

The explorer is populated with Open Reaction Database (ORD) dataset `ord_dataset-805ad863feef48579d95d86a728035f4`, originating from:

> [_A 50,688-Reaction Data Set Reveals General Ligands and Mechanistic Diversity in C–N Couplings_](https://doi.org/10.1021/jacs.6c05959), _J. Am. Chem. Soc._ 2016, 138, 27, 8452–8465.  
> [Original Parquet File](https://huggingface.co/datasets/open-reaction-database/ord-data/blob/main/data/80/ord_dataset-805ad863feef48579d95d86a728035f4.parquet)

| Audited Property                    |           Result |
| ----------------------------------- | ---------------: |
| Source records / distinct IDs       |  50,688 / 50,688 |
| Strict substrate/product groups     |                4 |
| Valid primary assay yields          |           50,668 |
| Preserved zero yields               |           36,433 |
| Flagged out-of-range yields         |               20 |
| Source yield range, including flags |     0–147.37291% |
| Reaction-time coverage              | 50,688; all 18 h |
| Temperature values                  |    30, 60, 80 °C |

All records enter strict groups; flagged measurements remain inspectable in individual records but are excluded from valid-yield summaries. The [generated data audit](reports/data-audit.md), [machine-readable provenance](reports/data-audit.json), and [methodology documentation](docs/methodology.md) detail the extraction policy.

## A Real Comparison

Group `13b15046267b1b7e2a0e`: **3-iodopyridine + 4-phenylpiperidine**, yielding the same intended C–N coupling product:

| Recorded Factor             | Experiment A                                   | Experiment B                           |
| --------------------------- | ---------------------------------------------- | -------------------------------------- |
| ORD ID                      | `ord-2365576395864708ae020b624bece2bb`         | `ord-440750aca6d3422093ac4d79398fb3c3` |
| Reported Assay Yield        | **0%**                                         | **99.18171%**                          |
| Catalyst                    | **copper(I) oxide**, 0.004 µmol                | **copper(I) chloride**, 0.004 µmol     |
| Ligand                      | 2-[(2,6-difluorophenyl)amino]-2-oxoacetic acid | _same_                                 |
| Base                        | Cs2CO3                                         | _same_                                 |
| Solvent                     | recorded DMSO inventory                        | _same_                                 |
| Temperature / Reaction Time | 30 °C / 18 h                                   | _same_                                 |

The single recorded difference is the copper catalyst precursor. The yield gap is **99.18171 percentage points** (LCMS analytical yield from calibration curves). Full provenance is available in [reports/verified-comparison.json](reports/verified-comparison.json) and via `/api/compare`.

## Quick Start

### Prerequisites

- **Python**: 3.12+ with [uv](https://docs.astral.sh/uv/)
- **Node.js**: 22+ with [pnpm](https://pnpm.io/) (12.3.4 recommended)
- **OS**: macOS, Linux, or Windows (WSL recommended)

### Installation & Local Run

```sh
# 1. Install Python dependencies and Node modules
make install

# 2. Download the ~5 MB ORD source parquet dataset
make download

# 3. Inspect dataset and generate reports/data-audit.{md,json}
make inspect

# 4. Ingest and build the indexed SQLite database (~500 MB)
make ingest

# 5. Start the backend server (Terminal 1)
make backend        # Runs on http://127.0.0.1:8011

# 6. Start the frontend development server (Terminal 2)
make frontend       # Runs on http://127.0.0.1:5173
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173) in your browser. Port 8011 is used for the backend to prevent collisions with default ports. Vite proxies API requests locally.

### Production Build & Single-Port Serving

To serve both frontend static assets and backend API endpoints from a single FastAPI process:

```sh
make build          # Compiles TypeScript and builds Vite bundle to frontend/dist
make serve          # Starts FastAPI serving both API and SPA on http://127.0.0.1:8011
```

### Configuration

- `REACTION_DB`: Optional environment variable specifying an alternate SQLite database path (default: `data/processed/reactions.sqlite`).
- `make rebuild`: Rebuilds the SQLite database from the cached parquet file without re-downloading.
- No third-party services, `.env` loaders, or container runtimes are required.

## CLI & API Reference

### CLI Utilities

```sh
# Verify downloaded dataset and print SHA-256
python -m app.ingestion download

# Run data audit and output JSON summary
python -m app.ingestion inspect

# Perform atomic ingestion from Parquet into SQLite
python -m app.ingestion rebuild
```

### API Endpoints

Explore the interactive Swagger UI at [http://127.0.0.1:8011/docs](http://127.0.0.1:8011/docs). Key endpoints include:

```sh
# Check backend health and database readiness
curl 'http://127.0.0.1:8011/api/health'

# Retrieve strict reaction groups sorted by yield spread
curl 'http://127.0.0.1:8011/api/groups?sort=spread&limit=4'

# Query filtered reactions within a group
curl 'http://127.0.0.1:8011/api/groups/13b15046267b1b7e2a0e/reactions?yield_min=30&limit=10'

# Compare two reactions side by side
curl 'http://127.0.0.1:8011/api/compare?reaction_ids=ord-2365576395864708ae020b624bece2bb,ord-440750aca6d3422093ac4d79398fb3c3'

# Render dynamic 2D chemical structure SVG
curl 'http://127.0.0.1:8011/api/structure?smiles=Ic1cccnc1'

# Export comparison or group records as attributed CSV
curl 'http://127.0.0.1:8011/api/export?reaction_ids=ord-2365576395864708ae020b624bece2bb,ord-440750aca6d3422093ac4d79398fb3c3' -o comparison.csv
```

## Architecture

```
reaction-variance/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI application, REST endpoints, static SPA mounting
│   │   ├── ingestion.py       # ORD streaming parquet ingestion & atomic SQLite builder
│   │   ├── normalization.py   # RDKit SMILES canonicalization & role classification
│   │   └── comparison.py      # Pairwise difference matrix & candidate contrast engine
│   └── tests/
│       ├── test_api.py        # API contract, routing, and filtering tests
│       └── test_science.py    # Synthetic edge cases (isotopes, stereochemistry, roles)
├── frontend/
│   ├── src/
│   │   ├── main.tsx           # React SPA: explorer, comparison, candidate picker, modal
│   │   ├── display.ts         # Numeric precision & formatting utilities
│   │   └── styles.css         # Modern styling & accessibility tokens
│   └── tests/
│       ├── explorer.spec.ts   # Playwright E2E tests & axe-core accessibility checks
│       └── showcase.spec.ts   # Automated high-resolution screenshot captures
├── data/
│   ├── raw/                   # Cached source Parquet (ignored by git)
│   └── processed/             # Indexed SQLite database (ignored by git)
├── docs/
│   ├── screenshots/           # Application screenshots for documentation
│   └── methodology.md         # Scientific extraction & normalization policy
└── reports/
    ├── data-audit.md          # Generated markdown audit report
    ├── data-audit.json        # Machine-readable provenance metadata
    └── verified-comparison.json # Canonical 99.18% contrast verification record
```

## Scientific Rules & Limitations

1. **Strict Core Identity**: Only explicit core `REACTANT` structures and a unique desired product form a group. Salts, charges, isotopes, and stereochemistry are strictly preserved.
2. **Measurement Qualification**: Only desired-product percentage `YIELD` measurements qualify. Area percentages are not yields. Conflicting same-time measurements are flagged and excluded from summaries.
3. **Tracked Conditions**: Conditions compared include substrate quantities, component quantities, catalyst, ligand, base, solvent inventory, temperature, duration, atmosphere, and stirring. Missing factors make comparisons incomplete.
4. **Descriptive Scope**: This tool offers descriptive comparisons of reported data. It does not generate yield predictions, synthesis recommendations, statistical confidence scores, or causal claims.

## Verification & Testing

```sh
# Run backend tests (chemistry normalization, units, API contracts)
pytest backend/tests -q

# Run frontend unit tests
pnpm --dir frontend test

# Install browser binaries for end-to-end testing
pnpm --dir frontend exec playwright install chromium

# Run Playwright E2E tests (real dataset workflow, responsive checks, axe accessibility)
make e2e

# Code formatting checks
make format
```

All 32 backend tests, frontend unit tests, and Playwright end-to-end workflows (desktop and mobile) run against real dataset records and pass with 0 accessibility violations.

## Attribution

- **Dataset Attribution**: Upstream data from the [Open Reaction Database](https://open-reaction-database.org/) is licensed under [CC-BY-SA-4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Generated audits, comparison exports, and source-derived records retain full dataset attribution and licensing metadata.


## License & Custom Work

[![Hire me](https://img.shields.io/badge/Open%20to%20work-work%40withrana.com-brightgreen)](mailto:work@withrana.com) [![LinkedIn](https://img.shields.io/badge/LinkedIn-workwithrana-0A66C2?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/workwithrana)
[![Upwork](https://img.shields.io/badge/Upwork-Hire%20Me-14A800?style=flat&logo=upwork&logoColor=white)](https://www.upwork.com/freelancers/~01bbcf6edb91a8df5f)
[![Contra](https://img.shields.io/badge/Contra-Hire%20Me-000000?style=flat)](https://contra.com/ranajahanzaib/)

**License:** MIT, see [LICENSE](LICENSE). Free for personal and commercial use.

**Author:** Rana Jahanzaib

**Need this built for your stack?** Email me what you're working on: work@withrana.com
