// api/read-ipa.js
const { PollyClient, SynthesizeSpeechCommand } = require("@aws-sdk/client-polly");

function pollyClient() {
  return new PollyClient({
    region: process.env.AWS_REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });
}

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  try {
    const { ipa, voice = "Salli", sampleRate = "16000" } = req.body || {};
    if (!ipa || typeof ipa !== "string") {
      res.status(400).json({ error: "Field 'ipa' (string) is required" });
      return;
    }

    // create SSML using IPA phoneme
    const ssml = `<phoneme alphabet='ipa' ph='${ipa.replace(/\//g, "")}'></phoneme>`;

    const client = pollyClient();
    const cmd = new SynthesizeSpeechCommand({
      Engine: "standard",
      OutputFormat: "mp3",
      SampleRate: String(sampleRate),
      Text: ssml,
      TextType: "ssml",
      VoiceId: voice
    });

    const data = await client.send(cmd);
    const audio = Buffer.from(await data.AudioStream.transformToByteArray());

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", audio.length);
    res.setHeader("Cache-Control", "no-store");
    res.status(200).send(audio);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Synthesis failed", detail: err.message });
  }
};