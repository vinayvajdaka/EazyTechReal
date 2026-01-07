const dayLabels = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
};

const TimetableView = ({ days }) => {
  return (
    <div className="timetable-view">
      {days.map((d) => (
        <div key={d.day} className="day-card">
          <h3>{dayLabels[d.day]}</h3>

          {d.lectures.length === 0 ? (
            <p className="no-data">No lectures</p>
          ) : (
            <table className="day-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Subject</th>
                  <th>Teacher</th>
                </tr>
              </thead>
              <tbody>
                {d.lectures.map((lec, i) => (
                  <tr key={i}>
                    <td>
                      {lec.start_time} – {lec.end_time}
                    </td>
                    <td>{lec.subject_id?.name || "-"}</td>
                    <td>
                      {lec.teacher_id?.first_name}{" "}
                      {lec.teacher_id?.last_name}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ))}
    </div>
  );
};

export default TimetableView;
