const addRedirectToJwtToken = async ({ jwtToken, redirectUrl }) => {
  return {
    as: {
      ...jwtToken,
      redirectUrl,
    },
  };
};

export default addRedirectToJwtToken;
