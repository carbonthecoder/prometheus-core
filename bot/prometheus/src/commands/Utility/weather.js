import { SlashCommandBuilder } from 'discord.js';
import { cozyEmbed, errorEmbed } from '../../utils/embeds.js';
import { InteractionHelper } from '../../utils/interactionHelper.js';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

const WMO_CODES = {
  0: 'Clear Sky',
  1: 'Mainly Clear',
  2: 'Partly Cloudy',
  3: 'Overcast',
  45: 'Foggy',
  48: 'Rime Fog',
  51: 'Light Drizzle',
  53: 'Moderate Drizzle',
  55: 'Dense Drizzle',
  61: 'Slight Rain',
  63: 'Moderate Rain',
  65: 'Heavy Rain',
  71: 'Light Snow',
  73: 'Moderate Snow',
  75: 'Heavy Snow',
  80: 'Rain Showers',
  95: 'Thunderstorm'
};

async function fetchJson(url, timeoutMs = 2500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export default {
  data: new SlashCommandBuilder()
    .setName('weather')
    .setDescription('Get live weather for any city')
    .addStringOption((opt) =>
      opt.setName('city').setDescription("City name (e.g. 'London' or 'Tokyo')").setRequired(true)
    ),

  async execute(interaction) {
    await InteractionHelper.safeDefer(interaction);

    try {
      const city = interaction.options.getString('city', true).trim();
      const geoData = await fetchJson(`${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1`);

      if (!geoData?.results?.length) {
        return InteractionHelper.safeEditReply(interaction, {
          embeds: [errorEmbed('City Not Found', `No weather match found for "${city}".`)]
        });
      }

      const { latitude, longitude, name, country } = geoData.results[0];
      const wData = await fetchJson(
        `${WEATHER_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
      );

      const c = wData.current || {};
      const temp = c.temperature_2m != null ? `${Math.round(c.temperature_2m)}°C` : 'N/A';
      const hum = c.relative_humidity_2m != null ? `${c.relative_humidity_2m}%` : 'N/A';
      const wind = c.wind_speed_10m != null ? `${Math.round(c.wind_speed_10m)} km/h` : 'N/A';
      const cond = WMO_CODES[c.weather_code] || 'Clear';

      const embed = cozyEmbed({
        symbol: '◇',
        title: `${name}, ${country || ''}`.trim().replace(/,$/, ''),
        subtitle: cond,
        lines: [
          `**Temperature** ${temp}`,
          `**Humidity** ${hum}`,
          `**Wind** ${wind}`
        ],
        footer: 'Prometheus Weather · #0e0d0d',
        color: '#0e0d0d'
      });

      return InteractionHelper.safeEditReply(interaction, { embeds: [embed] });
    } catch (err) {
      return InteractionHelper.safeEditReply(interaction, {
        embeds: [errorEmbed('Weather Unavailable', err?.name === 'AbortError' ? 'Weather API timed out.' : err.message)]
      });
    }
  }
};
