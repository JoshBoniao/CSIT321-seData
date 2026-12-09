
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StudentLayout from "../../components/student/StudentLayout";
import { getClassrooms } from "../../services/classroomService";
import { getEnrollments } from "../../services/enrollmentService";
import { getStudentAssignments } from "../../services/studentAssignmentService";
import { getStudentGrades } from "../../services/studentGradeService";


function MetricCard({ label, value }) {
  return (
    <article className="rounded-xl border border-[#dce5ea] bg-white p-5">
      <p className="text-sm text-[#546b7d]">
        {label}
      </p>

      <strong className="mt-2 block text-3xl font-bold text-[#183044]">
        {value}
      </strong>
    </article>
  );
}

function AssignmentPreview({ loading, error, assignments }) {
  if (loading) {
    return (
      <p className="py-8 text-center text-sm text-[#546b7d]">
        Loading assignments...
      </p>
    );
  }

  if (error) {
    return (
      <p role="alert" className="py-8 text-center text-sm text-red-700">
        Could not load assignments. Try refreshing the page.
      </p>
    );
  }

  if (assignments.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-[#546b7d]">
        No assignments are available in your classrooms yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {assignments.slice(0, 3).map((assignment) => (
        <Link
          key={assignment.assignmentId}
          to={`/student-assignments/${assignment.assignmentId}`}
          className="block rounded-lg border border-[#dce5ea] bg-[#f8fafc] p-4 hover:border-[#105f5b]"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-[#183044]">
                {assignment.assignmentTitle}
              </h3>
              <p className="mt-1 text-sm text-[#546b7d]">
                {assignment.classroomName}
              </p>
              <p className="mt-2 text-xs text-[#546b7d]">
                Due:{" "}
                {assignment.dueDate
                  ? new Date(assignment.dueDate).toLocaleString()
                  : "No due date"}
              </p>
            </div>
            <span className="text-sm font-medium text-[#105f5b]">
              {assignment.hasSubmission
                ? "Submitted"
                : "Awaiting submission"}
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function StudentDashboard() {
  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );
  const [awaitingSubmissionCount, setAwaitingSubmissionCount] = useState(null);
  const [gradedAssignmentCount, setGradedAssignmentCount] = useState(null);
  const studentId = Number(user.user_id);
  const [classroomCount, setClassroomCount] = useState(null);
  const [studentAssignments, setStudentAssignments] = useState([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(true);
  const [assignmentsError, setAssignmentsError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadClassroomCount() {
      try {
        const [classrooms, enrollments] = await Promise.all([
          getClassrooms(),
          getEnrollments(),
        ]);

        const joinedClassrooms = classrooms.filter((classroom) =>
          enrollments.some(
            (enrollment) =>
              Number(enrollment.student_id) === studentId &&
              Number(enrollment.classroom_id) === Number(classroom.id)
          )
        );

        if (active) {
          setClassroomCount(joinedClassrooms.length);
        }
      } catch (error) {
        console.error("Could not load the student's classrooms:", error);
      }
    }

    void loadClassroomCount();

    return () => {
      active = false;
    };
  }, [studentId]);

  useEffect(() => {
    let active = true;

    async function loadAssignmentCounts() {
      const [assignmentsResult, gradesResult] = await Promise.allSettled([
        getStudentAssignments(studentId),
        getStudentGrades(studentId),
      ]);

      if (!active) {
        return;
      }

      setAssignmentsLoading(false);

      if (assignmentsResult.status === "fulfilled") {
        const assignments = assignmentsResult.value;
        setStudentAssignments(assignments);
        setAwaitingSubmissionCount(
          assignments.filter((assignment) => !assignment.hasSubmission).length
        );
      } else {
        setAssignmentsError(true);
        console.error(
          "Could not load student assignments:",
          assignmentsResult.reason
        );
      }

      if (gradesResult.status === "fulfilled") {
        setGradedAssignmentCount(
          gradesResult.value.filter((grade) => grade.status === "finalized").length
        );
      } else {
        console.error(
          "Could not load student grades:",
          gradesResult.reason
        );
      }
    }

    void loadAssignmentCounts();

    return () => {
      active = false;
    };
  }, [studentId]);

  const metrics = [
    {
      id: "classrooms",
      label: "Joined classrooms",
      value: classroomCount ?? "—",
    },
    {
      id: "awaiting",
      label: "Awaiting submission",
      value: awaitingSubmissionCount ?? "—",
    },
    {
      id: "graded",
      label: "Graded assignments",
      value: gradedAssignmentCount ?? "—",
    },
  ];

  return (
    <StudentLayout user={user}>
      {/* Page heading */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#183044] sm:text-3xl">
          Student dashboard
        </h1>

        <p className="mt-2 text-sm text-[#546b7d]">
          Find your classes, track assignments, and review your grades.
        </p>
      </div>

      {/* Welcome section */}
      <section className="mb-6 flex flex-col gap-5 rounded-xl border border-[#c6e2d8] bg-[#e1f2ed] p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#183044] sm:text-2xl">
            Welcome back, {user.username || "Student"}
          </h2>

          <p className="mt-2 text-sm text-[#546b7d]">
            Your classroom activity will appear here.
          </p>
        </div>

        <Link
          to="/student-classrooms"
          className="w-full rounded-lg bg-[#105f5b] px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#0c4946] sm:w-auto"
        >
          Browse classrooms
        </Link>
      </section>

      {/* Dashboard metrics */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((metric) => (
          <MetricCard
            key={metric.id}
            label={metric.label}
            value={metric.value}
          />
        ))}
      </div>

      {/* Assignments section */}
      <section className="rounded-xl border border-[#dce5ea] bg-white p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#183044]">
            Assignments
          </h2>

          <Link
            to="/student-assignments"
            className="text-sm font-semibold text-[#105f5b]"
          >
            View all →
          </Link>
        </div>

        <AssignmentPreview
          loading={assignmentsLoading}
          error={assignmentsError}
          assignments={studentAssignments}
        />

      </section>
    </StudentLayout>
  );
}
