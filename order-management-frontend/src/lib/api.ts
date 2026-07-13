const API_BASE_URL = "http://localhost:8000";

export interface Order {
  id: number;
  customer_name: string;
  amount: number;
  usd_amount?: number | null;
  status: string;
  created_at: string;
}

export interface OrderCreate {
  customer_name: string;
  amount: number;
}

export interface OrderUpdate {
  status: string;
}

const getAuthHeaders = () => {
  const token = localStorage.getItem("access_token");
  return {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

export const ordersApi = {
  getAll: async (): Promise<Order[]> => {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch orders");
    return response.json();
  },

  getById: async (id: number): Promise<Order> => {
    const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) throw new Error("Failed to fetch order");
    return response.json();
  },

  create: async (order: OrderCreate): Promise<Order> => {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(order),
    });
    if (!response.ok) throw new Error("Failed to create order");
    return response.json();
  },

  update: async (id: number, order: OrderUpdate): Promise<Order> => {
    const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(order),
    });
    if (!response.ok) throw new Error("Failed to update order");
    return response.json();
  },
};
