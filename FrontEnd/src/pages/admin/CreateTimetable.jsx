import { useEffect, useState, useContext } from "react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { useLocation, useNavigate } from "react-router-dom";
import AppContext from "../../context/Appcontext";
import "../../Styles/admin/CreateUser.css";

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat"];

/* ================= TEACHER RESOLVER ================= */
const resolveTeacherForLecture = (lecture, teachers, standardId) => {
  if (lecture.teacher_id) return lecture.teacher_id;

  if (!lecture.subject_id) return null;

  const subjectId =
    typeof lecture.subject_id === "object"
      ? lecture.subject_id._id
      : lecture.subject_id;

  return (
    teachers.find(
      (t) =>
        t.role === "teacher" &&
        Array.isArray(t.assigned_subjects) &&
        t.assigned_subjects.includes(subjectId) &&
        Array.isArray(t.assigned_standards) &&
        t.assigned_standards.includes(standardId)
    ) || null
  );
};

const CreateTimetable = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    createTimetable,
    updateTimetable,
    getSubjects,
    getAllUsers,
  } = useContext(AppContext);

  /* ---------------- EDIT MODE ---------------- */
  const editTimetable = location.state?.timetable || null;

  const batchId =
    location.state?.batchId ||
    editTimetable?.batch_id?._id ||
    editTimetable?.batch_id;

  const standardId =
    location.state?.standardId ||
    editTimetable?.standard_id?._id ||
    editTimetable?.standard_id;

  /* ---------------- STATE ---------------- */
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [days, setDays] = useState(
    editTimetable?.days ||
      DAYS.map((d) => ({ day: d, lectures: [] }))
  );


  useEffect(() => {
  if (!editTimetable || teachers.length === 0) return;

  const normalizedDays = DAYS.map((dayKey) => {
    const existingDay = editTimetable.days.find(
      (d) => d.day === dayKey
    );

    if (!existingDay) {
      return { day: dayKey, lectures: [] };
    }

    return {
      day: dayKey,
      lectures: existingDay.lectures.map((lec) => {
        const resolvedTeacher = resolveTeacherForLecture(
          lec,
          teachers,
          standardId
        );

        return {
          subject_id:
            typeof lec.subject_id === "object"
              ? lec.subject_id._id
              : lec.subject_id,

          teacher_id: resolvedTeacher
            ? resolvedTeacher._id
            : null,

          start_time: lec.start_time,
          end_time: lec.end_time,
        };
      }),
    };
  });

  setDays(normalizedDays);
}, [editTimetable, teachers, standardId]);


  /* ---------------- LOAD SUBJECTS & TEACHERS ---------------- */
  useEffect(() => {
    loadMeta();
  }, []);

  const loadMeta = async () => {
    /* SUBJECTS */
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

    /* TEACHERS */
    const userRes = await getAllUsers();
    if (userRes.success) {
      const onlyTeachers = userRes.users.filter(
        (u) => u.role === "teacher"
      );
      setTeachers(onlyTeachers);

      /* 🔥 RESOLVE TEACHERS FOR EDIT MODE */
      if (editTimetable) {
        setDays((prevDays) =>
          prevDays.map((d) => ({
            ...d,
            lectures: d.lectures.map((lec) => {
              const resolvedTeacher =
                resolveTeacherForLecture(
                  lec,
                  onlyTeachers,
                  standardId
                );

              return {
                ...lec,
                teacher_id: resolvedTeacher
                  ? resolvedTeacher._id
                  : null,
              };
            }),
          }))
        );
      }
    }
  };

  /* ---------------- FIND TEACHER FOR DISPLAY ---------------- */
  const findTeacherForSubject = (subjectId) => {
    if (!subjectId) return null;

    return (
      teachers.find(
        (t) =>
          Array.isArray(t.assigned_subjects) &&
          t.assigned_subjects.includes(subjectId)
      ) || null
    );
  };

  /* ---------------- ADD / REMOVE ---------------- */
  const addLecture = (dayIndex) => {
    const updated = [...days];
    updated[dayIndex].lectures.push({
      subject_id: "",
      teacher_id: null,
      start_time: "",
      end_time: "",
    });
    setDays(updated);
  };

  const updateLectureField = (dayIndex, lecIndex, field, value) => {
    const updated = [...days];
    updated[dayIndex].lectures[lecIndex][field] = value;
    setDays(updated);
  };

  const removeLecture = (dayIndex, lecIndex) => {
    const updated = [...days];
    updated[dayIndex].lectures.splice(lecIndex, 1);
    setDays(updated);
  };

  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanedDays = days.map((d) => ({
      day: d.day,
      lectures: d.lectures
        .filter(
          (l) => l.subject_id && l.start_time && l.end_time
        )
        .map((l) => ({
          subject_id: l.subject_id,
          teacher_id: l.teacher_id || null,
          start_time: l.start_time,
          end_time: l.end_time,
        })),
    }));

    const hasLecture = cleanedDays.some(
      (d) => d.lectures.length > 0
    );

    if (!hasLecture) {
      toast.error("Please add at least one lecture");
      return;
    }

    setLoading(true);

    let res;
    if (editTimetable) {
      res = await updateTimetable(
        editTimetable._id,
        cleanedDays
      );
    } else {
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

  /* ---------------- UI ---------------- */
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

              {dayObj.lectures.map((lec, lecIndex) => {
                const teacher = findTeacherForSubject(
                  lec.subject_id
                );

                return (
                  <div className="form-grid" key={lecIndex}>
                    {/* SUBJECT */}
                    <select
                      value={lec.subject_id}
                      onChange={(e) => {
                        const subjectId = e.target.value;
                        const autoTeacher =
                          resolveTeacherForLecture(
                            { subject_id: subjectId },
                            teachers,
                            standardId
                          );

                        updateLectureField(
                          dayIndex,
                          lecIndex,
                          "subject_id",
                          subjectId
                        );

                        updateLectureField(
                          dayIndex,
                          lecIndex,
                          "teacher_id",
                          autoTeacher
                            ? autoTeacher._id
                            : null
                        );
                      }}
                    >
                      <option value="">Select Subject</option>
                      {subjects.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name}
                        </option>
                      ))}
                    </select>

                    {/* TEACHER */}
                    <input
                      disabled
                      value={
                        lec.subject_id
                          ? teacher
                            ? `${teacher.first_name} ${teacher.last_name}`
                            : "⚠ No teacher assigned"
                          : "-"
                      }
                    />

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
                );
              })}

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
