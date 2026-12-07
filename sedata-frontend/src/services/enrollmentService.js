const API_URL = "/api/enrollment";

export async function getEnrollments() {
  const response = await fetch(`${API_URL}/get`);

  if (!response.ok) {
    throw new Error("Failed to retrieve enrollments.");
  }

  return response.json();
}

export async function joinClassroom(enrollment) {
  const response = await fetch(`${API_URL}/post`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(enrollment),
  });

  if (!response.ok) {
    throw new Error("Failed to join classroom.");
  }

  return response.json();
}