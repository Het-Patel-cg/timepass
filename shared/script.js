/* ==========================================================================
   ClearGate — Beginner-Friendly Main Script (script.js)
   Controls index.html using simple Vanilla JavaScript.
   No imports, no frameworks, only basic DOM methods.
   ========================================================================== */

/* 1. Simple variables to store current app state */
var policyMatrix = copyDefaultPolicies();
var currentRoleId = "agent";
var activeUserName = CLEARGATE_ROLES.agent.employeeName;
var activeUserCode = CLEARGATE_ROLES.agent.employeeCode;
var currentCustomerId = CLEARGATE_CUSTOMERS[0].id;
var currentDomainId = "calls";
var searchText = "";

var viewedCustomers = [CLEARGATE_CUSTOMERS[0].id];
var restrictedHits = 0;
var warningActive = false;
var adminNotified = false;
var totalAuditEvents = 0;
var auditListenerOn = true;

/* --------------------------------------------------------------------------
   2. Small Beginner Helper Functions
   -------------------------------------------------------------------------- */

/* Make a fresh copy of the default permission table */
function copyDefaultPolicies() {
  return {
    agent: {
      calls: CLEARGATE_DEFAULT_MATRIX.agent.calls,
      locations: CLEARGATE_DEFAULT_MATRIX.agent.locations,
      bills: CLEARGATE_DEFAULT_MATRIX.agent.bills,
      ids: CLEARGATE_DEFAULT_MATRIX.agent.ids
    },
    billing: {
      calls: CLEARGATE_DEFAULT_MATRIX.billing.calls,
      locations: CLEARGATE_DEFAULT_MATRIX.billing.locations,
      bills: CLEARGATE_DEFAULT_MATRIX.billing.bills,
      ids: CLEARGATE_DEFAULT_MATRIX.billing.ids
    },
    teamlead: {
      calls: CLEARGATE_DEFAULT_MATRIX.teamlead.calls,
      locations: CLEARGATE_DEFAULT_MATRIX.teamlead.locations,
      bills: CLEARGATE_DEFAULT_MATRIX.teamlead.bills,
      ids: CLEARGATE_DEFAULT_MATRIX.teamlead.ids
    },
    engineer: {
      calls: CLEARGATE_DEFAULT_MATRIX.engineer.calls,
      locations: CLEARGATE_DEFAULT_MATRIX.engineer.locations,
      bills: CLEARGATE_DEFAULT_MATRIX.engineer.bills,
      ids: CLEARGATE_DEFAULT_MATRIX.engineer.ids
    }
  };
}

/* Add a leading zero to single-digit numbers (example: 9 -> "09") */
function addZero(number) {
  if (number < 10) {
    return "0" + number;
  }
  return "" + number;
}

/* Get current time as HH:MM:SS */
function getClockTime() {
  var now = new Date();
  var hours = addZero(now.getHours());
  var minutes = addZero(now.getMinutes());
  var seconds = addZero(now.getSeconds());
  return hours + ":" + minutes + ":" + seconds;
}

/* Find one customer object by its ID */
function findCustomerById(customerId) {
  for (var i = 0; i < CLEARGATE_CUSTOMERS.length; i++) {
    if (CLEARGATE_CUSTOMERS[i].id === customerId) {
      return CLEARGATE_CUSTOMERS[i];
    }
  }
  return CLEARGATE_CUSTOMERS[0];
}

/* Turn "full", "limited", "restricted" into capitalized display words */
function getLevelWord(level) {
  if (level === "full") {
    return "Full";
  } else if (level === "limited") {
    return "Limited";
  } else {
    return "Restricted";
  }
}

/* Helper to quickly create an HTML element with class and text */
function makeElement(tagName, className, text) {
  var el = document.createElement(tagName);
  if (className) {
    el.className = className;
  }
  if (text !== undefined) {
    el.textContent = text;
  }
  return el;
}

/* Helper to create one small key/value info card */
function makeDetailCard(labelText, valueText) {
  var card = makeElement("div", "detail-card");
  var labelEl = makeElement("p", "detail-key", labelText);
  var valueEl = makeElement("p", "detail-val", valueText);
  card.append(labelEl, valueEl);
  return card;
}

/* --------------------------------------------------------------------------
   3. Sign Out Function (Opens logout.html with Session Info)
   -------------------------------------------------------------------------- */
function signOutCurrentSession() {
  var logoutUrl =
    "/auth/logout.html?role=" +
    encodeURIComponent(currentRoleId) +
    "&name=" +
    encodeURIComponent(activeUserName) +
    "&code=" +
    encodeURIComponent(activeUserCode) +
    "&viewed=" +
    encodeURIComponent("" + viewedCustomers.length) +
    "&denied=" +
    encodeURIComponent("" + restrictedHits);

  window.location.href = logoutUrl;
}

