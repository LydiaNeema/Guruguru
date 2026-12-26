import axios from "axios";

// Where the Flask backend lives. In development it defaults to the local
// server; for deployment set NEXT_PUBLIC_API_URL in the hosting dashboard.
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5000",
  timeout: 10000,
});

// ---- Read content shown on the website ----
export const getSchools = async () => (await api.get("/schools")).data;
export const getPrograms = async () => (await api.get("/programs")).data;
export const getTestimonials = async () => (await api.get("/testimonials")).data;
export const getImpact = async () => (await api.get("/impact")).data;
export const getGallery = async () => (await api.get("/gallery")).data;

// ---- Forms visitors can submit ----
export const submitContact = async (data) => (await api.post("/contact", data)).data;
export const submitVolunteer = async (data) => (await api.post("/volunteers", data)).data;
export const submitPartnership = async (data) => (await api.post("/partnerships", data)).data;
export const submitDonation = async (data) => (await api.post("/donations", data)).data;

// ---- Spam protection (see server/app/antispam.py) ----
// Every public form asks the server for a signed token when it opens, and sends it back with the answers.
export const getFormToken = async () => (await api.get("/forms/token")).data.token;
export const submitForm = async (endpoint, data) => (await api.post(endpoint, data)).data;

// ---- Turning API errors into something a visitor can read ----

// Field-by-field problems, e.g. { email: "Must be a valid email address." }
export function getFieldErrors(error) {
  return error?.response?.data?.errors || {};
}

// One friendly sentence for the whole form.
export function errorMessage(error) {
  if (!error?.response) {
    return "Could not reach the server. Please check your connection and try again.";
  }
  const data = error.response.data || {};
  if (data.errors) return "Please fix the highlighted fields.";
  if (data.error) return data.error;
  return "Something went wrong. Please try again.";
}

export default api;
