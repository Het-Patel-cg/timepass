/* ==========================================================================
   ClearGate — Beginner-Friendly Sample Data (data.js)
   Simple JavaScript objects and arrays. No imports, no libraries.
   ========================================================================== */

/* 1. List of the 4 employee roles */
var CLEARGATE_ROLES = {
  agent: {
    id: "agent",
    employeeName: "Maya Lin",
    employeeCode: "AGT-204",
    email: "maya.lin@cleargate.demo",
    roleTitle: "Customer Support Agent",
    department: "Support Desk",
    scopeSummary: "Full Calls · Limited Locations · Bills & IDs Restricted",
    themeClass: "role-theme-agent",
    normalLimit: 5
  },
  billing: {
    id: "billing",
    employeeName: "David Okafor",
    employeeCode: "BIL-118",
    email: "david.okafor@cleargate.demo",
    roleTitle: "Billing Specialist",
    department: "Revenue & Accounts",
    scopeSummary: "Full Bills · Limited Locations & IDs · Calls Restricted",
    themeClass: "role-theme-billing",
    normalLimit: 5
  },
  teamlead: {
    id: "teamlead",
    employeeName: "Priya Nair",
    employeeCode: "TLD-042",
    email: "priya.nair@cleargate.demo",
    roleTitle: "Support Team Lead",
    department: "Support Operations",
    scopeSummary: "Team Calls · Limited Locations & Bills · IDs Restricted",
    themeClass: "role-theme-teamlead",
    normalLimit: 5
  },
  engineer: {
    id: "engineer",
    employeeName: "Lucas Vance",
    employeeCode: "ENG-309",
    email: "lucas.vance@cleargate.demo",
    roleTitle: "Systems Engineer",
    department: "Platform Infrastructure",
    scopeSummary: "Regional Routing Only · Calls, Bills & IDs Restricted",
    themeClass: "role-theme-engineer",
    normalLimit: 5
  }
};

/* 2. Information about the 4 customer data categories */
var CLEARGATE_DOMAINS = {
  calls: {
    id: "calls",
    label: "Customer Calls",
    recordNoun: "customer call records",
    policyCode: "POL-VOX-01",
    authorizedRoles: "authorized support agents and team leads"
  },
  locations: {
    id: "locations",
    label: "Customer Locations",
    recordNoun: "customer location records",
    policyCode: "POL-GEO-04",
    authorizedRoles: "authorized regional operations personnel"
  },
  bills: {
    id: "bills",
    label: "Bills & Invoices",
    recordNoun: "customer billing records",
    policyCode: "POL-FIN-02",
    authorizedRoles: "authorized billing personnel"
  },
  ids: {
    id: "ids",
    label: "ID Documents",
    recordNoun: "customer identity documents",
    policyCode: "POL-KYC-09",
    authorizedRoles: "authorized billing and identity verification personnel"
  }
};

/* 3. Default permissions for each role (full, limited, or restricted) */
var CLEARGATE_DEFAULT_MATRIX = {
  agent: {
    calls: "full",
    locations: "limited",
    bills: "restricted",
    ids: "restricted"
  },
  billing: {
    calls: "restricted",
    locations: "limited",
    bills: "full",
    ids: "limited"
  },
  teamlead: {
    calls: "full",
    locations: "limited",
    bills: "limited",
    ids: "restricted"
  },
  engineer: {
    calls: "restricted",
    locations: "limited",
    bills: "restricted",
    ids: "restricted"
  }
};

