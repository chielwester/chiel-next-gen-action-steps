const stringifyJwtToken = async ({ jwtToken }) => {
  return {
    jwt: JSON.stringify(jwtToken),
  };
};

export default stringifyJwtToken;
