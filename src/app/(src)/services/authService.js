
import API from "../services/api";

export const loginUser = async (credentials) => {
  try {
    const response = await API.post(
      'api/auth/signin',
      credentials
    );

    return response.data;

  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Login failed'
      );
    }

    if (error.request) {
      throw new Error(
        'Unable to connect to the server. Check your network.'
      );
    }

    throw new Error('Something went wrong.');
  }
};