/* 4. Sample customer records stored in one shared array */
var CLEARGATE_CUSTOMERS = [
  {
    id: "CUS-4812",
    name: "Elena Rostova",
    tier: "Enterprise",
    team: "Support Alpha",
    region: "North America (US-East)",
    city: "Boston, MA",
    street: "442 Beacon Street, Suite 7B, 02115",
    routingNode: "edge-us-east-04",
    calls: [
      {
        ticket: "CALL-8821",
        date: "2026-11-29 14:12",
        duration: "04:38",
        agent: "Maya Lin",
        summary: "Confirmed service region failover configuration and ticket closure."
      },
      {
        ticket: "CALL-8744",
        date: "2026-11-18 09:45",
        duration: "07:15",
        agent: "Priya Nair",
        summary: "Escalated SLA response question; resolved with zero downtime."
      }
    ],
    bills: {
      standing: "Current — Paid on Time",
      paymentMethod: "Corporate Visa ending in 4921",
      balance: "$0.00",
      invoices: [
        { number: "INV-2026-1108", date: "2026-11-01", item: "Enterprise Seat License (40 users)", status: "Paid", amount: "$3,200.00" },
        { number: "INV-2026-1002", date: "2026-10-01", item: "Enterprise Seat License (40 users)", status: "Paid", amount: "$3,200.00" }
      ]
    },
    idDoc: {
      status: "Verified (KYC Level 2)",
      docType: "Corporate Officer Passport",
      maskedRef: "PASS-••••-8821",
      fullRef: "PASS-US-4902-8821",
      verifiedDate: "2026-04-14"
    }
  },
  {
    id: "CUS-4839",
    name: "Marcus Vance",
    tier: "Growth",
    team: "Support Alpha",
    region: "Europe (EU-West)",
    city: "Dublin, IE",
    street: "18 Merrion Square North, D02",
    routingNode: "edge-eu-west-02",
    calls: [
      {
        ticket: "CALL-8850",
        date: "2026-12-01 11:04",
        duration: "03:22",
        agent: "Maya Lin",
        summary: "Assisted with multi-factor device re-enrollment."
      },
      {
        ticket: "CALL-8691",
        date: "2026-11-09 16:30",
        duration: "05:49",
        agent: "Maya Lin",
        summary: "Answered onboarding questions on team seat quotas."
      }
    ],
    bills: {
      standing: "Pending Current Cycle",
      paymentMethod: "SEPA Direct Debit ending in 7304",
      balance: "$890.00",
      invoices: [
        { number: "INV-2026-1142", date: "2026-12-01", item: "Growth Plan + Audit Retention", status: "Due Dec 15", amount: "$890.00" },
        { number: "INV-2026-1040", date: "2026-11-01", item: "Growth Plan + Audit Retention", status: "Paid", amount: "$890.00" }
      ]
    },
    idDoc: {
      status: "Verified (KYC Level 2)",
      docType: "National Identity Card",
      maskedRef: "NID-••••-3190",
      fullRef: "NID-IE-7720-3190",
      verifiedDate: "2026-06-22"
    }
  },
  {
    id: "CUS-4904",
    name: "Sora Takahashi",
    tier: "Enterprise",
    team: "Support Beta",
    region: "Asia-Pacific (AP-East)",
    city: "Tokyo, JP",
    street: "2-11-4 Marunouchi, Chiyoda-ku 100-0005",
    routingNode: "edge-ap-east-01",
    calls: [
      {
        ticket: "CALL-8892",
        date: "2026-12-02 08:19",
        duration: "06:11",
        agent: "Maya Lin",
        summary: "Reviewed regional data residency confirmation for Q4 audit."
      }
    ],
    bills: {
      standing: "Current — Paid on Time",
      paymentMethod: "Wire Settlement Acct ending in 1188",
      balance: "$0.00",
      invoices: [
        { number: "INV-2026-1155", date: "2026-11-15", item: "Enterprise Global Governance Suite", status: "Paid", amount: "$5,400.00" },
        { number: "INV-2026-1055", date: "2026-10-15", item: "Enterprise Global Governance Suite", status: "Paid", amount: "$5,400.00" }
      ]
    },
    idDoc: {
      status: "Verified (KYC Level 3)",
      docType: "Authorized Signatory Passport",
      maskedRef: "PASS-••••-6402",
      fullRef: "PASS-JP-8831-6402",
      verifiedDate: "2026-02-09"
    }
  },
  {
    id: "CUS-4927",
    name: "Amara Mensah",
    tier: "Enterprise",
    team: "Support Alpha",
    region: "Europe (UK-London)",
    city: "London, UK",
    street: "90 Bishopsgate, Floor 12, EC2N 4AG",
    routingNode: "edge-uk-lon-03",
    calls: [
      {
        ticket: "CALL-8904",
        date: "2026-12-02 15:40",
        duration: "08:04",
        agent: "Priya Nair",
        summary: "Team lead QA review for enterprise support migration."
      },
      {
        ticket: "CALL-8790",
        date: "2026-11-21 10:15",
        duration: "04:05",
        agent: "Maya Lin",
        summary: "Guided customer admin through export format documentation."
      }
    ],
    bills: {
      standing: "Current — Paid on Time",
      paymentMethod: "Corporate Mastercard ending in 5509",
      balance: "$0.00",
      invoices: [
        { number: "INV-2026-1160", date: "2026-11-20", item: "Enterprise Compliance Tier", status: "Paid", amount: "$4,150.00" }
      ]
    },
    idDoc: {
      status: "Verified (KYC Level 2)",
      docType: "UK Driving Licence",
      maskedRef: "DL-••••-9045",
      fullRef: "DL-UK-6102-9045",
      verifiedDate: "2026-08-03"
    }
  },
  {
    id: "CUS-4951",
    name: "Henrik Lindqvist",
    tier: "Standard",
    team: "Support Beta",
    region: "Europe (EU-North)",
    city: "Stockholm, SE",
    street: "Kungsgatan 44, 111 35",
    routingNode: "edge-eu-north-01",
    calls: [
      {
        ticket: "CALL-8911",
        date: "2026-12-03 09:05",
        duration: "02:54",
        agent: "Maya Lin",
        summary: "Resolved password reset inquiry after caller identity check."
      }
    ],
    bills: {
      standing: "Overdue — 7 Days",
      paymentMethod: "Invoice Billing Net-30",
      balance: "$420.00",
      invoices: [
        { number: "INV-2026-1099", date: "2026-10-26", item: "Standard Team Workspace", status: "Overdue", amount: "$420.00" },
        { number: "INV-2026-0998", date: "2026-09-26", item: "Standard Team Workspace", status: "Paid", amount: "$420.00" }
      ]
    },
    idDoc: {
      status: "Pending Annual Renewal",
      docType: "National ID Card",
      maskedRef: "NID-••••-1277",
      fullRef: "NID-SE-5418-1277",
      verifiedDate: "2025-12-11"
    }
  },
  {
    id: "CUS-4988",
    name: "Nadia Al-Mansoor",
    tier: "Enterprise",
    team: "Support Alpha",
    region: "Middle East (ME-Central)",
    city: "Dubai, AE",
    street: "Gate Village Building 8, DIFC",
    routingNode: "edge-me-cen-02",
    calls: [
      {
        ticket: "CALL-8930",
        date: "2026-12-03 13:22",
        duration: "05:18",
        agent: "Maya Lin",
        summary: "Confirmed regional compliance report schedule for Q1."
      }
    ],
    bills: {
      standing: "Current — Paid on Time",
      paymentMethod: "Corporate Amex ending in 3014",
      balance: "$0.00",
      invoices: [
        { number: "INV-2026-1181", date: "2026-12-01", item: "Enterprise Multi-Region License", status: "Paid", amount: "$6,100.00" }
      ]
    },
    idDoc: {
      status: "Verified (KYC Level 3)",
      docType: "Emirates Corporate ID",
      maskedRef: "EID-••••-7741",
      fullRef: "EID-AE-9903-7741",
      verifiedDate: "2026-05-19"
    }
  }
];
