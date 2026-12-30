# ClipMint

Create short, captioned clips in the browser. File processing and transcription take place on the visitor’s device. The public site requires no password or desktop helper.

## Deploy on Render

1. Upload all 11 extracted files to the top level of your GitHub repository.
2. In the [Render Dashboard](https://dashboard.render.com/), select **New → Static Site**, connect your GitHub repository, and select the default branch.
3. Use `python3 build.py` as the build command and `dist` as the publish directory. Leave the root directory blank. Select **Deploy Static Site**.
4. Open the assigned address and select **Try the sample video**. Verify that the export has audio and captions.

You can also use the provided render.yaml through **New → Blueprint** instead of manual setup. Only use one method.

The lightweight source package keeps the editable app code in GitHub. At build time, the Python standard library downloads the sample media, fonts, libraries, model and notices from the [original ClipMint site](https://clipmint-studio-sm.gallantcoconut128.chatgpt.site/). Keep those assets available for future builds. Each asset must match assets.json before the build can succeed. Once deployed, the resulting site serves its own copy of every dependency. It does not require the original host to process videos.

## Use the studio

Choose a local video, or use a YouTube link in desktop Chrome or Edge and share the playing tab with tab audio enabled. Only clip authorized footage. Tab capture happens in real time. Choose fast mode to transcribe just the selected clips. The first caption run loads around 62 MiB. Save downloads from My clips before leaving.

## Development

Run `python3 build.py`, then `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`. Visit http://localhost:8000/ in a current browser. Review THIRD_PARTY.md for notices.
