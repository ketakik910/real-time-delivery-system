
import api from "./api";

// Agent applications
const getApplications = async (params = {}) => {
  const response = await api.get("/agent-applications", {
    params,
  });

  return response.data;
};

const getApplicationById = async (applicationId) => {
  const response = await api.get(
    `/agent-applications/${applicationId}`
  );

  return response.data;
};

const approveApplication = async (applicationId) => {
  const response = await api.patch(
    `/agent-applications/${applicationId}/approve`
  );

  return response.data;
};

const rejectApplication = async (applicationId, rejectionReason) => {
  const response = await api.patch(
    `/agent-applications/${applicationId}/reject`,
    { rejectionReason }
  );

  return response.data;
};

const resendInvitation = async (applicationId) => {
  const response = await api.post(
    `/agent-applications/${applicationId}/resend-invitation`
  );

  return response.data;
};

// Delivery agents
const getDeliveryAgents = async (params = {}) => {
  const response = await api.get("/users/agents", {
    params,
  });

  return response.data;
};

const updateAgentStatus = async (agentId, isActive) => {
  const response = await api.patch(
    `/users/${agentId}/status`,
    { isActive }
  );

  return response.data;
};


const getAgentDetails = async (agentId) => {
  const response = await api.get(`/users/agents/${agentId}`);
  return response.data;
};

const getAgentOrders = async (agentId, params = {}) => {
  const response = await api.get(
    `/users/agents/${agentId}/orders`,
    { params }
  );

  return response.data;
};


const agentApplicationService = {
  getApplications,
  getApplicationById,
  approveApplication,
  rejectApplication,
  resendInvitation,
  getDeliveryAgents,
  updateAgentStatus,
  getAgentDetails,
  getAgentOrders,
};

export default agentApplicationService;
