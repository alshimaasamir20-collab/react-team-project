
import api from "../api/axios.js";

export async function getDashboardStats() {
  const response = await api.get("/orders/admin/dashboard");

  return response.data.dashboard;
}
