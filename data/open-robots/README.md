# Open robot reviews

Each key in `projects.json` is a public robot ID. The initial review covers the 65 historical CSV labels plus other projects. Those CSV labels are preserved for auditing. Public pages, search, filters and the JSONL export use the reviewed records. A record can document a negative or inconclusive result.

- Check the exact revision in upstream documentation. Record the scope in English and attach the relevant project pages, repositories and resource links. Where a project spans versions, identify the files or package covered.
- Maintain the corresponding German note and any parts estimate in `src/data/open-robots-de.js`. Keep the model ID, currency and included components consistent with the English record.
- Record hardware and software licences separately. The hardware filter uses the explicit licence list in `src/utils/open-robots.js` and follows the [Open Source Hardware Definition](https://oshwa.org/definition/). Check editable sources and permitted uses before adding a design. A public repository, printable mesh, marketing label or ROS driver alone is insufficient. Commercial use refers only to the covered work, subject to licence conditions. Names, trademarks, third-party parts and other releases can have separate terms.
- Use `support` for documented integrations and `languages` for example programming languages. Use `modes` for documented routes to the model. Availability and costs are snapshots. Keep the currency, scope and exclusions in `buildCost`. Do not put project parts budgets in retail prices.
- Set assembly difficulty editorially. Beginner covers guided assembly of a small number of modules, intermediate involves printing, wiring or calibration, and advanced covers complex mechanical assemblies, electronics or multi-system integration. Leave missing evidence blank.
- Run `pnpm sync:open-robots` with a GitHub token in `GH_TOKEN` to update the checked-in activity snapshot when adding repositories. The deploy workflow refreshes it in the build workspace every Monday and on deploy. Local builds require no network access. Stale entries retain their last successful check date. A rate limit stops further requests. A missing initial snapshot fails the coverage test.
- `pushedAt` records GitHub’s repository push date, including non-default branches. Automated refresh never updates licence judgements, model claims or the human review date. Review licences and links manually when changing a record.

Run `pnpm exec vitest run tests/unit/open-robots.test.js`, then build and run the open robot browser tests.
