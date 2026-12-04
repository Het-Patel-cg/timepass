/* ==========================================================================
   ClearGate — Beginner-Friendly Auth Script (auth.js)
   Controls login.html, signup.html, and logout.html.
   No imports, no frameworks, only simple Vanilla JavaScript.
   ========================================================================== */

/* Store which role card is currently picked */
var selectedRole = "agent";

/* Simple helper to get the ID prefix for each role */
function getStaffPrefix(roleId) {
  if (roleId === "billing") {
    return "BIL-";
  } else if (roleId === "teamlead") {
    return "TLD-";
  } else if (roleId === "engineer") {
    return "ENG-";
  } else {
    return "AGT-";
  }
}

/* Simple helper to show an error or success message box */
function showMessageBox(boxId, messageType, messageText) {
  var box = document.getElementById(boxId);
  if (!box) {
    return;
  }

  /* Clear old message */
  box.textContent = "";

  /* Create new message div */
  var alertDiv = document.createElement("div");
  alertDiv.className = "auth-alert auth-alert-" + messageType;
  alertDiv.textContent = messageText;

  box.appendChild(alertDiv);
}

/* Called when the user clicks one of the 4 role cards */
function selectAuthRole(roleId) {
  selectedRole = roleId;

  /* Update the visual active border on the 4 role buttons */
  var allRoles = ["agent", "billing", "teamlead", "engineer"];
  for (var i = 0; i < allRoles.length; i++) {
    var oneRole = allRoles[i];
    var cardButton = document.getElementById("auth-role-" + oneRole);
    if (cardButton) {
      if (oneRole === selectedRole) {
        cardButton.className = "role-choice-card is-selected";
      } else {
        cardButton.className = "role-choice-card";
      }
    }
  }

  var roleInfo = CLEARGATE_ROLES[roleId];

  /* If we are on the Login page, update email and preview text */
  var loginEmail = document.getElementById("login-email");
  var loginPreview = document.getElementById("login-scope-preview");
  if (loginEmail) {
    loginEmail.value = roleInfo.email;
  }
  if (loginPreview) {
    loginPreview.textContent = "";
    var boldLabel = document.createElement("strong");
    boldLabel.textContent = "Active Permission Preview: ";
    loginPreview.append(boldLabel, roleInfo.scopeSummary);
  }

  /* If we are on the Signup page, update suggested Staff ID and preview */
  var staffInput = document.getElementById("signup-staff-id");
  var signupPreview = document.getElementById("signup-scope-preview");
  if (staffInput) {
    staffInput.value = getStaffPrefix(roleId) + "512";
  }
  if (signupPreview) {
    signupPreview.textContent = "";
    var boldSignup = document.createElement("strong");
    boldSignup.textContent = "Assigned Policy Scope: ";
    signupPreview.append(boldSignup, roleInfo.scopeSummary);
  }
}

/* Turn an email like "alex.smith@company.com" into "Alex Smith" */
function makeNameFromEmail(emailText) {
  var parts = emailText.split("@");
  var firstPart = parts[0];
  var words = firstPart.split(".");
  var finalName = "";

  for (var i = 0; i < words.length; i++) {
    var word = words[i];
    if (word.length > 0) {
      var capitalWord = word.charAt(0).toUpperCase() + word.slice(1);
      if (finalName === "") {
        finalName = capitalWord;
      } else {
        finalName = finalName + " " + capitalWord;
      }
    }
  }
  return finalName;
}

/* Setup for login.html */
function setupLoginPage() {
  var form = document.getElementById("login-form");
  var passwordInput = document.getElementById("login-password");
  var toggleButton = document.getElementById("toggle-login-pass");

  /* Show or hide password when button is clicked */
  if (toggleButton && passwordInput) {
    toggleButton.addEventListener("click", function () {
      if (passwordInput.type === "password") {
        passwordInput.type = "text";
        toggleButton.innerText = "Hide";
      } else {
        passwordInput.type = "password";
        toggleButton.innerText = "Show";
      }
    });
  }

  /* Handle login form submit */
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var emailInput = document.getElementById("login-email");
      var emailValue = emailInput.value.trim();
      var passwordValue = passwordInput.value;

      if (emailValue === "" || emailValue.indexOf("@") === -1) {
        showMessageBox("login-feedback", "error", "Please enter a valid work email address.");
        return;
      }

      if (passwordValue.length < 4) {
        showMessageBox("login-feedback", "error", "Please enter a password with at least 4 characters.");
        return;
      }

      var roleInfo = CLEARGATE_ROLES[selectedRole];
      var userName = roleInfo.employeeName;

      if (emailValue.toLowerCase() !== roleInfo.email.toLowerCase()) {
        userName = makeNameFromEmail(emailValue);
      }

      showMessageBox(
        "login-feedback",
        "success",
        "Signed in as " + userName + " (" + roleInfo.roleTitle + "). Opening workspace..."
      );

      /* Go to index.html and pass the user name and role in the URL */
      var nextPage =
        "/index.html?role=" +
        encodeURIComponent(selectedRole) +
        "&name=" +
        encodeURIComponent(userName) +
        "&code=" +
        encodeURIComponent(roleInfo.employeeCode) +
        "&auth=login#workspace";

      setTimeout(function () {
        window.location.href = nextPage;
      }, 450);
    });
  }
}

