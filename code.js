
////////////////////////////////////////////////////////
// ANTI-BUNK APPLICATION
// Student Bunk Monitoring System
// CODE.ORG APP LAB
////////////////////////////////////////////////////////


// ======================================================
// 1. DATE AND MONTH FUNCTIONS
// ======================================================

function getDateTime() {

  var d = new Date();

  var year = d.getFullYear();
  var month = d.getMonth() + 1;
  var day = d.getDate();

  if (month < 10) {
    month = "0" + month;
  }

  if (day < 10) {
    day = "0" + day;
  }

  return {
    date: year + "-" + month + "-" + day,
    month: year + "-" + month
  };

}


// CURRENT MONTH

function getCurrentMonth() {

  var d = new Date();

  var month = d.getMonth() + 1;

  if (month < 10) {
    month = "0" + month;
  }

  return d.getFullYear() + "-" + month;

}


// ======================================================
// 2. REPORT BUNKING - SAVE STUDENT DATA
// ======================================================

onEvent("submitBtn", "click", function() {

  var name = getText("nameInput");
  var admission = getText("admissionInput");
  var studentClass = getText("classInput");
  var section = getText("sectionInput");
  var location = getText("locationInput");

  // Check empty fields

  if (name == "" || admission == "" ||
      studentClass == "" || section == "" ||
      location == "") {

    setText("messageLabel",
      "Please fill all fields!");

    return;

  }

  // Generate automatic date and month

  var dt = getDateTime();

  // Prepare database record

  var newReport = {

    studentName: name,
    admissionNo: admission,
    studentClass: studentClass,
    section: section,
    location: location,
    reportDate: dt.date,
    reportMonth: dt.month

  };

  // Save in database

  createRecord("BunkReports", newReport,
    function(record) {

      setText("messageLabel",
        "Report submitted successfully!");

      // Clear text inputs

      setText("nameInput", "");
      setText("admissionInput", "");

    });

});


// ======================================================
// 3. NAVIGATION - MONTHLY DATA
// ======================================================

onEvent("monthlyBtn", "click", function() {

  setScreen("monthlyScreen");

  setText("totalReports",
    "Total Reports: 0");

  setText("totalStudents",
    "Students Reported: 0");

  setText("reportOutput",
    "Select month and year, then click View Report.");

});


// BACK FROM MONTHLY SCREEN

onEvent("backBtn", "click", function() {

  setScreen("reportScreen");

});


// ======================================================
// 4. MONTH CONVERSION
// ======================================================

function getMonthNumber(monthName) {

  var months = [
    "January", "February", "March",
    "April", "May", "June",
    "July", "August", "September",
    "October", "November", "December"
  ];

  var shortMonths = [
    "Jan", "Feb", "Mar",
    "Apr", "May", "Jun",
    "Jul", "Aug", "Sep",
    "Oct", "Nov", "Dec"
  ];

  for (var i = 0; i < 12; i++) {

    if (monthName == months[i] ||
        monthName == shortMonths[i]) {

      return i + 1;

    }

  }

  return 0;

}


// ======================================================
// 5. MONTHLY DATA REPORT
// ======================================================

onEvent("searchBtn", "click", function() {

  var selectedMonth = getText("monthInput");
  var selectedYear = getText("yearInput");

  var monthNumber = getMonthNumber(selectedMonth);

  if (monthNumber == 0 || selectedYear == "") {

    setText("reportOutput",
      "Please select a valid month and year.");

    return;

  }

  var month = monthNumber;

  if (month < 10) {
    month = "0" + month;
  }

  // Database format: YYYY-MM

  var selectedDate = selectedYear + "-" + month;

  setText("reportOutput",
    "Loading report for " + selectedDate);

  readRecords("BunkReports", {}, function(records) {

    var studentIds = [];
    var studentNames = [];
    var studentClasses = [];
    var studentSections = [];
    var counts = [];

    var totalReports = 0;

    // Filter by selected month

    for (var i = 0; i < records.length; i++) {

      var r = records[i];

      if (String(r.reportMonth).trim() == selectedDate) {

        totalReports++;

        var index = -1;

        for (var j = 0; j < studentIds.length; j++) {

          if (String(studentIds[j]) ==
              String(r.admissionNo)) {

            index = j;
            break;

          }

        }

        if (index == -1) {

          studentIds.push(r.admissionNo);
          studentNames.push(r.studentName);
          studentClasses.push(r.studentClass);
          studentSections.push(r.section);
          counts.push(1);

        } else {

          counts[index]++;

        }

      }

    }

    // Sort highest report count first

    for (var a = 0; a < counts.length; a++) {

      for (var b = a + 1; b < counts.length; b++) {

        if (counts[b] > counts[a]) {

          var temp = counts[a];
          counts[a] = counts[b];
          counts[b] = temp;

          var t1 = studentIds[a];
          studentIds[a] = studentIds[b];
          studentIds[b] = t1;

          var t2 = studentNames[a];
          studentNames[a] = studentNames[b];
          studentNames[b] = t2;

          var t3 = studentClasses[a];
          studentClasses[a] = studentClasses[b];
          studentClasses[b] = t3;

          var t4 = studentSections[a];
          studentSections[a] = studentSections[b];
          studentSections[b] = t4;

        }

      }

    }

    // Display statistics

    setText("totalReports",
      "Total Reports: " + totalReports);

    setText("totalStudents",
      "Students Reported: " + studentIds.length);

    var output = "";

    output += "ANTI-BUNK MONTHLY REPORT\n";
    output += "Month: " + selectedMonth +
      " " + selectedYear + "\n";

    output += "========================\n\n";

    if (totalReports == 0) {

      output += "No records found for this month.";

    } else {

      output += "STUDENT RANKING\n\n";

      for (var k = 0; k < studentIds.length; k++) {

        output += "RANK: " + (k + 1) + "\n";

        output += "Name: " +
          studentNames[k] + "\n";

        output += "Admission No: " +
          studentIds[k] + "\n";

        output += "Class: " +
          studentClasses[k] +
          studentSections[k] + "\n";

        output += "Total Reports: " +
          counts[k] + "\n";

        output += "------------------------\n";

      }

    }

    setText("reportOutput", output);

  });

});


