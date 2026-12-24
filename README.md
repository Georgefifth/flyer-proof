# Flyer Proof

Check a campus event caption against the flyer before posting. Someone reading only the text needs the right room and a way to request access.

## Try the example

Choose **Check caption**. Compare the room with the yellow poster. Apply the room change, try Undo, apply the room change again, then add the missing email. Copy the result into your editor and verify the event details with the organizer.

## Try a new image

Upload a clear English PNG or JPEG. Review the recognized text against the original, paste your draft and check it. The bundled example uses a prepared transcript. Uploaded images run through the English Tesseract LSTM on your device. The image and caption stay in browser memory. Refreshing clears your edits.

The comparison uses explicit text patterns. It can miss stylized lettering, unusual formats and information outside the supported fields. A matching value can refer to the wrong activity. Check all logistics manually, especially changes made after the flyer was printed. The tool cannot decide which version is current or certify accessibility.

## Run locally

Use current Node.js and npm.

```sh
npm ci
npm run dev
```

Run `npm test` for comparison tests and `npm run build` for a static site in `dist`. The npm lifecycle scripts copy OCR assets from installed packages. Serve from the site root.

## Credits

Created for AI for Humanity. The entrant selected the project direction. Codex and Qwen assisted with research, design, implementation, tests and review. The running application uses Tesseract.js, its recognition engine, English trained data, Vite, Lucide and Fontsource. Their respective licenses apply to dependencies. The example event is fictional.

[Princeton's poster example](https://digital.accessibility.princeton.edu/how/design/images-text) and [Rutgers' flyer guidance](https://radr.rutgers.edu/resource/flyer-accessibility) informed the workflow. The source and review layout draws on [Dropbox](https://mobbin.com/screens/65a4c267-6cce-4345-8a5e-daa45ce84c35) and individual editing decisions on [Evernote](https://mobbin.com/screens/66e55b6b-0b71-4adc-90a3-d1880383206f).

To reproduce the separate upload check, upload [this synthetic flyer](examples/open-house.png) and paste the following sample.

> Open House on February 21 at 12:30 PM in Room 290. Come early!

Compare the room and add the missing email. Check that the invitation to come early survives both changes.
