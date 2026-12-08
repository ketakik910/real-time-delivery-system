import api from "./api";

const getDeliveryAgents = async () => {
  const response = await api.get("/users/agents");
  return response.data;
};

const userService = {
  getDeliveryAgents,
};

export default userService;