/* --------------------------------------------------------------------------
   4. Live Audit Log Functions
   -------------------------------------------------------------------------- */
function addAuditMessage(type, text) {
  var logList = document.getElementById("audit-log-list");
  var countLabel = document.getElementById("audit-count-meta");
  if (!logList) {
    return;
  }

  totalAuditEvents = totalAuditEvents + 1;

  var listItem = makeElement("li", "audit-entry audit-entry-" + type);
  var topRow = makeElement("div", "audit-entry-top");
  var actorText = makeElement("span", "", activeUserCode + " (" + currentRoleId.toUpperCase() + ")");
  var timeText = makeElement("span", "", getClockTime());
  topRow.append(actorText, timeText);

  var messageParagraph = makeElement("p", "audit-entry-msg", text);
  listItem.append(topRow, messageParagraph);

  /* Put newest log message at the top */
  logList.prepend(listItem);

  if (countLabel) {
    if (totalAuditEvents === 1) {
      countLabel.textContent = "1 event";
    } else {
      countLabel.textContent = totalAuditEvents + " events";
    }
  }
}

function clearAuditLog() {
  var logList = document.getElementById("audit-log-list");
  var countLabel = document.getElementById("audit-count-meta");
  if (logList) {
    logList.textContent = "";
  }
  totalAuditEvents = 0;
  if (countLabel) {
    countLabel.textContent = "0 events";
  }
  addAuditMessage("allow", "Audit log cleared.");
}

/* Watch clicks on the audio player inside the workspace */
function handleWorkspaceClick(event) {
  if (event.target && event.target.tagName === "AUDIO") {
    addAuditMessage("allow", "Audio player clicked for customer " + currentCustomerId + ".");
  }
}

/* Pause or resume the audit click listener (uses removeEventListener & addEventListener) */
function toggleAuditListener() {
  var grid = document.getElementById("dashboard-grid");
  var toggleBtn = document.getElementById("btn-toggle-audit");
  var statusText = document.getElementById("audit-listener-status");
  if (!grid || !toggleBtn || !statusText) {
    return;
  }

  if (auditListenerOn === true) {
    grid.removeEventListener("click", handleWorkspaceClick);
    auditListenerOn = false;
    toggleBtn.innerText = "Resume Audit Listener";
    statusText.innerText = "Audit Listener: Paused (removed with removeEventListener)";
    addAuditMessage("warn", "Audit click listener paused.");
  } else {
    grid.addEventListener("click", handleWorkspaceClick);
    auditListenerOn = true;
    toggleBtn.innerText = "Pause Audit Listener";
    statusText.innerText = "Audit Listener: Active (monitoring clicks & policy checks)";
    addAuditMessage("allow", "Audit click listener resumed.");
  }
}

/* --------------------------------------------------------------------------
   5. Session Counter & Unusual Access Activity Warning
   -------------------------------------------------------------------------- */
function updateSessionBar() {
  var roleInfo = CLEARGATE_ROLES[currentRoleId];

  var nameEl = document.getElementById("session-employee-name");
  var codeEl = document.getElementById("session-employee-code");
  var deptEl = document.getElementById("session-department");
  var accessEl = document.getElementById("session-access-count");
  var deniedEl = document.getElementById("session-denied-count");

  if (nameEl) {
    nameEl.textContent = activeUserName;
  }
  if (codeEl) {
    codeEl.textContent = "ID: " + activeUserCode;
  }
  if (deptEl) {
    deptEl.textContent = roleInfo.department;
  }
  if (accessEl) {
    accessEl.textContent = "Records viewed: " + viewedCustomers.length + " / " + roleInfo.normalLimit;
  }
  if (deniedEl) {
    deniedEl.textContent = "Restricted hits: " + restrictedHits;
  }
}

