import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import StudentLayout from "../../components/student/StudentLayout";
import { getClassrooms } from "../../services/classroomService";
import { getEnrollments } from "../../services/enrollmentService";
import { getAssignments } from "../../api/assignments";
import { getStudentDeletionRequests } from "../../api/deletionRequests";
import { isAssignmentDeletedForStudent } from "../../services/studentAssignmentService";
import useCurrentTime from "../../hooks/useCurrentTime";

function formatDate(value) {
  if (!value) return "No deadline";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return date.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function AssignmentCard({ assignment, currentTime }) {
  const overdue =
    assignment.dueDate && new Date(assignment.dueDate).getTime() < currentTime;

  return (
    <Link
      to={`/student-assignments/${assignment.id}`}
      className="block rounded-lg focus-visible:outline-2 focus-visible:outline-[#105f5b]"
    >
      <article className="h-full rounded-lg border border-[#dce5ea] bg-[#f8fafc] p-4 transition-colors hover:border-[#105f5b] hover:bg-[#e1f2ed] sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h3 className="break-words font-semibold text-[#105f5b]">
            {assignment.title}
          </h3>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              overdue
                ? "bg-red-100 text-red-700"
                : "bg-[#e1f2ed] text-[#105f5b]"
            }`}
          >
            {overdue
              ? "Past deadline"
              : assignment.dueDate
                ? "Upcoming"
                : "No deadline"}
          </span>
        </div>

        <p className="mt-3 line-clamp-3 whitespace-pre-wrap break-words text-sm text-[#546b7d]">
          {assignment.instructions || "No instructions provided."}
        </p>

        <div className="mt-4 border-t border-[#dce5ea] pt-3">
          <p className="text-xs font-semibold text-[#183044]">Due date</p>

          <p className="mt-1 text-sm text-[#546b7d]">
            {formatDate(assignment.dueDate)}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#dce5ea] pt-3">
          <span className="text-sm font-semibold text-[#105f5b]">
            View assignment
          </span>

          <span aria-hidden="true" className="text-lg text-[#105f5b]">
            &rarr;
          </span>
        </div>
      </article>
    </Link>
  );
}

export default function StudentClassroomDetails() {
  const { id } = useParams();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const studentId = Number(user.user_id);
  const classroomId = Number(id);

  const [classroom, setClassroom] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const currentTime = useCurrentTime();

  useEffect(() => {
    let active = true;

    async function loadClassroomDetails() {
      setLoading(true);
      setError("");
      setClassroom(null);
      setAssignments([]);

      try {
        if (!Number.isInteger(studentId) || studentId <= 0) {
          throw new Error("Please sign in again.");
        }

        if (!Number.isInteger(classroomId) || classroomId <= 0) {
          throw new Error("Invalid classroom ID.");
        }

        const [classroomData, enrollmentData, deletionRequestData] =
          await Promise.all([
            getClassrooms(),
            getEnrollments(),
            getStudentDeletionRequests(studentId),
          ]);

        const isEnrolled = enrollmentData.some(
          (enrollment) =>
            Number(enrollment.student_id) === studentId &&
            Number(enrollment.classroom_id) === classroomId,
        );

        if (!isEnrolled) {
          throw new Error("You are not enrolled in this classroom.");
        }

        const selectedClassroom = classroomData.find(
          (item) => Number(item.id) === classroomId,
        );

        if (!selectedClassroom) {
          throw new Error("Classroom not found.");
        }

        const assignmentData = await getAssignments();

        const classroomAssignments = assignmentData.filter(
          (assignment) =>
            Number(assignment.classroomId) === classroomId &&
            !isAssignmentDeletedForStudent(assignment, deletionRequestData),
        );

        if (active) {
          setClassroom(selectedClassroom);
          setAssignments(classroomAssignments);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadClassroomDetails();

    return () => {
      active = false;
    };
  }, [classroomId, studentId]);

  return (
    <StudentLayout user={user}>
      <Link
        to="/student-classrooms"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#105f5b] hover:underline"
      >
        &larr; Back to classrooms
      </Link>

      {loading ? (
        <div
          role="status"
          className="rounded-xl border border-[#dce5ea] bg-white p-8 text-center text-sm text-[#546b7d]"
        >
          Loading classroom details...
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        >
          {error}
        </div>
      ) : classroom ? (
        <>
          {/* Classroom banner */}
          <section className="mb-6 rounded-xl bg-[#105f5b] p-5 text-white sm:p-8">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#a9ead0]">
              Student classroom
            </p>

            <h1 className="break-words text-2xl font-bold sm:text-3xl">
              {classroom.name}
            </h1>

            <p className="mt-2 text-sm text-white/80">
              View your classroom assignments and deadlines.
            </p>

            <div className="mt-5 inline-flex rounded-lg bg-white/15 px-4 py-2 text-sm">
              Class code: {classroom.classCode}
            </div>
          </section>

          {/* Classroom overview */}
          <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#dce5ea] bg-white p-5">
              <p className="text-sm text-[#546b7d]">Total assignments</p>

              <p className="mt-2 text-3xl font-bold text-[#105f5b]">
                {assignments.length}
              </p>
            </div>

            <div className="rounded-xl border border-[#dce5ea] bg-white p-5">
              <p className="text-sm text-[#546b7d]">Enrollment status</p>

              <p className="mt-2 text-xl font-bold text-[#105f5b]">Enrolled</p>
            </div>
          </section>

          {/* Classroom assignments */}
          <section className="rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#183044]">Assignments</h2>

              <span className="rounded-full bg-[#e1f2ed] px-3 py-1 text-xs font-semibold text-[#105f5b]">
                {assignments.length}
              </span>
            </div>

            {assignments.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#dce5ea] px-4 py-10 text-center">
                <p className="font-semibold text-[#183044]">
                  No assignments yet.
                </p>

                <p className="mt-2 text-sm text-[#546b7d]">
                  Your teacher has not posted any assignments in this classroom.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {assignments.map((assignment) => (
                  <AssignmentCard
                    key={assignment.id}
                    assignment={assignment}
                    currentTime={currentTime}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      ) : null}
    </StudentLayout>
  );
}
