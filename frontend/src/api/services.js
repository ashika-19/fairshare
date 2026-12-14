import client from "./client";

const data = (response) => response.data;
const groupUrl = (groupId) => `/groups/${groupId}`;

export const authApi = {
  register: (body) => client.post("/auth/register", body).then(data),
  login: (body) => client.post("/auth/login", body).then(data),
  me: () => client.get("/auth/me").then(data),
  updateProfile: (body) => client.patch("/auth/me", body).then(data),
};

export const groupApi = {
  list: () => client.get("/groups").then(data),
  get: (groupId) => client.get(groupUrl(groupId)).then(data),
  create: (body) => client.post("/groups", body).then(data),
  join: (joinCode) => client.post("/groups/join", { joinCode }).then(data),
  activity: (groupId) => client.get(`${groupUrl(groupId)}/activity`).then(data),
};

export const expenseApi = {
  list: (groupId) => client.get(`${groupUrl(groupId)}/expenses`).then(data),
  create: (groupId, body) =>
    client.post(`${groupUrl(groupId)}/expenses`, body).then(data),
  update: (groupId, expenseId, body) =>
    client.put(`${groupUrl(groupId)}/expenses/${expenseId}`, body).then(data),
  remove: (groupId, expenseId) =>
    client.delete(`${groupUrl(groupId)}/expenses/${expenseId}`),
};

export const balanceApi = {
  balances: (groupId) => client.get(`${groupUrl(groupId)}/balances`).then(data),
  settlements: (groupId) =>
    client.get(`${groupUrl(groupId)}/settlements`).then(data),
  settle: (groupId, body) =>
    client.post(`${groupUrl(groupId)}/settlements`, body).then(data),
};

export const dashboardApi = {
  get: () => client.get("/dashboard").then(data),
};

/** A plain link cannot send the token, so download the file through Axios. */
export const downloadGroupCsv = async (groupId, groupName) => {
  const response = await client.get(`${groupUrl(groupId)}/export`, {
    responseType: "blob",
  });
  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${groupName.replace(/[^\w-]+/g, "-")}-expenses.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
