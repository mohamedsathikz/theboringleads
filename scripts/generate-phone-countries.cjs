const fs = require("node:fs");
const path = require("node:path");
const countries = require("country-codes-list");
const timezones = require("countries-and-timezones");

const zoneOverrides = {
  BV: ["Europe/Oslo"],
  HM: ["Indian/Kerguelen"],
  US: ["America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles"],
  XK: ["Europe/Belgrade"]
};
const excludedCountryCodes = new Set(["AF", "IN", "PK", "LK", "BD", "NP", "KE", "NG", "ID", "PH", "TH", "MV", "MM"]);

const data = countries.all()
  .filter(country => country.countryCallingCode && !excludedCountryCodes.has(country.countryCode))
  .map(country => {
    const zones = zoneOverrides[country.countryCode]
      || (timezones.getCountry(country.countryCode) || {}).timezones;
    if (!zones || !zones.length) {
      throw new Error(`Missing timezone data for ${country.countryNameEn} (${country.countryCode})`);
    }

    return {
      countryCode: country.countryCode,
      countryName: country.countryNameEn,
      dialCode: `+${country.countryCallingCode}`,
      region: country.region,
      timezones: zones
    };
  })
  .sort((a, b) => a.countryName.localeCompare(b.countryName, "en"));

fs.writeFileSync(
  path.join(__dirname, "..", "src", "phoneCountries.json"),
  `${JSON.stringify(data)}\n`
);
