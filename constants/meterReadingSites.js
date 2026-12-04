// Fixed dropdown options for the Meter Reading public form's Site Name
// field — a site can appear more than once if it has multiple meters, each
// distinguished by its own meter-ID suffix. Only a starter list (from the
// user's existing Google Sheet); "Other" on the form covers anything not
// listed here yet until the full list is supplied.
const METER_READING_SITES = ["Central Park NP (N2904028553)", "Neoteric Reserve Hospitality NP (N2904028600)"];

module.exports = { METER_READING_SITES };
