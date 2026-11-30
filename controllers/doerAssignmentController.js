const DoerAssignment = require("../models/DoerAssignment");
const { DOER_ASSIGNMENT_DEFAULTS } = require("../constants/doerAssignmentDefaults");
const { MIS_MODULE_REGISTRY } = require("../constants/misModuleRegistry");

exports.meta = async (req, res) => {
  const modules = Object.entries(MIS_MODULE_REGISTRY).map(([key, c]) => ({ key, label: c.label }));
  res.json({ modules });
};

exports.list = async (req, res) => {
  const count = await DoerAssignment.countDocuments();
  if (count === 0) await DoerAssignment.insertMany(DOER_ASSIGNMENT_DEFAULTS);

  const assignments = await DoerAssignment.find({}).sort({ moduleKey: 1, scopeLabel: 1 });
  res.json(assignments);
};

exports.create = async (req, res) => {
  const { moduleKey, scopeKey, scopeLabel, doerName } = req.body;
  if (!moduleKey || !scopeLabel || !doerName) {
    return res.status(400).json({ message: "moduleKey, scopeLabel and doerName are required" });
  }
  const assignment = await DoerAssignment.create({ moduleKey, scopeKey: scopeKey || "", scopeLabel, doerName });
  res.status(201).json(assignment);
};

exports.update = async (req, res) => {
  const { id } = req.params;
  const { doerName, scopeLabel } = req.body;
  const update = {};
  if (doerName !== undefined) update.doerName = doerName;
  if (scopeLabel !== undefined) update.scopeLabel = scopeLabel;

  const assignment = await DoerAssignment.findByIdAndUpdate(id, update, { new: true, runValidators: true });
  if (!assignment) return res.status(404).json({ message: "Assignment not found" });
  res.json(assignment);
};

exports.remove = async (req, res) => {
  const assignment = await DoerAssignment.findByIdAndDelete(req.params.id);
  if (!assignment) return res.status(404).json({ message: "Assignment not found" });
  res.json({ message: "Deleted" });
};