/* Show the dark Unusual Access Activity warning card */
function showAnomalyWarningCard(summaryText) {
  var host = document.getElementById("anomaly-banner-host");
  if (!host) {
    return;
  }

  host.textContent = "";
  if (warningActive === false) {
    return;
  }

  var roleInfo = CLEARGATE_ROLES[currentRoleId];
  var banner = makeElement("section", "anomaly-banner");
  banner.setAttribute("role", "alert");

  /* Top row with red triangle icon, title, and Warning badge */
  var headerRow = makeElement("div", "anomaly-header-row");
  var titleGroup = makeElement("div", "anomaly-title-group");
  var iconSpan = makeElement("span", "warn-triangle-glyph", "\u26A0\uFE0E");
  var heading = makeElement("h3", "anomaly-title", "Unusual Access Activity");
  titleGroup.append(iconSpan, heading);

  var warningTag = makeElement("span", "anomaly-warning-tag", "Warning");
  headerRow.append(titleGroup, warningTag);

  /* Body text matching the reference screenshot */
  var subTitle = makeElement("p", "anomaly-subheading", "Activity detected");
  var mainText = makeElement(
    "p",
    "anomaly-detail",
    "An employee has accessed an unusually large number of customer records outside their normal work requirements."
  );
  var detailsLine = makeElement("p", "anomaly-meta-line", summaryText);

  var actionLine = makeElement("p", "anomaly-action-note");
  var actionBold = makeElement("strong", "", "Recommended action: ");
  actionLine.append(actionBold, "Record the activity and notify an authorized administrator for review.");

  /* Buttons at the bottom of the warning card */
  var buttonRow = makeElement("div", "anomaly-buttons");

  var notifyBtn = makeElement("button", "btn btn-danger", "Notify Security Administrator");
  notifyBtn.type = "button";
  if (adminNotified === true) {
    notifyBtn.innerText = "Administrator Notified";
    notifyBtn.disabled = true;
  }
  notifyBtn.addEventListener("click", function () {
    adminNotified = true;
    notifyBtn.innerText = "Administrator Notified";
    notifyBtn.disabled = true;
    addAuditMessage("warn", "Administrator notified about " + activeUserName + " (" + roleInfo.roleTitle + ").");
  });

  var resetBtn = makeElement("button", "btn btn-dark-secondary", "Dismiss & Reset");
  resetBtn.type = "button";
  resetBtn.addEventListener("click", function () {
    resetSessionActivity();
  });

  buttonRow.append(notifyBtn, resetBtn);
  banner.append(headerRow, subTitle, mainText, detailsLine, actionLine, buttonRow);
  host.prepend(banner);
}

/* Check if the employee opened too many records or hit too many restricted tabs */
function checkUnusualActivity(customText) {
  var roleInfo = CLEARGATE_ROLES[currentRoleId];
  var tooManyRecords = viewedCustomers.length > roleInfo.normalLimit;
  var tooManyDenials = restrictedHits >= 3;

  if (tooManyRecords || tooManyDenials || customText !== "") {
    var summary = customText;
    if (summary === "") {
      summary =
        "Actor: " +
        activeUserName +
        " (" +
        activeUserCode +
        ", " +
        roleInfo.roleTitle +
        ") · Accounts opened: " +
        viewedCustomers.length +
        " / " +
        roleInfo.normalLimit +
        " · Restricted hits: " +
        restrictedHits;
    }

    if (warningActive === false) {
      warningActive = true;
      addAuditMessage("warn", "UNUSUAL ACCESS WARNING — " + summary);
    }
    showAnomalyWarningCard(summary);
  }
}

/* Demo button: pretend an employee opened all customer accounts and restricted files */
function simulateBulkAccess() {
  var roleInfo = CLEARGATE_ROLES[currentRoleId];
  viewedCustomers = [];
  for (var i = 0; i < CLEARGATE_CUSTOMERS.length; i++) {
    viewedCustomers.push(CLEARGATE_CUSTOMERS[i].id);
  }

  restrictedHits = restrictedHits + 4;
  adminNotified = false;
  warningActive = false;

  updateSessionBar();

  var message =
    "Actor: " +
    activeUserName +
    " (" +
    activeUserCode +
    ", " +
    roleInfo.roleTitle +
    ") · Bulk lookup across all " +
    CLEARGATE_CUSTOMERS.length +
    " customer accounts · " +
    restrictedHits +
    " restricted attempts";

  checkUnusualActivity(message);

  var workspaceBox = document.getElementById("workspace");
  if (workspaceBox) {
    workspaceBox.scrollIntoView({ behavior: "smooth" });
  }
}

/* Reset counters and hide warning banner */
function resetSessionActivity() {
  viewedCustomers = [currentCustomerId];
  restrictedHits = 0;
  warningActive = false;
  adminNotified = false;

  var host = document.getElementById("anomaly-banner-host");
  if (host) {
    host.textContent = "";
  }
  updateSessionBar();
  addAuditMessage("allow", "Session counters and anomaly warnings reset.");
}

/* --------------------------------------------------------------------------
   6. Role Switching, Customer List & Record Display
   -------------------------------------------------------------------------- */