// ======================================================
// 6. STUDENT PROFILE - OPEN SCREEN
// ======================================================

onEvent("studentDataBtn", "click", function() {

  setScreen("studentScreen");

  setText("studentInfo",
    "Loading student records...");

  setText("studentTotal", "Total Reports: 0");

  setText("studentMonthTotal", "This Month: 0");

  setText("studentWarning", "");

  setText("studentHistory", "");

  // Fetch all database records

  readRecords("BunkReports", {}, function(records) {

    var studentOptions = [];
    var studentIds = [];

    // Create unique student list

    for (var i = 0; i < records.length; i++) {

      var admission = String(records[i].admissionNo);
      var name = records[i].studentName;

      // Avoid duplicate students

      if (studentIds.indexOf(admission) == -1) {

        studentIds.push(admission);

        studentOptions.push(
          name + " - " + admission
        );

      }

    }

    // Populate dropdown

    if (studentOptions.length > 0) {

      setProperty(
        "studentSelect",
        "options",
        studentOptions
      );

      setText("studentInfo",
        "Select a student and click View Student Data.");

    } else {

      setText("studentInfo",
        "No student records found.");

    }

  });

});


// ======================================================
// 7. VIEW INDIVIDUAL STUDENT DATA
// ======================================================

onEvent("studentSearchBtn", "click", function() {

  var selectedStudent = getText("studentSelect");

  if (selectedStudent == "") {

    setText("studentInfo",
      "Please select a student.");

    return;

  }

  // Get admission number

  var parts = selectedStudent.split(" - ");

  var admission = parts[parts.length - 1];

  setText("studentHistory",
    "Loading student history...");

  readRecords("BunkReports", {}, function(records) {

    var total = 0;
    var monthTotal = 0;

    var studentName = "";
    var studentClass = "";
    var studentSection = "";

    var history = "";

    var currentMonth = getCurrentMonth();

    // Search selected student

    for (var i = 0; i < records.length; i++) {

      var r = records[i];

      if (String(r.admissionNo) == admission) {

        total++;

        studentName = r.studentName;
        studentClass = r.studentClass;
        studentSection = r.section;

        // Count current month incidents

        if (String(r.reportMonth).trim() == currentMonth) {

          monthTotal++;

        }

        // Incident history

        history += "Date: " + r.reportDate + "\n";

        history += "Location: " + r.location + "\n";

        history += "------------------------\n";

      }

    }

    // Student information

    setText("studentInfo",
      "Name: " + studentName +
      "\nAdmission No: " + admission +
      "\nClass: " + studentClass + studentSection);

    // Student statistics

    setText("studentTotal",
      "Total Reports: " + total);

    setText("studentMonthTotal",
      "This Month: " + monthTotal);


    // ==================================================
    // 8. AUTOMATIC WARNING SYSTEM
    // ==================================================

    var warning = "";

    if (total == 0) {

      warning = "NO REPORTS FOUND.";

    }

    else if (total <= 2) {

      warning = "NORMAL MONITORING\n" +
        "No repeated reports at present.";

    }

    else if (total <= 4) {

      warning = "ATTENTION REQUIRED\n" +
        "Repeated reports found. Please review the incidents.";

    }

    else {

      warning = "FOLLOW-UP RECOMMENDED\n" +
        "Multiple reports found. Please review the records " +
        "and discuss the circumstances with the student.";

    }

    setText("studentWarning", warning);


    // ==================================================
    // 9. DISPLAY INCIDENT HISTORY
    // ==================================================

    if (total == 0) {

      setText("studentHistory",
        "No incident history available.");

    } else {

      setText("studentHistory",
        "STUDENT INCIDENT HISTORY\n\n" + history);

    }

  });

});


// ======================================================
// 10. BACK FROM STUDENT PROFILE
// ======================================================

onEvent("backStudentBtn", "click", function() {

  setScreen("reportScreen");

});


// ======================================================
// 11. START APPLICATION
// ======================================================

setScreen("reportScreen");
