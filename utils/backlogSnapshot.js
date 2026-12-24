// Shared by GET /api/media/backlog and the MCP `backlog_count` tool, so
// both read exactly the same live snapshot.
async function getBacklogSnapshot() {
  const isCloudinaryUrl = (url) => Boolean(url) && url.includes("res.cloudinary.com");
  const PatrolSubmission = require("../models/PatrolSubmission");
  const NightGuardSubmission = require("../models/NightGuardSubmission");
  const AttendanceScan = require("../models/AttendanceScan");
  const FireMockDrill = require("../models/FireMockDrill");
  const GCHousekeepingSubmission = require("../models/GCHousekeepingSubmission");
  const GCClubSubmission = require("../models/GCClubSubmission");
  const ReserveClubSubmission = require("../models/ReserveClubSubmission");
  const RegalGardenClubSubmission = require("../models/RegalGardenClubSubmission");
  const OneBusinessCenterSubmission = require("../models/OneBusinessCenterSubmission");
  const NatureParkSubmission = require("../models/NatureParkSubmission");
  const MaintenanceUniformSubmission = require("../models/MaintenanceUniformSubmission");
  const RegalGardenSubmission = require("../models/RegalGardenSubmission");
  const EdenGardenSubmission = require("../models/EdenGardenSubmission");
  const NeoMeridianSubmission = require("../models/NeoMeridianSubmission");
  const MilestoneSubmission = require("../models/MilestoneSubmission");
  const SchoolSubmission = require("../models/SchoolSubmission");
  const SampleApartmentSubmission = require("../models/SampleApartmentSubmission");
  const WeeklyUpdateSubmission = require("../models/WeeklyUpdateSubmission");
  const HydeParkSubmission = require("../models/HydeParkSubmission");
  const HeadOfficeSubmission = require("../models/HeadOfficeSubmission");
  const PmRegalGardenSubmission = require("../models/PmRegalGardenSubmission");
  const PmEdenGardenSubmission = require("../models/PmEdenGardenSubmission");
  const PmGardenCitySubmission = require("../models/PmGardenCitySubmission");

  const countArrayField = async (Model) => {
    const docs = await Model.find({ "photos.photoUrl": { $regex: "res\\.cloudinary\\.com" } })
      .select("photos.photoUrl")
      .lean();
    return docs.reduce((sum, d) => sum + d.photos.filter((p) => isCloudinaryUrl(p.photoUrl)).length, 0);
  };
  const countSingleField = (Model, field) => Model.countDocuments({ [field]: { $regex: "res\\.cloudinary\\.com" } });

  const [
    patrol,
    nightGuard,
    attendance,
    fireMockDrillDocs,
    gcHousekeeping,
    gcClub,
    reserveClub,
    regalGardenClub,
    oneBusinessCenter,
    naturePark,
    maintenanceUniform,
    regalGarden,
    edenGarden,
    neoMeridian,
    milestone,
    school,
    sampleApartment,
    weeklyUpdate,
    hydePark,
    headOffice,
    pmRegalGarden,
    pmEdenGarden,
    pmGardenCity,
  ] = await Promise.all([
    countArrayField(PatrolSubmission),
    countSingleField(NightGuardSubmission, "guardPhotoUrl"),
    countSingleField(AttendanceScan, "photo"),
    FireMockDrill.find({
      $or: [
        { panelPhoto: { $regex: "res\\.cloudinary\\.com" } },
        { reportAttachment: { $regex: "res\\.cloudinary\\.com" } },
        { checklistAttachments: { $regex: "res\\.cloudinary\\.com" } },
      ],
    })
      .select("panelPhoto reportAttachment checklistAttachments")
      .lean(),
    countArrayField(GCHousekeepingSubmission),
    countArrayField(GCClubSubmission),
    countArrayField(ReserveClubSubmission),
    countArrayField(RegalGardenClubSubmission),
    countArrayField(OneBusinessCenterSubmission),
    countArrayField(NatureParkSubmission),
    countSingleField(MaintenanceUniformSubmission, "photoUrl"),
    countArrayField(RegalGardenSubmission),
    countArrayField(EdenGardenSubmission),
    countArrayField(NeoMeridianSubmission),
    countArrayField(MilestoneSubmission),
    countArrayField(SchoolSubmission),
    countArrayField(SampleApartmentSubmission),
    countArrayField(WeeklyUpdateSubmission),
    countArrayField(HydeParkSubmission),
    countArrayField(HeadOfficeSubmission),
    countArrayField(PmRegalGardenSubmission),
    countArrayField(PmEdenGardenSubmission),
    countArrayField(PmGardenCitySubmission),
  ]);

  const fireMockDrill = fireMockDrillDocs.reduce((sum, d) => {
    let n = 0;
    if (isCloudinaryUrl(d.panelPhoto)) n += 1;
    if (isCloudinaryUrl(d.reportAttachment)) n += 1;
    n += d.checklistAttachments.filter(isCloudinaryUrl).length;
    return sum + n;
  }, 0);

  const byModel = {
    patrol,
    nightGuard,
    attendance,
    fireMockDrill,
    gcHousekeeping,
    gcClub,
    reserveClub,
    regalGardenClub,
    oneBusinessCenter,
    naturePark,
    maintenanceUniform,
    regalGarden,
    edenGarden,
    neoMeridian,
    milestone,
    school,
    sampleApartment,
    weeklyUpdate,
    hydePark,
    headOffice,
    pmRegalGarden,
    pmEdenGarden,
    pmGardenCity,
  };
  const total = Object.values(byModel).reduce((a, b) => a + b, 0);
  return { total, byModel };
}

module.exports = { getBacklogSnapshot };