function switchRole(roleId, customName, customCode, skipAuditLog) {
  if (!CLEARGATE_ROLES[roleId]) {
    return;
  }

  currentRoleId = roleId;
  if (customName) {
    activeUserName = customName;
  } else {
    activeUserName = CLEARGATE_ROLES[roleId].employeeName;
  }

  if (customCode) {
    activeUserCode = customCode;
  } else {
    activeUserCode = CLEARGATE_ROLES[roleId].employeeCode;
  }

  viewedCustomers = [currentCustomerId];
  restrictedHits = 0;
  warningActive = false;
  adminNotified = false;

  var warningHost = document.getElementById("anomaly-banner-host");
  if (warningHost) {
    warningHost.textContent = "";
  }

  /* Highlight the selected role button */
  var roleList = ["agent", "billing", "teamlead", "engineer"];
  for (var i = 0; i < roleList.length; i++) {
    var key = roleList[i];
    var btn = document.getElementById("role-btn-" + key);
    if (btn) {
      if (key === currentRoleId) {
        btn.className = "role-btn is-active";
      } else {
        btn.className = "role-btn";
      }
    }
  }

  var workspaceBox = document.getElementById("workspace");
  if (workspaceBox) {
    workspaceBox.className = "workspace-section " + CLEARGATE_ROLES[currentRoleId].themeClass;
  }

  var roleTitleLabel = document.getElementById("viewport-role-label");
  if (roleTitleLabel) {
    roleTitleLabel.textContent = CLEARGATE_ROLES[currentRoleId].roleTitle;
  }

  updateSessionBar();
  updateDomainTabs();
  showSelectedRecord();

  if (!skipAuditLog) {
    addAuditMessage("allow", "Switched role to " + activeUserName + " (" + CLEARGATE_ROLES[currentRoleId].roleTitle + ").");
  }
}

/* Used by footer buttons to jump up and switch role */
function jumpToRole(roleId) {
  switchRole(roleId);
  var workspaceBox = document.getElementById("workspace");
  if (workspaceBox) {
    workspaceBox.scrollIntoView({ behavior: "smooth" });
  }
}

/* Helper to bind a click event to one customer button */
function attachCustomerClick(buttonElement, customerId) {
  buttonElement.addEventListener("click", function () {
    selectCustomer(customerId);
  });
}

/* Draw the list of customers in the left sidebar */
function showCustomerList() {
  var listBox = document.getElementById("customer-list");
  var countBox = document.getElementById("customer-count-meta");
  if (!listBox) {
    return;
  }

  listBox.textContent = "";
  var query = searchText.trim().toLowerCase();
  var foundCount = 0;

  for (var i = 0; i < CLEARGATE_CUSTOMERS.length; i++) {
    var customer = CLEARGATE_CUSTOMERS[i];
    var nameMatch = customer.name.toLowerCase().indexOf(query) !== -1;
    var idMatch = customer.id.toLowerCase().indexOf(query) !== -1;
    var cityMatch = customer.city.toLowerCase().indexOf(query) !== -1;
    var regionMatch = customer.region.toLowerCase().indexOf(query) !== -1;

    if (query === "" || nameMatch || idMatch || cityMatch || regionMatch) {
      foundCount = foundCount + 1;

      var buttonClass = "customer-item-btn";
      if (customer.id === currentCustomerId) {
        buttonClass = "customer-item-btn is-selected";
      }

      var itemBtn = makeElement("button", buttonClass);
      itemBtn.type = "button";

      var nameSpan = makeElement("span", "customer-item-name", customer.name);
      var metaSpan = makeElement("span", "customer-item-meta mono-text", customer.id + " · " + customer.city + " · " + customer.tier);
      itemBtn.append(nameSpan, metaSpan);

      attachCustomerClick(itemBtn, customer.id);
      listBox.appendChild(itemBtn);
    }
  }

  if (foundCount === 0) {
    var emptyText = makeElement("p", "empty-state-note", "No customer accounts match \"" + searchText + "\".");
    listBox.appendChild(emptyText);
  }

  if (countBox) {
    if (foundCount === 1) {
      countBox.textContent = "1 account";
    } else {
      countBox.textContent = foundCount + " accounts";
    }
  }
}

/* Select a customer from the left list */
function selectCustomer(customerId) {
  currentCustomerId = customerId;

  /* Add to viewed list if not already counted */
  if (viewedCustomers.indexOf(customerId) === -1) {
    viewedCustomers.push(customerId);
  }

  var customer = findCustomerById(customerId);
  var nameHeading = document.getElementById("selected-customer-name");
  var metaHeading = document.getElementById("selected-customer-meta");

  if (nameHeading) {
    nameHeading.textContent = customer.name;
  }
  if (metaHeading) {
    metaHeading.textContent = customer.id + " · Tier: " + customer.tier + " · Assigned Team: " + customer.team;
  }

  showCustomerList();
  updateSessionBar();
  showSelectedRecord();
  addAuditMessage("allow", "Opened customer profile " + customer.id + " (" + customer.name + ").");
  checkUnusualActivity("");
}

