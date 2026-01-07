import { useEffect, useState, useContext } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { useLocation, useNavigate } from "react-router-dom";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/CreateUser.css";

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat"];

const CreateTimetable = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    createTimetable,
    updateTimetable,
    getSubjects,
    getAllUsers,
  } = useContext(AppContext);

  // EDIT MODE CHECK
  const editTimetable = location.state?.timetable || null;
  const batchId =
    location.state?.batchId || editTimetable?.batch_id;
  const standardId =
    location.state?.standardId ||
    editTimetable?.standard_id;

  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [days, setDays] = useState(
    editTimetable?.days ||
      DAYS.map((d) => ({ day: d, lectures: [] }))
  );

  /* ---------------- LOAD SUBJECTS & TEACHERS ---------------- */
  useEffect(() => {
    loadMeta();
  }, []);

  const loadMeta = async () => {
    // SUBJECTS (filtered by standard)
    const subRes = await getSubjects();
    if (subRes.success) {
      const filtered = subRes.subjects.filter((s) => {
        const sid =
          typeof s.standard_id === "object"
            ? s.standard_id._id
            : s.standard_id;
        return sid === standardId;
      });
      setSubjects(filtered);
    }

    // TEACHERS
    const userRes = await getAllUsers();
    if (userRes.success) {
      setTeachers(
        userRes.users.filter((u) => u.role === "teacher")
      );
    }
  };

  /* ---------------- ADD LECTURE ---------------- */
  const addLecture = (dayIndex) => {
    const updated = [...days];
    updated[dayIndex].lectures.push({
      subject_id: "",
      teacher_id: "",
      start_time: "",
      end_time: "",
    });
    setDays(updated);
  };

  /* ---------------- UPDATE LECTURE FIELD ---------------- */
  const updateLectureField = (
    dayIndex,
    lecIndex,
    field,
    value
  ) => {
    const updated = [...days];
    updated[dayIndex].lectures[lecIndex][field] = value;
    setDays(updated);
  };

  /* ---------------- REMOVE LECTURE ---------------- */
  const removeLecture = (dayIndex, lecIndex) => {
    const updated = [...days];
    updated[dayIndex].lectures.splice(lecIndex, 1);
    setDays(updated);
  };

  /* ---------------- SANITIZE DAYS (REMOVE EMPTY) ---------------- */
  const sanitizeDays = () => {
    return days.map((d) => ({
      day: d.day,
      lectures: d.lectures.filter(
        (l) =>
          l.subject_id &&
          l.teacher_id &&
          l.start_time &&
          l.end_time
      ),
    }));
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!batchId || !standardId) {
      toast.error("Batch or standard missing");
      return;
    }

    // 🔒 BLOCK PARTIAL LECTURES
    for (const d of days) {
      for (const l of d.lectures) {
        const filled =
          l.subject_id ||
          l.teacher_id ||
          l.start_time ||
          l.end_time;

        const complete =
          l.subject_id &&
          l.teacher_id &&
          l.start_time &&
          l.end_time;

        if (filled && !complete) {
          toast.error(
            `Incomplete lecture found on ${d.day.toUpperCase()}`
          );
          return;
        }
      }
    }

    const cleanedDays = sanitizeDays();

    // 🔒 AT LEAST ONE LECTURE REQUIRED
    const hasAnyLecture = cleanedDays.some(
      (d) => d.lectures.length > 0
    );

    if (!hasAnyLecture) {
      toast.error("Please add at least one lecture");
      return;
    }

    setLoading(true);

    let res;

    if (editTimetable) {
      // UPDATE
      res = await updateTimetable(
        editTimetable._id,
        cleanedDays
      );
    } else {
      // CREATE
      res = await createTimetable({
        batch_id: batchId,
        standard_id: standardId,
        days: cleanedDays,
      });
    }

    if (res.success) {
      toast.success(res.message);
      navigate("/admin/academics/timetable");
    } else {
      toast.error(res.message);
    }

    setLoading(false);
  };

  return (
    <div className="create-user-page">
      <motion.div
        className="create-user-card"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="form-header">
          <h1>
            {editTimetable ? "Edit Timetable" : "Create Timetable"}
          </h1>
          <p>Define lectures day-wise for the batch</p>
        </div>

        <form onSubmit={handleSubmit}>
          {days.map((dayObj, dayIndex) => (
            <div key={dayObj.day} className="form-section">
              <h3>{dayObj.day.toUpperCase()}</h3>

              {dayObj.lectures.map((lec, lecIndex) => (
                <div className="form-grid" key={lecIndex}>
                  <select
                    value={lec.subject_id}
                    onChange={(e) =>
                      updateLectureField(
                        dayIndex,
                        lecIndex,
                        "subject_id",
                        e.target.value
                      )
                    }
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name}
                      </option>
                    ))}
                  </select>

                  <select
                    value={lec.teacher_id}
                    onChange={(e) =>
                      updateLectureField(
                        dayIndex,
                        lecIndex,
                        "teacher_id",
                        e.target.value
                      )
                    }
                  >
                    <option value="">Select Teacher</option>
                    {teachers.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.first_name} {t.last_name}
                      </option>
                    ))}
                  </select>

                  <input
                    type="time"
                    value={lec.start_time}
                    onChange={(e) =>
                      updateLectureField(
                        dayIndex,
                        lecIndex,
                        "start_time",
                        e.target.value
                      )
                    }
                  />

                  <input
                    type="time"
                    value={lec.end_time}
                    onChange={(e) =>
                      updateLectureField(
                        dayIndex,
                        lecIndex,
                        "end_time",
                        e.target.value
                      )
                    }
                  />

                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() =>
                      removeLecture(dayIndex, lecIndex)
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="link-btn"
                onClick={() => addLecture(dayIndex)}
              >
                + Add Lecture
              </button>
            </div>
          ))}

          <div className="form-actions">
            <motion.button
              className="submit-btn"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              disabled={loading}
            >
              {loading
                ? "Saving..."
                : editTimetable
                ? "Update Timetable"
                : "Create Timetable"}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateTimetable;
