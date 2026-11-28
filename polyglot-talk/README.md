# Parlo: speak French & Russian

An original speaking-first language app. Static site plus one Netlify Function.

## What's inside
- Lessons for French and Russian (greetings, café, directions, about me), edit them in `public/data.js`
- Learn: tap to hear phrases at normal or slow speed (browser text-to-speech)
- Speak: repeat-after-me with a pronunciation score and the words you missed
- Dialogue: role-play a conversation, the tutor speaks and you answer out loud
- Quiz: listening and translation questions, progress saved in the browser
- Talk: free conversation with an AI tutor that replies out loud and corrects you (needs the function)

## Deploy
1. Push this folder to GitHub, then in Netlify choose **Add new site → Import from Git**. The build settings come from `netlify.toml`.
   Or with the CLI: `npm i -g netlify-cli && netlify deploy --prod`.
2. For the AI tutor: **Site configuration → Environment variables**, add `ANTHROPIC_API_KEY`, then redeploy.
   Optional: `ANTHROPIC_MODEL` to pick a different model.
3. Open the site over https (Netlify does this by default) so the microphone works.

Dragging only the `public` folder onto Netlify Drop gives you everything except the AI tutor.

## Notes
- Speech recognition works in Chrome, Edge and Safari. Firefox can't listen, but lessons, audio and typing in Talk still work.
- Audio quality depends on the voices installed on the device.
- The tutor function is public. Before sharing the link widely, add rate limiting or a spending cap on your API key.
- To add a language, add an entry in `public/data.js` (with its speech code, e.g. `es-ES`) and a tutor in `netlify/functions/tutor.js`.
