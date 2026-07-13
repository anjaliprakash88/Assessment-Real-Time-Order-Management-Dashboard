"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ordersApi, Order, OrderCreate, OrderUpdate } from "@/lib/api";

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Create order form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [amount, setAmount] = useState("");
  const [creating, setCreating] = useState(false);

  // Update order state
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);
  const [newStatus, setNewStatus] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchOrders();

    // WebSocket connection for real-time updates
    const ws = new WebSocket("ws://localhost:8000/ws/orders");
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "order_update") {
        // Refresh orders when status changes
        fetchOrders();
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
    };

    return () => {
      ws.close();
    };
  }, [router]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await ordersApi.getAll();
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError("");

    try {
      const orderData: OrderCreate = {
        customer_name: customerName,
        amount: parseFloat(amount),
      };
      await ordersApi.create(orderData);
      setCustomerName("");
      setAmount("");
      setShowCreateForm(false);
      fetchOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create order");
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateStatus = async (orderId: number) => {
    try {
      setUpdatingOrderId(orderId);
      const orderData: OrderUpdate = { status: newStatus };
      await ordersApi.update(orderId, orderData);
      setNewStatus("");
      setUpdatingOrderId(null);
      fetchOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update order");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl text-black font-bold">Orders Management</h1>
          <button
            onClick={handleLogout}
            className="rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-3 text-red-600">
            {error}
          </div>
        )}

        {/* Create Order Button */}
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="mb-6 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          {showCreateForm ? "Cancel" : "Create New Order"}
        </button>

        {/* Create Order Form */}
        {showCreateForm && (
          <form onSubmit={handleCreateOrder} className="mb-6 rounded-lg bg-white p-6 shadow-md">
            <h2 className="mb-4 text-xl text-black font-semibold">Create Order</h2>
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Customer Name
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-md border border-gray-300 p-2  text-black focus:border-blue-500 focus:outline-none"
                required
              />
            </div>
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Amount
              </label>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-md border border-gray-300 p-2 text-black focus:border-blue-500 focus:outline-none"
                required
              />
            </div>
            <button
              type="submit"
              disabled={creating}
              className="rounded-md bg-green-600 px-4 py-2 text-white hover:bg-green-700 disabled:bg-green-400"
            >
              {creating ? "Creating..." : "Create Order"}
            </button>
          </form>
        )}

        {/* Orders Table */}
        <div className="rounded-lg bg-white shadow-md">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">ID</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Customer Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Amount</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Created At</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                    No orders found
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-black text-sm">{order.id}</td>
                    <td className="px-6 py-4 text-black text-sm">{order.customer_name}</td>
                    <td className="px-6 py-4 text-sm">
                      <div>${order.amount.toFixed(2)}</div>
                      {order.usd_amount !== null && order.usd_amount !== undefined && (
                        <div className="text-xs text-black">
                          (${order.usd_amount.toFixed(2)} USD)
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          order.status === "Completed"
                            ? "bg-green-100 text-green-800"
                            : order.status === "Cancelled"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-black text-sm">
                      {new Date(order.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        <select
                          value={newStatus}
                          onChange={(e) => setNewStatus(e.target.value)}
                          className="rounded-md border border-gray-300 p-1 text-black text-sm focus:border-blue-500 focus:outline-none"
                          disabled={updatingOrderId === order.id}
                        >
                          <option value="">Select status</option>
                          <option value="Pending">Pending</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                        <button
                          onClick={() => handleUpdateStatus(order.id)}
                          disabled={!newStatus || updatingOrderId === order.id}
                          className="rounded-md bg-blue-600 px-3 py-1 text-white text-xs hover:bg-blue-700 disabled:bg-blue-400"
                        >
                          Update
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