/* Update the 4 tab buttons (Calls, Locations, Bills, IDs) */
function updateDomainTabs() {
  var domains = ["calls", "locations", "bills", "ids"];
  for (var i = 0; i < domains.length; i++) {
    var domainKey = domains[i];
    var accessLevel = policyMatrix[currentRoleId][domainKey];
    var tabBtn = document.getElementById("tab-btn-" + domainKey);
    var levelSpan = document.getElementById("tab-level-" + domainKey);

    if (tabBtn) {
      if (domainKey === currentDomainId) {
        tabBtn.className = "domain-tab is-active";
        tabBtn.setAttribute("aria-selected", "true");
      } else {
        tabBtn.className = "domain-tab";
        tabBtn.setAttribute("aria-selected", "false");
      }
    }

    if (levelSpan) {
      levelSpan.textContent = getLevelWord(accessLevel);
      levelSpan.className = "tab-level level-" + accessLevel;
    }
  }
}

/* Switch between Calls, Locations, Bills, and ID Documents tabs */
function selectDomain(domainId) {
  if (!CLEARGATE_DOMAINS[domainId]) {
    return;
  }

  currentDomainId = domainId;
  updateDomainTabs();

  var level = policyMatrix[currentRoleId][domainId];
  var customer = findCustomerById(currentCustomerId);
  var domainInfo = CLEARGATE_DOMAINS[domainId];

  if (level === "restricted") {
    restrictedHits = restrictedHits + 1;
    updateSessionBar();
    addAuditMessage("deny", "DENIED " + domainInfo.label + " for " + customer.id + " (" + domainInfo.policyCode + ").");
    checkUnusualActivity("");
  } else {
    addAuditMessage("allow", "Viewed " + domainInfo.label + " (" + getLevelWord(level) + ") for " + customer.id + ".");
  }

  showSelectedRecord();
}

/* Display either the allowed data OR the dark Access Restricted card */
function showSelectedRecord() {
  var stage = document.getElementById("record-stage");
  var audioPanel = document.getElementById("call-audio-panel");
  var audioLabel = document.getElementById("audio-meta-label");
  if (!stage) {
    return;
  }

  stage.textContent = "";

  var roleInfo = CLEARGATE_ROLES[currentRoleId];
  var customer = findCustomerById(currentCustomerId);
  var domainInfo = CLEARGATE_DOMAINS[currentDomainId];
  var level = policyMatrix[currentRoleId][currentDomainId];

  /* Show HTML5 audio player only when Calls has Full access */
  if (audioPanel) {
    if (currentDomainId === "calls" && level === "full") {
      audioPanel.hidden = false;
      if (audioLabel && customer.calls.length > 0) {
        audioLabel.textContent = "Ticket #" + customer.calls[0].ticket + " · Customer " + customer.name + " · Accessible to " + roleInfo.roleTitle;
      }
    } else {
      audioPanel.hidden = true;
    }
  }

  /* If restricted, show the explained Access Restricted warning card */
  if (level === "restricted") {
    showRestrictedCard(stage, roleInfo, customer, domainInfo);
    return;
  }

  /* Show access scope bar */
  var scopeBar = makeElement("div", "stage-scope-bar");
  var scopeLeft = makeElement("span", "", "Access Scope: " + getLevelWord(level) + " — " + domainInfo.label);
  var scopeRight = makeElement("span", "mono-text", "Policy: " + domainInfo.policyCode);
  scopeBar.append(scopeLeft, scopeRight);
  stage.appendChild(scopeBar);

  if (currentDomainId === "calls") {
    showCallsContent(stage, customer, level, roleInfo);
  } else if (currentDomainId === "locations") {
    showLocationsContent(stage, customer, level, roleInfo);
  } else if (currentDomainId === "bills") {
    showBillsContent(stage, customer, level, roleInfo);
  } else if (currentDomainId === "ids") {
    showIdsContent(stage, customer, level, roleInfo);
  }
}

