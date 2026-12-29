# Journey Through the Books

The reader uses the shared public analytics loader and two static supplements in `frontend/src/books`. The library loads on demand. No browser request needs a private file.

## Chapters

`chapters.json` contains 113 original editorial summaries with episode identifiers, titles, first air dates, book names and attribution links. The public episode index is [episodes.csv](../data/processed/episodes.csv). TVmaze supplies episode metadata under [CC BY-SA](https://www.tvmaze.com/api#licensing). Preserve that attribution and the applicable share-alike terms. Story notes are spoilers and give a short introduction to one part of each episode. They are separate from the model output. Episode word totals and lead shares come directly from [analysis.json](../data/public/analysis.json).

## Reader statistics

Run `.venv/bin/python scripts/book_stats.py` from the project root with the existing private normalized snapshot and analysis dependencies to regenerate `counts.json`. The checked-in-format supplement is sufficient for a regular frontend build. It contains only ordered episode identifiers, word totals per qualifying speaker per episode and isolated book-level vocabulary counts. No sequence of spoken words, speaker turns or sentence data is exported. Check the joins with `PYTHONPATH=scripts .venv/bin/python -m unittest discover -s tests`.

- Each of the 87 profiles represents one character in one book. A character may qualify several times. Ranking uses total attributed words divided by all book words, including unassigned words. The original thresholds are 30 rows, 200 words and three episodes. Chapter bars are percentages of each chapter's words, scaled to the selected character's maximum. A zero means no attributed words in this snapshot. Missing profiles are excluded.
- The six distinctive terms per book use the existing standardized log frequency ratio in `analysis4.distinctive`, comparing against the remaining books of that series. The ranking excludes stop words, many names and short or rare tokens. Counts must reach 10 here and 5 elsewhere. The score cutoff of 1.96 is a descriptive filter without multiple-testing correction.
- The exploratory topic pages use the existing five-component NMF terms and four high-weight examples per component. The first cluster with a leading example from the open book is shown initially. Change has no top-four example and opens at the first collection-wide cluster. The short readings are editorial observations. See [stability checks and caveats](phase4_report.md#episode-similarity-and-topic-validation).

See [data credits and limitations](../data/public/README.md) for Appa, TidyTuesday, projectATLA and the five recovered Avatar Wiki episodes. Full episode coverage does not guarantee transcript fidelity or speaker accuracy. No clearance for script redistribution is implied.

## Art and type

The library interior, cover art and parchment are original OpenAI-generated illustrations created for this project. The bindings, emblems and motion are CSS and SVG. Fontsource supplies the self-hosted [Cinzel](../frontend/public/licenses/cinzel.txt) and [Inter](../frontend/public/licenses/inter.txt) fonts under the SIL Open Font License 1.1.
