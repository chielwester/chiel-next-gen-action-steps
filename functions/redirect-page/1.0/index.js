const redirectPage = async ({ redirectURL, key }) => {
  const redirect = `${redirectURL}${key.id}`;
  return {
    redirect,
  };
};

export default redirectPage;