/* Build the dark Access Restricted explanation card */
function showRestrictedCard(stage, roleInfo, customer, domainInfo) {
  var card = makeElement("article", "restricted-card");
  card.setAttribute("role", "alert");

  var headerRow = makeElement("div", "restricted-header-row");
  var titleGroup = makeElement("div", "restricted-title-group");
  var lockIcon = makeElement("span", "lock-icon-glyph");
  var heading = makeElement("h4", "restricted-heading", "Access Restricted");
  titleGroup.append(lockIcon, heading);

  var policyTag = makeElement("span", "restricted-policy-tag", domainInfo.policyCode);
  headerRow.append(titleGroup, policyTag);

  var titleText = makeElement("p", "restricted-title", "You don't have permission to view " + domainInfo.recordNoun + ".");
  var reasonText = makeElement(
    "p",
    "restricted-reason",
    "Reason: Your assigned role is " + roleInfo.roleTitle + ". " + domainInfo.label + " information is restricted to " + domainInfo.authorizedRoles + "."
  );

  var actionRow = makeElement("div", "restricted-actions");
  var reviewBtn = makeElement("button", "btn btn-dark-secondary", "Request Temporary Access Review");
  reviewBtn.type = "button";

  var statusNote = makeElement("span", "escalation-feedback", "");
  reviewBtn.addEventListener("click", function () {
    reviewBtn.disabled = true;
    reviewBtn.innerText = "Review Request Logged";
    statusNote.textContent = "Logged for supervisor approval (" + getClockTime() + ").";
    addAuditMessage("warn", "Temporary access review requested by " + activeUserCode + " for " + domainInfo.label + " on " + customer.id + ".");
  });

  actionRow.append(reviewBtn, statusNote);
  card.append(headerRow, titleText, reasonText, actionRow);
  stage.appendChild(card);
}

/* Show Customer Calls table */
function showCallsContent(stage, customer, level, roleInfo) {
  if (level === "limited") {
    var grid = makeElement("div", "detail-list");
    grid.append(
      makeDetailCard("Total Logged Calls", customer.calls.length + " recent interactions"),
      makeDetailCard("Assigned Support Team", customer.team),
      makeDetailCard("Latest Ticket Reference", customer.calls[0].ticket),
      makeDetailCard("Call Audio & Transcripts", "Hidden for Limited Scope")
    );
    stage.appendChild(grid);

    var note = makeElement(
      "p",
      "detail-redacted-note",
      "Why transcripts and audio are hidden: Your current policy level is Limited. Full call conversations are reserved for Support Agents and Team Leads."
    );
    stage.appendChild(note);
    return;
  }

  var tableBox = makeElement("div", "table-scroll");
  var table = makeElement("table", "data-table");

  var thead = document.createElement("thead");
  var headRow = document.createElement("tr");
  var cols = ["Ticket", "Date & Time", "Handled By", "Conversation Summary", "Duration"];
  for (var c = 0; c < cols.length; c++) {
    var thClass = "";
    if (c === 4) {
      thClass = "num-cell";
    }
    headRow.appendChild(makeElement("th", thClass, cols[c]));
  }
  thead.appendChild(headRow);
  table.appendChild(thead);

  var tbody = document.createElement("tbody");
  for (var i = 0; i < customer.calls.length; i++) {
    var call = customer.calls[i];
    var row = document.createElement("tr");
    row.append(
      makeElement("td", "mono-text", call.ticket),
      makeElement("td", "mono-text", call.date),
      makeElement("td", "", call.agent),
      makeElement("td", "", call.summary),
      makeElement("td", "num-cell", call.duration)
    );
    tbody.appendChild(row);
  }
  table.appendChild(tbody);
  tableBox.appendChild(table);
  stage.appendChild(tableBox);

  if (roleInfo.id === "teamlead") {
    var qaNote = makeElement(
      "p",
      "detail-redacted-note",
      "Team Lead Supervision View: Showing full team call records for " + customer.team + "."
    );
    stage.appendChild(qaNote);
  }
}

/* Show Customer Locations details */
function showLocationsContent(stage, customer, level, roleInfo) {
  var grid = makeElement("div", "detail-list");
  grid.append(
    makeDetailCard("Service Region", customer.region),
    makeDetailCard("City & Metro Area", customer.city)
  );

  if (level === "full") {
    grid.append(
      makeDetailCard("Street Address & Postal Code", customer.street),
      makeDetailCard("Infrastructure Routing Node", customer.routingNode)
    );
    stage.appendChild(grid);
  } else {
    var hiddenCard = makeElement("div", "detail-card");
    var keyEl = makeElement("p", "detail-key", "Street Address & Postal Code");
    var valEl = makeElement("p", "detail-val");
    var strikeText = makeElement("del", "", "Exact street address hidden");
    valEl.append(strikeText, " (Masked)");
    hiddenCard.append(keyEl, valEl);

    var extraCard;
    if (roleInfo.id === "engineer") {
      extraCard = makeDetailCard("Infrastructure Routing Node", customer.routingNode);
    } else {
      extraCard = makeDetailCard("Assigned Operations Team", customer.team);
    }

    grid.append(hiddenCard, extraCard);
    stage.appendChild(grid);

    var note = makeElement(
      "p",
      "detail-redacted-note",
      "Why street address is hidden: Your role (" + roleInfo.roleTitle + ") has Limited location access. City and region are shown without exposing exact street addresses."
    );
    stage.appendChild(note);
  }
}

