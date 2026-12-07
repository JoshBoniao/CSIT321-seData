import { get } from "../api/client";

const API_URL = "/api/classroom";

export async function getClassrooms() {
  return get(`${API_URL}/get`);
}