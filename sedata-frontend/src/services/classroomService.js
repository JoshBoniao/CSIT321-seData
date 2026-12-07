const API_URL = "/api/classroom";

export async function getClassrooms() {
  const response = await fetch(`${API_URL}/get`);

  if (!response.ok) {
    throw new Error("Failed to retrieve classrooms.");
  }

  return response.json();
}