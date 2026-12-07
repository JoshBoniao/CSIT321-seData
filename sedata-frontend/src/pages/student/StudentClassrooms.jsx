
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StudentLayout from "../../components/student/StudentLayout";
import { getClassrooms } from "../../services/classroomService";
import {
  getEnrollments,
  joinClassroom,
} from "../../services/enrollmentService";


function ClassroomCard({ classroom }) {
  return (
    <Link
      to={`/student-classrooms/${classroom.id}`}
      className="block rounded-lg focus-visible:outline-2 focus-visible:outline-[#105f5b]"
    >
      <article className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#dce5ea] bg-[#f8fafc] p-4 transition-colors hover:border-[#105f5b] hover:bg-[#e1f2ed]">
        <div>
          <h3 className="font-semibold text-[#105f5b]">
            {classroom.name}
          </h3>

          <p className="mt-1 text-xs text-[#546b7d]">
            Enrolled classroom
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full bg-[#e1edf7] px-3 py-1 text-xs font-semibold text-[#23465a]">
            {classroom.classCode}
          </span>

          <span
            aria-hidden="true"
            className="text-lg text-[#105f5b]"
          >
            &rarr;
          </span>
        </div>
      </article>
    </Link>
  );
}


export default function StudentClassrooms() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const studentId = Number(user.user_id);

  const [classrooms, setClassrooms] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [classCode, setClassCode] = useState("");

  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [classroomData, enrollmentData] =
          await Promise.all([
            getClassrooms(),
            getEnrollments(),
          ]);

        if (active) {
          setClassrooms(classroomData);
          setEnrollments(enrollmentData);
        }
      } catch (err) {
        if (active) {
          setLoadError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, []);

  const studentEnrollments = enrollments.filter(
    (enrollment) =>
      Number(enrollment.student_id) === studentId
  );

  const joinedClassrooms = classrooms.filter(
    (classroom) =>
      studentEnrollments.some(
        (enrollment) =>
          Number(enrollment.classroom_id) ===
          Number(classroom.id)
      )
  );

  async function handleJoin(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    const code = classCode.trim().toUpperCase();

    if (!Number.isInteger(studentId) || studentId <= 0) {
      setError("Please sign in again.");
      return;
    }

    if (!code) {
      setError("Please enter a classroom code.");
      return;
    }

    const classroom = classrooms.find(
      (item) => item.classCode === code
    );

    if (!classroom) {
      setError("Classroom code not found.");
      return;
    }

    const alreadyJoined = studentEnrollments.some(
      (enrollment) =>
        Number(enrollment.classroom_id) ===
        Number(classroom.id)
    );

    if (alreadyJoined) {
      setError("You already joined this classroom.");
      return;
    }

    setJoining(true);

    try {
      const now = new Date();

      const localDateTime = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
      )
        .toISOString()
        .slice(0, 19);

      const newEnrollment = await joinClassroom({
        classroom_id: classroom.id,
        student_id: studentId,
        consent_given: false,
        joined_at: localDateTime,
      });

      setEnrollments((previous) => [
        ...previous,
        newEnrollment,
      ]);

      setClassCode("");
      setMessage(`Successfully joined ${classroom.name}.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setJoining(false);
    }
  }

  return (
    <StudentLayout user={user}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#183044] sm:text-3xl">
          Classrooms
        </h1>

        <p className="mt-2 text-sm text-[#546b7d]">
          Join with a class code and browse your classroom
          assignments.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-5">
        {/* Joined classrooms */}
        <section className="min-w-0 rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6 lg:col-span-3">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#183044]">
              Joined classrooms
            </h2>

            <span className="rounded-full bg-[#e1f2ed] px-3 py-1 text-xs font-semibold text-[#105f5b]">
              {loading || loadError
                ? "—"
                : joinedClassrooms.length}
            </span>
          </div>

          {loading ? (
            <p role="status" className="py-8 text-center text-sm text-[#546b7d]">
              Loading classrooms...
            </p>
          ) : loadError ? (
            <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {loadError}
            </p>
          ) : joinedClassrooms.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#dce5ea] px-4 py-10 text-center">
              <p className="font-semibold text-[#183044]">
                No classrooms yet.
              </p>

              <p className="mt-2 text-sm text-[#546b7d]">
                Enter a class code to join your first classroom.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {joinedClassrooms.map((classroom) => (
                <ClassroomCard
                  key={classroom.id}
                  classroom={classroom}
                />
              ))}
            </div>
          )}
        </section>

        {/* Join classroom form */}
        <section className="min-w-0 rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-[#183044]">
            Join classroom
          </h2>

          <p className="mb-5 mt-2 text-sm text-[#546b7d]">
            Enter the class code provided by your teacher.
          </p>

          <form onSubmit={handleJoin} className="space-y-4">
            <div>
              <label
                htmlFor="classCode"
                className="mb-2 block text-sm font-semibold text-[#183044]"
              >
                Class code
              </label>

              <input
                id="classCode"
                type="text"
                value={classCode}
                onChange={(event) =>
                  setClassCode(event.target.value.toUpperCase())
                }
                placeholder="Enter class code"
                autoComplete="off"
                required
                disabled={joining}
                className="w-full rounded-lg border border-[#cbd5e1] px-4 py-3 text-sm uppercase outline-none focus:border-[#105f5b] focus:ring-2 focus:ring-[#a9ead0]"
              />
            </div>

            <button
              type="submit"
              disabled={loading || joining || Boolean(loadError)}
              className="w-full cursor-pointer rounded-lg bg-[#105f5b] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0c4946] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {joining ? "Joining..." : "Join classroom"}
            </button>

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            {message && (
              <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {message}
              </p>
            )}
          </form>
        </section>
      </div>
    </StudentLayout>
  );
}

