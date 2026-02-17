let accessToken: string | null = null;

export const authStore = {
  getAccessToken: () => accessToken,
  setAccessToken: (t: string | null) => {
    accessToken = t;
  },
  clear: () => {
    accessToken = null;
  },
};