/* Setup for signup.html */
function setupSignupPage() {
  var form = document.getElementById("signup-form");
  if (!form) {
    return;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var nameValue = document.getElementById("signup-name").value.trim();
    var staffValue = document.getElementById("signup-staff-id").value.trim().toUpperCase();
    var emailValue = document.getElementById("signup-email").value.trim();
    var passValue = document.getElementById("signup-password").value;
    var confirmValue = document.getElementById("signup-confirm").value;

    if (nameValue === "") {
      showMessageBox("signup-feedback", "error", "Please enter your full name.");
      return;
    }

    if (staffValue === "") {
      showMessageBox("signup-feedback", "error", "Please enter your Employee ID (for example: AGT-512).");
      return;
    }

    if (emailValue === "" || emailValue.indexOf("@") === -1) {
      showMessageBox("signup-feedback", "error", "Please enter a valid work email address.");
      return;
    }

    if (passValue.length < 6) {
      showMessageBox("signup-feedback", "error", "Password must be at least 6 characters long.");
      return;
    }

    if (passValue !== confirmValue) {
      showMessageBox("signup-feedback", "error", "Password and Confirm Password do not match.");
      return;
    }

    var roleInfo = CLEARGATE_ROLES[selectedRole];
    showMessageBox(
      "signup-feedback",
      "success",
      "Account created for " + nameValue + " (" + roleInfo.roleTitle + "). Opening workspace..."
    );

    var nextPage =
      "/index.html?role=" +
      encodeURIComponent(selectedRole) +
      "&name=" +
      encodeURIComponent(nameValue) +
      "&code=" +
      encodeURIComponent(staffValue) +
      "&auth=signup#workspace";

    setTimeout(function () {
      window.location.href = nextPage;
    }, 500);
  });
}

/* Setup for logout.html */
function setupLogoutPage() {
  var urlParams = new URLSearchParams(window.location.search);
  var roleId = urlParams.get("role");
  if (!roleId || !CLEARGATE_ROLES[roleId]) {
    roleId = "agent";
  }

  var roleInfo = CLEARGATE_ROLES[roleId];
  var userName = urlParams.get("name") || roleInfo.employeeName;
  var userCode = urlParams.get("code") || roleInfo.employeeCode;
  var viewedCount = urlParams.get("viewed") || "1";
  var deniedCount = urlParams.get("denied") || "0";

  var nameElement = document.getElementById("logout-user-name");
  var roleElement = document.getElementById("logout-user-role");
  var viewedElement = document.getElementById("logout-records-count");
  var deniedElement = document.getElementById("logout-denied-count");

  if (nameElement) {
    nameElement.textContent = userName + " (" + userCode + ")";
  }
  if (roleElement) {
    roleElement.textContent = roleInfo.roleTitle;
  }
  if (viewedElement) {
    if (viewedCount === "1") {
      viewedElement.textContent = "1 record";
    } else {
      viewedElement.textContent = viewedCount + " records";
    }
  }
  if (deniedElement) {
    if (deniedCount === "1") {
      deniedElement.textContent = "1 attempt";
    } else {
      deniedElement.textContent = deniedCount + " attempts";
    }
  }
}

/* Run the right setup function when the page finishes loading */
document.addEventListener("DOMContentLoaded", function () {
  if (document.getElementById("page-login")) {
    setupLoginPage();
  }
  if (document.getElementById("page-signup")) {
    setupSignupPage();
  }
  if (document.getElementById("page-logout")) {
    setupLogoutPage();
  }
});