/* Show Customer Bills & Invoices */
function showBillsContent(stage, customer, level, roleInfo) {
  if (level === "limited") {
    var grid = makeElement("div", "detail-list");
    grid.append(
      makeDetailCard("Account Billing Standing", customer.bills.standing),
      makeDetailCard("Recorded Invoices", customer.bills.invoices.length + " recent billing cycles"),
      makeDetailCard("Payment Instrument", "Masked — Billing Staff Only"),
      makeDetailCard("Line-Item Breakdown", "Hidden for " + roleInfo.roleTitle)
    );
    stage.appendChild(grid);

    var note = makeElement(
      "p",
      "detail-redacted-note",
      "Why invoice totals and payment cards are hidden: Team Leads see high-level account standing, while detailed financial records remain restricted to Billing Specialists."
    );
    stage.appendChild(note);
    return;
  }

  var summaryGrid = makeElement("div", "detail-list");
  summaryGrid.append(
    makeDetailCard("Account Standing", customer.bills.standing),
    makeDetailCard("Payment Method", customer.bills.paymentMethod),
    makeDetailCard("Current Balance Due", customer.bills.balance),
    makeDetailCard("Billing Region", customer.region)
  );
  stage.appendChild(summaryGrid);

  var tableBox = makeElement("div", "table-scroll table-spaced");
  var table = makeElement("table", "data-table");

  var thead = document.createElement("thead");
  var headRow = document.createElement("tr");
  var cols = ["Invoice #", "Issue Date", "Description", "Status", "Amount"];
  for (var c = 0; c < cols.length; c++) {
    var thClass = "";
    if (c === 4) {
      thClass = "num-cell";
    }
    headRow.appendChild(makeElement("th", thClass, cols[c]));
  }
  thead.appendChild(headRow);
  table.appendChild(thead);

  var tbody = document.createElement("tbody");
  for (var i = 0; i < customer.bills.invoices.length; i++) {
    var inv = customer.bills.invoices[i];
    var row = document.createElement("tr");
    row.append(
      makeElement("td", "mono-text", inv.number),
      makeElement("td", "mono-text", inv.date),
      makeElement("td", "", inv.item),
      makeElement("td", "", inv.status),
      makeElement("td", "num-cell", inv.amount)
    );
    tbody.appendChild(row);
  }
  table.appendChild(tbody);
  tableBox.appendChild(table);
  stage.appendChild(tableBox);
}

/* Show Customer ID Documents */
function showIdsContent(stage, customer, level, roleInfo) {
  var refNumber = customer.idDoc.maskedRef;
  if (level === "full") {
    refNumber = customer.idDoc.fullRef;
  }

  var grid = makeElement("div", "detail-list");
  grid.append(
    makeDetailCard("KYC Verification Status", customer.idDoc.status),
    makeDetailCard("Document Category", customer.idDoc.docType),
    makeDetailCard("Verified On", customer.idDoc.verifiedDate),
    makeDetailCard("Reference Number", refNumber)
  );
  stage.appendChild(grid);

  if (level === "limited") {
    var note = makeElement(
      "p",
      "detail-redacted-note",
      "Why full document numbers are masked: " + roleInfo.roleTitle + " access is limited to verification confirmation and masked last-4 references under Policy POL-KYC-09."
    );
    stage.appendChild(note);
  }
}

/* --------------------------------------------------------------------------
   7. Administrator Permission Matrix
   -------------------------------------------------------------------------- */
function updateMatrixButtons() {
  var roles = ["agent", "billing", "teamlead", "engineer"];
  var domains = ["calls", "locations", "bills", "ids"];

  for (var r = 0; r < roles.length; r++) {
    for (var d = 0; d < domains.length; d++) {
      var roleKey = roles[r];
      var domainKey = domains[d];
      var level = policyMatrix[roleKey][domainKey];
      var btn = document.getElementById("mat-" + roleKey + "-" + domainKey);
      if (btn) {
        btn.innerText = getLevelWord(level);
        btn.className = "matrix-cell-btn matrix-cell-" + level;
      }
    }
  }
}

function cyclePermission(roleId, domainId) {
  var current = policyMatrix[roleId][domainId];
  var nextLevel = "restricted";

  if (current === "restricted") {
    nextLevel = "limited";
  } else if (current === "limited") {
    nextLevel = "full";
  } else {
    nextLevel = "restricted";
  }

  policyMatrix[roleId][domainId] = nextLevel;
  updateMatrixButtons();
  updateDomainTabs();
  showSelectedRecord();
  addAuditMessage(
    "warn",
    "Admin updated policy: " + CLEARGATE_ROLES[roleId].roleTitle + " -> " + CLEARGATE_DOMAINS[domainId].label + " is now " + getLevelWord(nextLevel) + "."
  );
}

