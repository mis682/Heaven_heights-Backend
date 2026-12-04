const PERMISSION_MODULES = [
  { key: "attendance", label: "Attendance" },
  { key: "payroll", label: "Payroll" },
  { key: "patrol", label: "Security Patrol" },
  { key: "maintenanceStaffInOut", label: "Maintenance Staff In/Out" },
  { key: "vehicleManagement", label: "Vehicle Management" },
  { key: "keyHandover", label: "Key Handover" },
  { key: "maintenanceAudit", label: "Maintenance Audit" },
  { key: "mis", label: "MIS" },
  { key: "meterReading", label: "Meter Reading" },
  { key: "nightGuard", label: "Night Guard" },
  { key: "fireMockDrill", label: "Fire Mock Drill" },
  { key: "gcHousekeeping", label: "Garden City Housekeeping" },
  { key: "gcClub", label: "Garden City Club" },
  { key: "reserveClub", label: "Neoteric Reserve Club" },
  { key: "regalGardenClub", label: "Regal Garden Club" },
  { key: "oneBusinessCenter", label: "One Business Center" },
  { key: "naturePark", label: "Nature Park" },
  { key: "regalGarden", label: "Regal Garden" },
  { key: "edenGarden", label: "Eden Garden" },
  { key: "neoMeridian", label: "Neo Meridian" },
  { key: "milestone", label: "Milestone" },
  { key: "school", label: "School" },
  { key: "sampleApartment", label: "Sample Apartment" },
  { key: "weeklyUpdate", label: "Weekly Update Other Projects" },
  { key: "hydePark", label: "Hyde Park" },
  { key: "silverEstateOffice", label: "Silver Estate Office" },
  { key: "headOffice", label: "Head Office" },
  { key: "pmRegalGarden", label: "Regal Garden" },
  { key: "pmEdenGarden", label: "Eden Garden" },
  { key: "pmGardenCity", label: "Garden City" },
  { key: "maintenanceUniform", label: "Maintenance Uniform" },
  { key: "maintenanceStaff", label: "Maintenance Staff" },
  { key: "guards", label: "Guard Master Data" },
  { key: "projects", label: "Projects" },
  { key: "siteLocations", label: "Site Locations" },
  { key: "media", label: "Media" },
  { key: "users", label: "User Management" },
];

function emptyPermissions() {
  const perms = {};
  for (const m of PERMISSION_MODULES) perms[m.key] = { view: false, edit: false, delete: false };
  return perms;
}

function sanitizePermissions(input = {}) {
  const result = {};
  for (const m of PERMISSION_MODULES) {
    const entry = input[m.key] || {};
    result[m.key] = { view: !!entry.view, edit: !!entry.edit, delete: !!entry.delete };
  }
  return result;
}

module.exports = { PERMISSION_MODULES, emptyPermissions, sanitizePermissions };
