const getParamFromRequestBody = async ({ request, paramName }) => {
  const paramValue = decodeURIComponent(
    request.body.match(new RegExp(`${paramName}=(.*)`))[1],
  );
  return {
    result: paramValue,
  };
};

export default getParamFromRequestBody;
