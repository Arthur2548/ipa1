// api/voices.js
const { PollyClient, DescribeVoicesCommand } = require("@aws-sdk/client-polly");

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
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  try {
    const client = pollyClient();
    const cmd = new DescribeVoicesCommand({ Engine: "standard" });
    const data = await client.send(cmd);
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.status(200).json({ voices: data.Voices || [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch voices", detail: err.message });
  }
};