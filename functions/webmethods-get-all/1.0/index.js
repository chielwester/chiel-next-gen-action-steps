const webmethodsGetAll = async ({ name, params, baseUrl }) => {
  const response = await fetch(baseUrl, {
    headers: {
      Accept: 'application/json',
    },
  });

  const responseJson = await response.json();

  return {
    response: {
      results: responseJson.customers.slice(
        params.skip,
        params.skip + params.take,
      ),
      totalCount: responseJson.customers.length,
    },
  };
};

export default webmethodsGetAll;
