import axios from "axios";

export const baseURL = import.meta.env.VITE_BASE_URL;

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  // headers: {
  //   "Content-Type": "application/json",
  //   "Content-Type": "multipart/form-data",
  // },
});

// export const RaceApiClient = axios.create({
//   baseURL: import.meta.env.VITE_RACE_API_URL,
//   headers: {
//     Authorization: `Bearer ${import.meta.env.VITE_RACE_ACCESS_TOKEN}`,
//   },
// });

export const RaceApiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

export const EarthApiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

export const DhakaColoApiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  // headers: {
  //   "Content-Type": "application/json",
  //   Authorization: `Bearer ${import.meta.env.VITE_DHAKACOLO_ACCESS_TOKEN}`,
  //   Cookie: `sessionid=${import.meta.env.VITE_DHAKACOLO_SESSION_ID}`,
  // },
  // withCredentials: true,
});

export const dhakaColoAccessTokenGenarate = async (data) => {
  try {
    const response = await axios.post(
      "http://dhakacolo.prismerp.net/auth/accesstoken/",
      data
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const dhakaColoPrismERPLogin = async (data) => {
  try {
    const response = await axios.post(
      "http://dhakacolo.prismerp.net/auth/accesstoken/",
      data
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};
