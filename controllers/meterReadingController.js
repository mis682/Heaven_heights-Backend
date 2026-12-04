const MeterReadingSubmission = require("../models/MeterReadingSubmission");
const { fileToUrl } = require("../middleware/upload");
const { METER_READING_SITES } = require("../constants/meterReadingSites");
const { METER_READING_AUTHORISED_PERSONS } = require("../constants/meterReadingAuthorisedPersons");

exports.meta = async (req, res) => {
  res.json({ sites: METER_READING_SITES, authorisedPersons: METER_READING_AUTHORISED_PERSONS });
};

exports.createSubmission = async (req, res) => {
  const { siteName, submittedBy, meterReading, md } = req.body;
  if (!siteName || !submittedBy || meterReading === undefined || meterReading === "") {
    return res.status(400).json({ message: "siteName, submittedBy and meterReading are required" });
  }

  const meterImage = req.files?.meterImage?.[0];
  if (!meterImage) return res.status(400).json({ message: "meterImage is required" });

  const submission = await MeterReadingSubmission.create({
    siteName,
    submittedBy,
    meterReading: Number(meterReading),
    md: md !== undefined && md !== "" ? Number(md) : null,
    meterImageUrl: fileToUrl(meterImage),
  });

  res.status(201).json(submission);
};
