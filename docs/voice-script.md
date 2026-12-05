# Result voice scripts

The seven fixed Kannada scripts are in [texts.json](../src/voice/texts.json). They are copied from the existing UI translations and checked against them by tests. `paperwork_systemic` combines the paperwork headline and the systemic reason; the two `sch_` scripts use their corresponding scholarship action. No names, document details, case data or user-entered text are sent to generate clips. Kannada text and audio need native-speaker review.

| Clip ID | Result |
| --- | --- |
| `paperwork` | Paperwork headline with owner you, without system |
| `paperwork_systemic` | Paperwork headline with both you and system |
| `system` | System headline and system owner |
| `check` | Check-details headline and unknown owner |
| `unknown` | Written-reason headline and unknown owner |
| `sch_pending_institute` | Pending-institute stage and its matching action |
| `sch_success_no_credit` | Success-without-credit stage and `sch_action_success_no_credit` action |

There is no clip for other results, including the separate success-without-credit action used when seeding is confirmed. English uses the corresponding fixed English text only with an available local English system voice. Playback is initiated by the user and stops on navigation, language or result changes.

## Generating the optional local MP3s

Voice generation is a separate developer-run operation using ElevenLabs; the app itself does not call ElevenLabs. Set `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID` as environment variables, without a `VITE_` prefix, then run `npm run voice`. Never commit keys or paste them into source files. Existing files are skipped; `npm run voice -- --force` replaces them only after a valid MP3 response. Restart the development server and rebuild after adding clips. The build includes existing `public/audio/kn/<id>.mp3` files in the PWA precache. If a clip is absent, the Kannada Listen control is hidden for that result.

Generation requires a network connection and sends only the seven fixed Kannada texts to ElevenLabs. The app's normal playback uses local assets; no generation occurs automatically. The generator was not run as part of this change.
