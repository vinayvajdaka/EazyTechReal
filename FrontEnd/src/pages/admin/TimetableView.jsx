  const dayLabels = {
    mon: "Monday",
    tue: "Tuesday",
    wed: "Wednesday",
    thu: "Thursday",
    fri: "Friday",
    sat: "Saturday",
  };



  const TimetableView = ({ days = [], teacherMap = {} }) => {
    return (
      <div className="timetable-view">
        {days.map((day) => (
          <div key={day.day} className="tt-day-card">
            {/* HEADER */}
            <div className="tt-day-header">
              <h3>{dayLabels[day.day]}</h3>
              <span className="tt-count">
                {day.lectures?.length
                  ? `${day.lectures.length} lecture${day.lectures.length > 1 ? "s" : ""}`
                  : "No lectures"}
              </span>
            </div>

            {/* BODY */}
            {day.lectures.length === 0 ? (
              <div className="tt-empty">No lectures scheduled</div>
            ) : (
              <div className="tt-table">
                {/* TABLE HEAD */}
                <div className="tt-row tt-head">
                  <div>Time</div>
                  <div>Subject</div>
                  <div>Teacher</div>
                </div>

                {/* ROWS */}
                {day.lectures.map((lec, i) => {
                  const subjectName =
                    typeof lec.subject_id === "object"
                      ? lec.subject_id.name
                      : "—";

                  let teacherName = "Not assigned";

                  if (lec.teacher_id) {
                    if (typeof lec.teacher_id === "object") {
                      teacherName = `${lec.teacher_id.first_name} ${lec.teacher_id.last_name}`;
                    } else {
                      // 🔑 FINAL FIX
                      teacherName =
                        teacherMap[String(lec.teacher_id)] || "Not assigned";
                    }
                  }

                  return (
                    <div key={i} className="tt-row tt-lecture-row">
                      <div className="tt-time">
                        {lec.start_time} → {lec.end_time}
                      </div>

                      <div className="tt-subject">{subjectName}</div>

                      <div
                        className={`tt-teacher ${
                          teacherName === "Not assigned" ? "tt-warning" : ""
                        }`}
                      >
                        {teacherName}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  export default TimetableView;
