export const timelineStages = [
  "Submitted",
  "Under Review",
  "Evidence Verified",
  "Action Taken"
];

export const demoComplaints = [
  {
    id: "C-1029",
    category: "Fraud",
    description: "I lost money after a fake investment page asked for repeated transfers from my bank app.",
    urgency: "HIGH",
    status: "Under Review",
    createdAt: "2026-03-21T08:20:00.000Z",
    anonymous: false,
    summary: "Lost money due to fake investment page and repeated bank transfers.",
    evidence: []
  },
  {
    id: "C-1030",
    category: "Cyberbullying",
    description: "Ongoing abusive threats in private messages from unknown accounts.",
    urgency: "MEDIUM",
    status: "Evidence Verified",
    createdAt: "2026-03-23T13:45:00.000Z",
    anonymous: true,
    summary: "Repeated abusive threats from unknown social media accounts.",
    evidence: []
  },
  {
    id: "C-1031",
    category: "Hacking",
    description: "My email account was hacked and login recovery attempts were blocked.",
    urgency: "HIGH",
    status: "Action Taken",
    createdAt: "2026-03-25T16:12:00.000Z",
    anonymous: false,
    summary: "Email account hacked and user blocked from recovery.",
    evidence: []
  }
];