function resetDefaultPolicies() {
  policyMatrix = copyDefaultPolicies();
  updateMatrixButtons();
  updateDomainTabs();
  showSelectedRecord();
  addAuditMessage("allow", "Administrator restored default RBAC permission matrix.");
}

/* --------------------------------------------------------------------------
   8. FAQ Accordion & Contact Form
   -------------------------------------------------------------------------- */
function bindFaqItem(itemNumber) {
  var button = document.getElementById("faq-btn-" + itemNumber);
  var panel = document.getElementById("faq-panel-" + itemNumber);
  var icon = document.getElementById("faq-icon-" + itemNumber);

  if (!button || !panel || !icon) {
    return;
  }

  button.addEventListener("click", function () {
    var isOpen = button.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      button.setAttribute("aria-expanded", "false");
      panel.hidden = true;
      icon.textContent = "+";
    } else {
      button.setAttribute("aria-expanded", "true");
      panel.hidden = false;
      icon.textContent = "−";
    }
  });
}

function setupFaqAccordion() {
  for (var i = 1; i <= 6; i++) {
    bindFaqItem(i);
  }
}

function setupContactForm() {
  var form = document.getElementById("contact-form");
  var feedbackBox = document.getElementById("contact-feedback");
  if (!form || !feedbackBox) {
    return;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    feedbackBox.textContent = "";

    var nameValue = document.getElementById("contact-name").value.trim();
    var emailValue = document.getElementById("contact-email").value.trim();
    var focusValue = document.getElementById("contact-role-focus").value;
    var messageValue = document.getElementById("contact-message").value.trim();

    if (nameValue === "" || emailValue === "" || emailValue.indexOf("@") === -1 || messageValue === "") {
      var errorDiv = makeElement(
        "div",
        "feedback-box feedback-error",
        "Please fill in your full name, a valid email address, and your project message."
      );
      feedbackBox.appendChild(errorDiv);
      return;
    }

    var successDiv = makeElement("div", "feedback-box feedback-success");
    var boldTitle = makeElement("strong", "", "Inquiry recorded (Front-End Demo): ");
    successDiv.append(
      boldTitle,
      "Thank you, " + nameValue + ". Your inquiry about \"" + focusValue + "\" has been logged locally."
    );
    feedbackBox.appendChild(successDiv);
    form.reset();
  });
}

/* --------------------------------------------------------------------------
   9. Start Everything When the HTML Page Loads
   -------------------------------------------------------------------------- */
function startClearGate() {
  setupFaqAccordion();
  setupContactForm();

  /* Only run live RBAC workspace setup if we are on index.html */
  var workspaceBox = document.querySelector("#workspace");
  if (!workspaceBox) {
    return;
  }

  /* Live customer search box */
  var searchBox = document.getElementById("customer-search");
  if (searchBox) {
    searchBox.addEventListener("input", function () {
      searchText = searchBox.value;
      showCustomerList();
    });
  }

  /* Live audit click listener & pause button */
  var grid = document.getElementById("dashboard-grid");
  if (grid) {
    grid.addEventListener("click", handleWorkspaceClick);
  }

  var toggleAuditBtn = document.getElementById("btn-toggle-audit");
  if (toggleAuditBtn) {
    toggleAuditBtn.addEventListener("click", toggleAuditListener);
  }

  showCustomerList();
  updateMatrixButtons();

  /* Check if the user came from login.html or signup.html with a role in the URL */
  var urlParams = new URLSearchParams(window.location.search);
  var urlRole = urlParams.get("role");
  var urlName = urlParams.get("name");
  var urlCode = urlParams.get("code");
  var urlAuth = urlParams.get("auth");

  if (urlRole && CLEARGATE_ROLES[urlRole]) {
    var chosenName = urlName || CLEARGATE_ROLES[urlRole].employeeName;
    var chosenCode = urlCode || CLEARGATE_ROLES[urlRole].employeeCode;
    switchRole(urlRole, chosenName, chosenCode, true);

    if (urlAuth === "signup") {
      addAuditMessage("allow", "New employee registered & signed in: " + activeUserName + " (" + CLEARGATE_ROLES[currentRoleId].roleTitle + ").");
    } else {
      addAuditMessage("allow", "Signed in via Login page: " + activeUserName + " (" + CLEARGATE_ROLES[currentRoleId].roleTitle + ").");
    }
  } else {
    workspaceBox.className = "workspace-section " + CLEARGATE_ROLES[currentRoleId].themeClass;
    updateSessionBar();
    updateDomainTabs();
    showSelectedRecord();
    addAuditMessage("allow", "ClearGate ready. Signed in as " + activeUserName + " (" + CLEARGATE_ROLES[currentRoleId].roleTitle + ").");
  }
}

document.addEventListener("DOMContentLoaded", startClearGate);
