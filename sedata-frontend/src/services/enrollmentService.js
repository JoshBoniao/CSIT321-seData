import { get, post } from "../api/client";

const API_URL = "/api/enrollment";

export async function getEnrollments() {
  return get(`${API_URL}/get`);
}

export async function joinClassroom(enrollment) {
  return post(`${API_URL}/post`, enrollment);
}