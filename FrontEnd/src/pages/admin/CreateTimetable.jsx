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

  const { createTimetable, updateTimetable, getSubjects, getAllUsers } =
    useContext(AppContext);

  const editTimetable = location.state?.timetable || null;

  const batchId =
    location.state?.batchId ||
    editTimetable?.batch_id?._id ||
    editTimetable?.batch_id;

  const standardId =
    location.state?.standardId ||
    editTimetable?.standard_id?._id ||
    editTimetable?.standard_id;

  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [days, setDays] = useState(
    editTimetable?.days || DAYS.map((d) => ({ day: d, lectures: [] }))
  );

  /* ---------------- EDIT MODE NORMALIZE ---------------- */
  useEffect(() => {
    if (!editTimetable || teachers.length === 0) return;

    const normalizedDays = DAYS.map((dayKey) => {
      const existingDay = editTimetable.days.find((d) => d.day === dayKey);

      if (!existingDay) return { day: dayKey, lectures: [] };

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
            teacher_id: resolvedTeacher ? resolvedTeacher._id : null,
            start_time: lec.start_time,
            end_time: lec.end_time,
          };
        }),
      };
    });

    setDays(normalizedDays);
  }, [editTimetable, teachers, standardId]);

  /* ---------------- LOAD META ---------------- */
  useEffect(() => {
    loadMeta();
  }, []);

  const loadMeta = async () => {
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

    const userRes = await getAllUsers();
    if (userRes.success) {
      setTeachers(userRes.users.filter((u) => u.role === "teacher"));
    }
  };

  /* ---------------- FIND TEACHER FOR UI ---------------- */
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

  /* ---------------- SUBMIT (🔥 FIX HERE ONLY) ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanedDays = days.map((d) => ({
      day: d.day,
      lectures: d.lectures
        .filter((l) => l.subject_id && l.start_time && l.end_time)
        .map((l) => {
          let teacherId = l.teacher_id;

          if (!teacherId && l.subject_id) {
            const teacher = findTeacherForSubject(l.subject_id);
            teacherId = teacher ? teacher._id : null;
          }

          return {
            subject_id: l.subject_id,
            teacher_id: teacherId,
            start_time: l.start_time,
            end_time: l.end_time,
          };
        }),
    }));

    if (!cleanedDays.some((d) => d.lectures.length > 0)) {
      toast.error("Please add at least one lecture");
      return;
    }

    setLoading(true);

    const res = editTimetable
      ? await updateTimetable(editTimetable._id, cleanedDays)
      : await createTimetable({
          batch_id: batchId,
          standard_id: standardId,
          days: cleanedDays,
        });

    setLoading(false);

    if (!res.success) {
      toast.error(res.message);
      return;
    }

    toast.success(res.message);
    navigate("/admin/academics/timetable");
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
           <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>
          <h1>{editTimetable ? "Edit Timetable" : "Create Timetable"}</h1>
          <p>Define lectures day-wise for the batch</p>
        </div>

        <form onSubmit={handleSubmit}>
          {days.map((dayObj, dayIndex) => (
            <div key={dayObj.day} className="form-section">
              <h3>{dayObj.day.toUpperCase()}</h3>

              {dayObj.lectures.map((lec, lecIndex) => {
                const teacher = findTeacherForSubject(lec.subject_id);

                return (
                  <div className="form-grid" key={lecIndex}>
                    <select
                      value={lec.subject_id}
                      onChange={(e) => {
                        const subjectId = e.target.value;
                        const autoTeacher = resolveTeacherForLecture(
                          { subject_id: subjectId },
                          teachers,
                          standardId
                        );

                        updateLectureField(dayIndex, lecIndex, "subject_id", subjectId);
                        updateLectureField(
                          dayIndex,
                          lecIndex,
                          "teacher_id",
                          autoTeacher ? autoTeacher._id : null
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
                        updateLectureField(dayIndex, lecIndex, "start_time", e.target.value)
                      }
                    />

                    <input
                      type="time"
                      value={lec.end_time}
                      onChange={(e) =>
                        updateLectureField(dayIndex, lecIndex, "end_time", e.target.value)
                      }
                    />

                    <button
                      type="button"
                      className="danger-btn"
                      onClick={() => removeLecture(dayIndex, lecIndex)}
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
            <motion.button className="submit-btn" disabled={loading}>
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