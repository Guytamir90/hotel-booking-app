const API_URL = "http://localhost:8000";

export const getToken = () => {
  return localStorage.getItem("token");
};

export const apiRequest = async (url, options = {}) => {
  const token = getToken();

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (response.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // אי אפשר לבצע כי זו לא קומפוננטה של ריאקט navigate
    window.location.href = "/login";
    return;
  }

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data;
};
