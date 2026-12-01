Follow the editing and evidence rules in AGENTS.md.

## Publishing the live page from this repo

Do this only when the owner asks, for example: "從 GitHub 更新 Campo dei Fiori 頁面" or "publish the atlas from the repo".

1. Clone or pull the latest `main` of https://github.com/pdbl8951-glitch/Campo-dei-Fiori-dataflow (public; read access is enough to publish). Run `node check.mjs`. Stop and report if it fails.
2. Read the artifact's state with `get_artifact`:
   - slug: `56623c24-9cab-4744-9a33-6e13e679792b`
   - The result gives the live version, read mode and title.
3. Publish with `publish_files`:
   - `slug`: as above
   - `base_version`: the live version from step 2
   - `files`: `[{as: "index.html", path: <absolute path to this repo's index.html>}]`
   - `shared_live`: the read mode from step 2 (currently `public`)
   - `artifact_title`: the title from step 2 (currently `Campo dei Fiori`)
   - Leave out `title` and `icon`.
4. Report the new version and the last commit published, in one line.

If the publish is refused with a conflict, someone published from elsewhere. Read the artifact again and compare before overwriting.
