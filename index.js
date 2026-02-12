const express = require("express");
const bodyParser = require("body-parser");
const xml2js = require("xml2js");
const { Client, GatewayIntentBits } = require("discord.js");

require("dotenv").config();

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;

const app = express();
app.use(bodyParser.text({ type: "*/*" }));

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});


client.once("clientReady", () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.login(DISCORD_TOKEN);

app.get("/", (req, res) => res.send("Bot is running"));

app.get("/youtube", (req, res) => {
  res.send(req.query["hub.challenge"]);
});

app.post("/youtube", async (req, res) => {
  const xml = req.body;

  xml2js.parseString(xml, async (err, result) => {
    try {
      if (err) return;

      const entry = result?.feed?.entry?.[0];
      if (!entry) return;

      const videoId = entry["yt:videoId"]?.[0];
      const title = entry.title?.[0] ?? "New Video";

      if (!videoId) return;

      const link = `https://www.youtube.com/watch?v=${videoId}`;

      const channel = await client.channels.fetch(CHANNEL_ID);
      await channel.send(`🎥 **New YouTube Video!**\n**${title}**\n${link}`);
    } catch (e) {
      console.log(e);
    }
  });

  res.sendStatus(200);
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});